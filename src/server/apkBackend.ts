import JSZip from 'jszip';

export interface ApkBuildRequest {
  websiteUrl: string;
  appName: string;
  packageName: string;
  version?: string;
  versionCode?: number;
  minAndroid?: number;
  themeColor?: string;
  splashColor?: string;
  navBarColor?: string;
  orientation?: 'portrait' | 'landscape' | 'default';
}

export interface ApkBuildJob {
  id: string;
  status: 'queued' | 'building' | 'completed' | 'error';
  stage: string;
  progress: number;
  appName: string;
  apkFileName: string;
  apkBuffer?: Buffer;
  zipBuffer?: Buffer;
  error?: string;
  createdAt: number;
}

const VERIFIED_PNG_FALLBACK =
  'https://raw.githubusercontent.com/pwa-builder/PWABuilder/main/apps/pwabuilder-google-play/static/android-options.png';
const VERIFIED_MANIFEST_FALLBACK = 'https://www.pwabuilder.com/manifest.json';

const jobs = new Map<string, ApkBuildJob>();

function cleanupOldJobs() {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [id, job] of jobs.entries()) {
    if (job.createdAt < cutoff) {
      jobs.delete(id);
    }
  }
}

function sanitizePackageId(raw: string, appName: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .replace(/\.+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  if (/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(cleaned)) {
    return cleaned;
  }
  const slug = (appName || 'myapp').toLowerCase().replace(/[^a-z0-9]/g, '') || 'myapp';
  return `com.afjalhub.${/^[a-z]/.test(slug) ? slug : 'app' + slug}`;
}

function normalizeHex(hex: string | undefined, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(hex || '') ? (hex as string) : fallback;
}

async function discoverSiteManifestAndIcon(targetUrl: string): Promise<{
  manifestUrl: string;
  iconUrl: string;
}> {
  let manifestUrl = VERIFIED_MANIFEST_FALLBACK;
  let iconUrl = VERIFIED_PNG_FALLBACK;

  try {
    const res = await fetch(targetUrl, {
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'Mozilla/5.0 AfjalHub-APKBuilder/1.0' },
    });
    if (!res.ok) return { manifestUrl, iconUrl };
    const html = await res.text();

    // Check <link rel="manifest" href="...">
    const manifestMatch = html.match(
      /<link[^>]*rel=["'][^"']*manifest[^"']*["'][^>]*href=["']([^"']+)["']/i
    );
    if (manifestMatch?.[1]) {
      const candidateManifest = new URL(manifestMatch[1], targetUrl).toString();
      try {
        const mRes = await fetch(candidateManifest, { signal: AbortSignal.timeout(5000) });
        const ctype = (mRes.headers.get('content-type') || '').toLowerCase();
        if (mRes.ok && ctype.includes('json')) {
          manifestUrl = candidateManifest;
        }
      } catch {
        // keep verified fallback
      }
    }

    // Check <link rel="icon" href="..."> or apple-touch-icon for a real PNG
    const iconMatches = Array.from(
      html.matchAll(/<link[^>]*rel=["'][^"']*(?:apple-touch-icon|icon)[^"']*["'][^>]*href=["']([^"']+)["']/gi)
    );
    for (const m of iconMatches) {
      if (!m[1]) continue;
      try {
        const candidateIcon = new URL(m[1], targetUrl).toString();
        const iRes = await fetch(candidateIcon, { method: 'HEAD', signal: AbortSignal.timeout(4000) });
        const ictype = (iRes.headers.get('content-type') || '').toLowerCase();
        if (iRes.ok && ictype.includes('image/png')) {
          iconUrl = candidateIcon;
          break;
        }
      } catch {
        // try next
      }
    }
  } catch {
    // keep verified fallbacks
  }

  return { manifestUrl, iconUrl };
}

async function enqueueAnalysisId(targetUrl: string): Promise<string> {
  const res = await fetch(
    `https://www.pwabuilder.com/api/analyses/enqueue?url=${encodeURIComponent(targetUrl)}`,
    {
      method: 'POST',
      headers: { Origin: 'https://www.pwabuilder.com' },
      signal: AbortSignal.timeout(12000),
    }
  );
  if (!res.ok) {
    throw new Error(`Could not initialize cloud build session (${res.status}).`);
  }
  const id = (await res.text()).trim();
  if (!id) throw new Error('Empty cloud build analysis ID returned.');
  return id;
}

async function callCloudApkBuilder(payload: Record<string, any>): Promise<Buffer> {
  const res = await fetch('https://pwabuilder-cloudapk.azurewebsites.net/generateAppPackage', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://www.pwabuilder.com',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(240000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText.slice(0, 350) || `Cloud APK builder failed (${res.status})`);
  }

  const arr = await res.arrayBuffer();
  return Buffer.from(arr);
}

async function runApkBuildJob(jobId: string, req: ApkBuildRequest) {
  const job = jobs.get(jobId);
  if (!job) return;

  try {
    const parsedUrl = new URL(req.websiteUrl.trim());
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      throw new Error('Website URL must start with https:// or http://');
    }

    const host = parsedUrl.host;
    if (
      host.startsWith('localhost') ||
      host.startsWith('127.') ||
      host.startsWith('192.168.') ||
      host.startsWith('10.')
    ) {
      throw new Error('Local/private URLs cannot be compiled by cloud builder. Please enter a public live URL.');
    }

    job.status = 'building';
    job.progress = 15;
    job.stage = `Inspecting ${host} & discovering manifest/icon...`;

    const { manifestUrl, iconUrl } = await discoverSiteManifestAndIcon(parsedUrl.toString());

    job.progress = 30;
    job.stage = 'Registering cloud Android build session...';
    const analysisId = await enqueueAnalysisId(parsedUrl.toString());

    const safeAppName = (req.appName || 'My App').trim().slice(0, 40) || 'My App';
    const packageId = sanitizePackageId(req.packageName, safeAppName);
    const versionParts = (req.version || '1.0.0').replace(/[^0-9.]/g, '').split('.').filter(Boolean);
    while (versionParts.length < 4) versionParts.push('0');
    const appVersion = versionParts.slice(0, 4).join('.');
    const appVersionCode = Math.max(1, Number(req.versionCode) || 1);
    const minSdkVersion = Math.max(19, Math.min(34, Number(req.minAndroid) || 24));

    const buildPayload = {
      analysisId,
      appVersion,
      appVersionCode,
      backgroundColor: normalizeHex(req.splashColor, '#4F46E5'),
      display: 'standalone',
      enableNotifications: true,
      enableSiteSettingsShortcut: true,
      fallbackType: 'webview',
      features: {
        locationDelegation: { enabled: false },
        playBilling: { enabled: false },
      },
      host,
      iconUrl,
      includeSourceCode: false,
      isChromeOSOnly: false,
      isMetaQuest: false,
      launcherName: safeAppName.slice(0, 12),
      minSdkVersion,
      name: safeAppName,
      navigationColor: normalizeHex(req.navBarColor, '#FFFFFF'),
      navigationColorDark: '#000000',
      navigationDividerColor: '#000000',
      navigationDividerColorDark: '#000000',
      orientation: req.orientation || 'portrait',
      packageId,
      pwaUrl: parsedUrl.toString(),
      shortcuts: [],
      signing: {
        file: null,
        alias: 'afjalhub-release-key',
        fullName: 'Afjal Hub App Builder',
        organization: 'Afjal Hub',
        organizationalUnit: 'Mobile Studio',
        countryCode: 'BD',
        keyPassword: 'afjalhubKey2026',
        storePassword: 'afjalhubKey2026',
      },
      signingMode: 'new',
      splashScreenFadeOutDuration: 300,
      startUrl: parsedUrl.toString(),
      themeColor: normalizeHex(req.themeColor, '#4F46E5'),
      themeColorDark: '#000000',
      webManifestUrl: manifestUrl,
    };

    job.progress = 55;
    job.stage = 'Compiling signed Android APK via Bubblewrap Gradle (takes ~1-2 min)...';

    let zipBuffer: Buffer;
    try {
      zipBuffer = await callCloudApkBuilder(buildPayload);
    } catch (err) {
      // Retry once with verified fallback icon & manifest if site assets caused Gradle/fetch error
      if (iconUrl !== VERIFIED_PNG_FALLBACK || manifestUrl !== VERIFIED_MANIFEST_FALLBACK) {
        job.stage = 'Retrying APK compilation with fallback assets...';
        buildPayload.iconUrl = VERIFIED_PNG_FALLBACK;
        buildPayload.webManifestUrl = VERIFIED_MANIFEST_FALLBACK;
        zipBuffer = await callCloudApkBuilder(buildPayload);
      } else {
        throw err;
      }
    }

    job.progress = 90;
    job.stage = 'Extracting installable .apk package...';

    const zip = await JSZip.loadAsync(zipBuffer);
    const apkEntryName = Object.keys(zip.files).find(
      (name) => !zip.files[name].dir && name.toLowerCase().endsWith('.apk')
    );

    if (!apkEntryName) {
      throw new Error('Build completed but no .apk file was found inside package archive.');
    }

    const apkUint8 = await zip.files[apkEntryName].async('nodebuffer');
    const cleanFileName = `${safeAppName.replace(/[^a-zA-Z0-9_-]+/g, '_')}.apk`;

    job.zipBuffer = zipBuffer;
    job.apkBuffer = apkUint8;
    job.apkFileName = cleanFileName;
    job.progress = 100;
    job.status = 'completed';
    job.stage = 'Signed Android APK built and ready to install!';
  } catch (err: any) {
    job.status = 'error';
    job.progress = 0;
    job.error = err?.message || 'APK build failed.';
    job.stage = 'Build failed';
  }
}

export function startApkBuildJob(req: ApkBuildRequest): ApkBuildJob {
  cleanupOldJobs();
  const id = `apk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const safeName = (req.appName || 'MyApp').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const job: ApkBuildJob = {
    id,
    status: 'queued',
    stage: 'Initializing cloud Android build...',
    progress: 5,
    appName: req.appName || 'My App',
    apkFileName: `${safeName}.apk`,
    createdAt: Date.now(),
  };
  jobs.set(id, job);

  // Fire async build without blocking HTTP response
  void runApkBuildJob(id, req);
  return job;
}

export function getApkBuildJob(id: string): ApkBuildJob | undefined {
  return jobs.get(id);
}
