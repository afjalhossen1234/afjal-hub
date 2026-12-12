import React, { useState, useRef, useEffect } from 'react';
import {
  Globe,
  Download,
  FileText,
  Image as ImageIcon,
  Code2,
  Zap,
  ArrowRight,
  ArrowLeft,
  Check,
  Smartphone,
  Monitor,
  Lock,
  Mic,
  MapPin,
  HardDrive,
  Camera,
  Bell,
  Bluetooth,
  Wifi,
  Phone,
  Eye,
  EyeOff,
  ExternalLink,
  RefreshCw,
  Package,
  Layers,
  Sun,
  Moon,
  ChevronDown,
  Upload,
  Palette,
  RotateCcw,
  X,
} from 'lucide-react';

// ─── Types ──────────────────────────────────────────────────────────────────

type ConverterMode = 'website' | 'offline-zip' | 'documents' | 'gallery' | 'html' | 'jsx' | 'live-dev';
type IconMode = 'auto' | 'custom';
type Orientation = 'portrait' | 'landscape' | 'sensor';
type StatusBarStyle = 'default' | 'light' | 'dark';

interface AppData {
  mode: ConverterMode;
  websiteUrl: string;
  appName: string;
  packageName: string;
  version: string;
  versionCode: string;
  minAndroid: string;
  iconMode: IconMode;
  iconColor: string;
  customIconFile: File | null;
  customIconPreview: string | null;
  splashColor: string;
  themeColor: string;
  statusBarStyle: StatusBarStyle;
  orientation: Orientation;
  navBarColor: string;
  enableJs: boolean;
  enableLocalStorage: boolean;
  enableZoom: boolean;
  enablePullRefresh: boolean;
  enableDeepLinks: boolean;
  enableOffline: boolean;
  permissions: Record<string, boolean>;
  htmlFile: File | null;
  zipFile: File | null;
}

const ICON_COLORS = [
  { hex: '#EF4444', label: 'Red' },
  { hex: '#3B82F6', label: 'Blue' },
  { hex: '#22C55E', label: 'Green' },
  { hex: '#7C3AED', label: 'Purple' },
  { hex: '#F59E0B', label: 'Orange' },
  { hex: '#38BDF8', label: 'Sky Blue' },
];

const PERMISSIONS_LIST = [
  { key: 'camera', label: 'Camera', icon: Camera, desc: 'Access device camera' },
  { key: 'microphone', label: 'Microphone', icon: Mic, desc: 'Record audio' },
  { key: 'location', label: 'Location', icon: MapPin, desc: 'Access GPS location' },
  { key: 'storage', label: 'Storage', icon: HardDrive, desc: 'Read/write files' },
  { key: 'notifications', label: 'Notifications', icon: Bell, desc: 'Push notifications' },
  { key: 'bluetooth', label: 'Bluetooth', icon: Bluetooth, desc: 'Bluetooth access' },
  { key: 'internet', label: 'Internet', icon: Wifi, desc: 'Network access (required)', locked: true },
  { key: 'phone', label: 'Phone State', icon: Phone, desc: 'Read phone state' },
];

const STEPS = [
  { num: 1, label: 'App' },
  { num: 2, label: 'Look' },
  { num: 3, label: 'Features' },
  { num: 4, label: 'Permissions' },
  { num: 5, label: 'Finish' },
];

const CONVERTER_MODES: { id: ConverterMode; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'website', label: 'Website', icon: ({ className }) => <Globe className={className} /> },
  { id: 'offline-zip', label: 'Offline ZIP', icon: ({ className }) => <Download className={className} /> },
  { id: 'documents', label: 'Documents', icon: ({ className }) => <FileText className={className} /> },
  { id: 'gallery', label: 'Gallery', icon: ({ className }) => <ImageIcon className={className} /> },
  { id: 'html', label: 'HTML', icon: ({ className }) => <Code2 className={className} /> },
  { id: 'jsx', label: 'JSX', icon: ({ className }) => <Layers className={className} /> },
  { id: 'live-dev', label: 'Live Dev', icon: ({ className }) => <Zap className={className} /> },
];

// ─── Helper: generate a package name from app name ───────────────────────────
function toPackageName(name: string): string {
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return slug ? `com.afjalhub.${slug}` : 'com.afjalhub.myapp';
}

// ─── Step Indicator ──────────────────────────────────────────────────────────
const StepIndicator: React.FC<{ current: number }> = ({ current }) => (
  <div className="flex items-center justify-center gap-0 mb-6 select-none">
    {STEPS.map((step, idx) => {
      const done = step.num < current;
      const active = step.num === current;
      return (
        <React.Fragment key={step.num}>
          <div className="flex flex-col items-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all
                ${active ? 'bg-indigo-600 border-indigo-600 text-white' : ''}
                ${done ? 'bg-indigo-600 border-indigo-600 text-white' : ''}
                ${!active && !done ? 'bg-white border-gray-300 text-gray-400' : ''}
              `}
            >
              {done ? <Check className="w-4 h-4" /> : step.num}
            </div>
            <span
              className={`text-[11px] mt-1 font-medium ${active ? 'text-indigo-600' : 'text-gray-400'}`}
            >
              {step.label}
            </span>
          </div>
          {idx < STEPS.length - 1 && (
            <div
              className={`h-0.5 w-8 sm:w-12 mx-1 mt-[-14px] transition-colors ${done ? 'bg-indigo-600' : 'bg-gray-200'}`}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── Section Heading ─────────────────────────────────────────────────────────
const SectionHeading: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="border-l-4 border-indigo-500 pl-3 mb-4">
    <h3 className="text-base font-bold text-gray-900">{title}</h3>
    {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
  </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────
export const HtmlToApk: React.FC = () => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<AppData>({
    mode: 'website',
    websiteUrl: '',
    appName: '',
    packageName: '',
    version: '1.0.0',
    versionCode: '',
    minAndroid: '24',
    iconMode: 'auto',
    iconColor: '#4F46E5',
    customIconFile: null,
    customIconPreview: null,
    splashColor: '#4F46E5',
    themeColor: '#4F46E5',
    statusBarStyle: 'default',
    orientation: 'portrait',
    navBarColor: '#FFFFFF',
    enableJs: true,
    enableLocalStorage: true,
    enableZoom: false,
    enablePullRefresh: true,
    enableDeepLinks: false,
    enableOffline: false,
    permissions: {
      camera: false,
      microphone: false,
      location: false,
      storage: false,
      notifications: true,
      bluetooth: false,
      internet: true,
      phone: false,
    },
    htmlFile: null,
    zipFile: null,
  });

  const iconFileRef = useRef<HTMLInputElement>(null);
  const htmlFileRef = useRef<HTMLInputElement>(null);
  const zipFileRef = useRef<HTMLInputElement>(null);
  const pollTimerRef = useRef<any>(null);

  // ── Real Cloud APK Build States ──
  const [buildJobId, setBuildJobId] = useState<string | null>(null);
  const [buildStatus, setBuildStatus] = useState<'idle' | 'queued' | 'building' | 'completed' | 'error'>('idle');
  const [buildProgress, setBuildProgress] = useState<number>(0);
  const [buildStage, setBuildStage] = useState<string>('');
  const [buildError, setBuildError] = useState<string | null>(null);
  const [builtApkName, setBuiltApkName] = useState<string>('');
  const [builtApkSize, setBuiltApkSize] = useState<number>(0);
  const [builtZipSize, setBuiltZipSize] = useState<number>(0);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  const setField = <K extends keyof AppData>(key: K, value: AppData[K]) =>
    setData((prev) => ({ ...prev, [key]: value }));

  const handleAppNameChange = (name: string) => {
    setField('appName', name);
    if (!data.packageName || data.packageName === toPackageName(data.appName)) {
      setField('packageName', toPackageName(name));
    }
  };

  const handleIconFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setData((prev) => ({
        ...prev,
        customIconFile: file,
        customIconPreview: URL.createObjectURL(file),
        iconMode: 'custom',
      }));
    }
  };

  const handleHtmlFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setField('htmlFile', file);
  };

  const handleZipFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setField('zipFile', file);
  };

  const togglePermission = (key: string, locked?: boolean) => {
    if (locked) return;
    setData((prev) => ({
      ...prev,
      permissions: { ...prev.permissions, [key]: !prev.permissions[key] },
    }));
  };

  // ── Real Direct Cloud APK Build (No Redirect) ───────────────────────────────
  const handleBuild = async () => {
    const targetUrl = data.websiteUrl.trim();
    if (!targetUrl) {
      setBuildStatus('error');
      setBuildError(
        'Cloud APK compilation requires a live public Website URL (Step 1). Please enter your Website URL (e.g. https://zentrix-it.vercel.app/) to compile a real signed .apk.'
      );
      return;
    }

    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    setBuildError(null);
    setBuildStatus('queued');
    setBuildProgress(5);
    setBuildStage('Starting real Android APK build...');
    setBuildJobId(null);

    try {
      const res = await fetch('/api/apk/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteUrl: targetUrl,
          appName: data.appName || 'My App',
          packageName: data.packageName || toPackageName(data.appName || 'myapp'),
          version: data.version || '1.0.0',
          versionCode: Number(data.versionCode) || 1,
          minAndroid: Number(data.minAndroid) || 24,
          themeColor: data.themeColor,
          splashColor: data.splashColor,
          navBarColor: data.navBarColor,
          orientation: data.orientation === 'sensor' ? 'default' : data.orientation,
        }),
      });

      const startJson = await res.json();
      if (!res.ok) {
        throw new Error(startJson.error || 'Failed to start APK build.');
      }

      const jobId = startJson.jobId as string;
      setBuildJobId(jobId);

      pollTimerRef.current = setInterval(async () => {
        try {
          const stRes = await fetch(`/api/apk/status?id=${encodeURIComponent(jobId)}`);
          const st = await stRes.json();
          if (!stRes.ok) {
            throw new Error(st.error || 'Lost connection to build job.');
          }

          setBuildStatus(st.status);
          setBuildProgress(st.progress || 0);
          setBuildStage(st.stage || '');

          if (st.status === 'completed') {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
            setBuiltApkName(st.apkFileName || 'app-release.apk');
            setBuiltApkSize(st.apkSizeBytes || 0);
            setBuiltZipSize(st.zipSizeBytes || 0);
          } else if (st.status === 'error') {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
            setBuildError(st.error || 'APK compilation failed.');
          }
        } catch (pollErr: any) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          setBuildStatus('error');
          setBuildError(pollErr.message || 'Status polling failed.');
        }
      }, 2000);
    } catch (err: any) {
      setBuildStatus('error');
      setBuildError(err.message || 'Failed to initiate APK build.');
    }
  };

  // ── Step validation ────────────────────────────────────────────────────────
  const canContinue = () => {
    if (step === 1) {
      if (data.mode === 'website') return data.websiteUrl.trim().length > 0 && data.appName.trim().length > 0;
      if (data.mode === 'html') return data.htmlFile !== null && data.appName.trim().length > 0;
      if (data.mode === 'offline-zip') return data.zipFile !== null && data.appName.trim().length > 0;
      return data.appName.trim().length > 0;
    }
    return true;
  };

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 1 — App
  // ─────────────────────────────────────────────────────────────────────────
  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Your App */}
      <SectionHeading title="Your app" />

      {/* Converter Mode */}
      <div>
        <label className="text-sm font-semibold text-gray-800 mb-3 block">
          Converter Mode <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {CONVERTER_MODES.map(({ id, label, icon: Icon }) => {
            const active = data.mode === id;
            return (
              <button
                key={id}
                onClick={() => setField('mode', id)}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border-2 transition-all
                  ${active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                  }`}
              >
                <Icon className={`w-6 h-6 ${active ? 'text-indigo-600' : 'text-gray-400'}`} />
                <span className={`text-xs font-semibold ${active ? 'text-indigo-700' : 'text-gray-600'}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* URL input (website mode) */}
      {data.mode === 'website' && (
        <div>
          <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
            Website URL <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            value={data.websiteUrl}
            onChange={(e) => setField('websiteUrl', e.target.value)}
            placeholder="https://example.com"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      )}

      {/* HTML file upload */}
      {data.mode === 'html' && (
        <div>
          <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
            HTML File <span className="text-red-500">*</span>
          </label>
          <button
            onClick={() => htmlFileRef.current?.click()}
            className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center gap-2 text-gray-500 hover:border-indigo-400 hover:bg-indigo-50 transition-all"
          >
            <Upload className="w-6 h-6" />
            <span className="text-sm">{data.htmlFile ? data.htmlFile.name : 'Click to upload .html file'}</span>
          </button>
          <input ref={htmlFileRef} type="file" accept=".html,.htm" onChange={handleHtmlFileChange} className="hidden" />
        </div>
      )}

      {/* ZIP file upload */}
      {data.mode === 'offline-zip' && (
        <div>
          <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
            ZIP Archive <span className="text-red-500">*</span>
          </label>
          <button
            onClick={() => zipFileRef.current?.click()}
            className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center gap-2 text-gray-500 hover:border-indigo-400 hover:bg-indigo-50 transition-all"
          >
            <Download className="w-6 h-6" />
            <span className="text-sm">{data.zipFile ? data.zipFile.name : 'Click to upload .zip file'}</span>
          </button>
          <input ref={zipFileRef} type="file" accept=".zip" onChange={handleZipFileChange} className="hidden" />
        </div>
      )}

      {/* App Name */}
      <div>
        <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
          App Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.appName}
          onChange={(e) => handleAppNameChange(e.target.value)}
          placeholder="My Awesome App"
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* App Details */}
      <SectionHeading title="App Details" subtitle="Filled in for you. Change them if you need to." />

      <div className="space-y-4">
        {/* Package Name */}
        <div>
          <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
            Package Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={data.packageName}
            onChange={(e) => setField('packageName', e.target.value)}
            placeholder="com.company.myapp"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 font-mono"
          />
        </div>

        {/* Version */}
        <div>
          <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
            Version <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={data.version}
            onChange={(e) => setField('version', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Version Code */}
        <div>
          <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
            Version code <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="number"
            value={data.versionCode}
            onChange={(e) => setField('versionCode', e.target.value)}
            placeholder="e.g. 1"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
          <p className="text-xs text-gray-400 mt-1">
            Play needs a higher number on every upload; leave empty to derive it from the version name.
          </p>
        </div>

        {/* Min Android */}
        <div>
          <label className="text-sm font-semibold text-gray-800 mb-1.5 block">
            Minimum Android version <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="number"
            value={data.minAndroid}
            onChange={(e) => setField('minAndroid', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
          <p className="text-xs text-gray-400 mt-1">
            Android 7.0 and newer. Older phones will not be offered the app.
          </p>
        </div>

        {/* Package name helper */}
        <button
          onClick={() => setField('packageName', toPackageName(data.appName || 'myapp'))}
          className="flex items-center gap-2 text-sm text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 w-full hover:bg-indigo-100 transition-colors"
        >
          <Package className="w-4 h-4" />
          <span>Auto-fill package name</span>
        </button>
      </div>

      {/* App Icon */}
      <SectionHeading title="App Icon" />

      <div className="space-y-4">
        {/* Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setField('iconMode', 'auto')}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all
              ${data.iconMode === 'auto'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
          >
            Auto Generate
          </button>
          <button
            onClick={() => { setField('iconMode', 'custom'); iconFileRef.current?.click(); }}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all
              ${data.iconMode === 'custom'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
          >
            Upload Custom
          </button>
          <input ref={iconFileRef} type="file" accept="image/*" onChange={handleIconFileChange} className="hidden" />
        </div>

        {data.iconMode === 'custom' && data.customIconPreview && (
          <div className="flex items-center gap-3">
            <img src={data.customIconPreview} alt="Custom Icon" className="w-14 h-14 rounded-2xl object-cover border border-gray-200" />
            <div>
              <p className="text-sm font-semibold text-gray-700">{data.customIconFile?.name}</p>
              <button
                onClick={() => { setData((p) => ({ ...p, customIconFile: null, customIconPreview: null, iconMode: 'auto' })); }}
                className="text-xs text-red-500 mt-0.5 flex items-center gap-1 hover:text-red-700"
              >
                <X className="w-3 h-3" /> Remove
              </button>
            </div>
          </div>
        )}

        {data.iconMode === 'auto' && (
          <>
            <div>
              <p className="text-sm text-gray-600 mb-3">Select icon color:</p>
              <div className="flex gap-3">
                {ICON_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => setField('iconColor', c.hex)}
                    title={c.label}
                    className={`w-9 h-9 rounded-full transition-all ${data.iconColor === c.hex ? 'ring-2 ring-offset-2 ring-indigo-600 scale-110' : 'hover:scale-105'}`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Hex color input */}
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div
                className="w-8 h-8 rounded-lg flex-shrink-0 border border-gray-200"
                style={{ backgroundColor: data.iconColor }}
              />
              <input
                type="text"
                value={data.iconColor}
                onChange={(e) => {
                  const v = e.target.value;
                  if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) setField('iconColor', v);
                }}
                className="flex-1 text-sm font-mono text-gray-900 bg-transparent outline-none"
                maxLength={7}
              />
            </div>

            <p className="text-xs text-gray-400">
              <span className="font-semibold">Alternate app icons</span> (optional) — Up to 4 extra icons your app can switch to with <code className="bg-gray-100 px-1 rounded">WebToApk.setAppIcon(name)</code>.
            </p>
          </>
        )}
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 2 — Look
  // ─────────────────────────────────────────────────────────────────────────
  const renderStep2 = () => (
    <div className="space-y-6">
      <SectionHeading title="Splash Screen" subtitle="Shown while your app loads." />

      <div>
        <label className="text-sm font-semibold text-gray-800 mb-1.5 block">Splash Background Color</label>
        <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-white">
          <input
            type="color"
            value={data.splashColor}
            onChange={(e) => setField('splashColor', e.target.value)}
            className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
          />
          <span className="text-sm font-mono text-gray-700">{data.splashColor.toUpperCase()}</span>
        </div>
      </div>

      <SectionHeading title="Theme & UI" />

      <div>
        <label className="text-sm font-semibold text-gray-800 mb-1.5 block">App Theme Color</label>
        <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-white">
          <input
            type="color"
            value={data.themeColor}
            onChange={(e) => setField('themeColor', e.target.value)}
            className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
          />
          <span className="text-sm font-mono text-gray-700">{data.themeColor.toUpperCase()}</span>
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-800 mb-2 block">Status Bar Style</label>
        <div className="flex gap-2">
          {(['default', 'light', 'dark'] as StatusBarStyle[]).map((s) => (
            <button
              key={s}
              onClick={() => setField('statusBarStyle', s)}
              className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all capitalize
                ${data.statusBarStyle === s
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
            >
              {s === 'light' ? <><Sun className="w-4 h-4 inline mr-1" />Light</> : s === 'dark' ? <><Moon className="w-4 h-4 inline mr-1" />Dark</> : 'Default'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-800 mb-2 block">Screen Orientation</label>
        <div className="flex gap-2">
          {([
            { val: 'portrait', label: 'Portrait', icon: Smartphone },
            { val: 'landscape', label: 'Landscape', icon: Monitor },
            { val: 'sensor', label: 'Auto', icon: RotateCcw },
          ] as { val: Orientation; label: string; icon: React.FC<{ className?: string }> }[]).map(({ val, label, icon: Icon }) => (
            <button
              key={val}
              onClick={() => setField('orientation', val)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all
                ${data.orientation === val
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-800 mb-1.5 block">Navigation Bar Color</label>
        <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-white">
          <input
            type="color"
            value={data.navBarColor}
            onChange={(e) => setField('navBarColor', e.target.value)}
            className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
          />
          <span className="text-sm font-mono text-gray-700">{data.navBarColor.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 3 — Features
  // ─────────────────────────────────────────────────────────────────────────
  const features: { key: keyof AppData; label: string; desc: string; icon: React.FC<{ className?: string }> }[] = [
    { key: 'enableJs', label: 'JavaScript', desc: 'Enable JavaScript execution', icon: ({ className }) => <Code2 className={className} /> },
    { key: 'enableLocalStorage', label: 'Local Storage', desc: 'Persist data between sessions', icon: ({ className }) => <HardDrive className={className} /> },
    { key: 'enableZoom', label: 'Pinch to Zoom', desc: 'Allow user to zoom in/out', icon: ({ className }) => <Eye className={className} /> },
    { key: 'enablePullRefresh', label: 'Pull to Refresh', desc: 'Swipe down to reload page', icon: ({ className }) => <RefreshCw className={className} /> },
    { key: 'enableDeepLinks', label: 'Deep Links', desc: 'Handle external app links', icon: ({ className }) => <ExternalLink className={className} /> },
    { key: 'enableOffline', label: 'Offline Mode', desc: 'Show cached content offline', icon: ({ className }) => <Wifi className={className} /> },
  ];

  const renderStep3 = () => (
    <div className="space-y-4">
      <SectionHeading title="WebView Features" subtitle="Toggle the capabilities your app needs." />
      {features.map(({ key, label, desc, icon: Icon }) => (
        <div
          key={key}
          className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Icon className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{label}</p>
              <p className="text-xs text-gray-400">{desc}</p>
            </div>
          </div>
          <button
            onClick={() => setField(key, !data[key] as AppData[typeof key])}
            className={`w-12 h-6 rounded-full transition-all relative ${data[key] ? 'bg-indigo-600' : 'bg-gray-200'}`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${data[key] ? 'left-6' : 'left-0.5'}`}
            />
          </button>
        </div>
      ))}
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 4 — Permissions
  // ─────────────────────────────────────────────────────────────────────────
  const renderStep4 = () => (
    <div className="space-y-4">
      <SectionHeading title="Android Permissions" subtitle="Only request permissions your app actually uses." />
      {PERMISSIONS_LIST.map(({ key, label, icon: Icon, desc, locked }) => (
        <div
          key={key}
          onClick={() => togglePermission(key, locked)}
          className={`flex items-center justify-between p-4 bg-white border rounded-xl transition-all
            ${locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-indigo-300'}
            ${data.permissions[key] ? 'border-indigo-300 bg-indigo-50/40' : 'border-gray-200'}`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${data.permissions[key] ? 'bg-indigo-100' : 'bg-gray-100'}`}>
              <Icon className={`w-5 h-5 ${data.permissions[key] ? 'text-indigo-600' : 'text-gray-400'}`} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                {label}
                {locked && <Lock className="w-3 h-3 text-gray-400" />}
              </p>
              <p className="text-xs text-gray-400">{desc}</p>
            </div>
          </div>
          <div
            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all
              ${data.permissions[key] ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 bg-white'}`}
          >
            {data.permissions[key] && <Check className="w-3.5 h-3.5 text-white" />}
          </div>
        </div>
      ))}
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 5 — Finish / Review
  // ─────────────────────────────────────────────────────────────────────────
  const renderStep5 = () => {
    const enabledPerms = PERMISSIONS_LIST.filter((p) => data.permissions[p.key]).map((p) => p.label);
    return (
      <div className="space-y-6">
        <SectionHeading title="Review & Build" subtitle="Everything looks good? Hit Build to generate your APK." />

        {/* Summary card */}
        <div className="bg-white border border-gray-200 rounded-2xl divide-y divide-gray-100 overflow-hidden">
          {/* App Icon preview */}
          <div className="flex items-center gap-4 p-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow flex-shrink-0 overflow-hidden"
              style={{ backgroundColor: data.iconMode === 'auto' ? data.iconColor : '#6366f1' }}
            >
              {data.iconMode === 'custom' && data.customIconPreview ? (
                <img src={data.customIconPreview} alt="Icon" className="w-full h-full object-cover" />
              ) : (
                (data.appName || 'A').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <p className="font-bold text-gray-900 text-base">{data.appName || 'Unnamed App'}</p>
              <p className="text-xs font-mono text-gray-500">{data.packageName || 'com.example.app'}</p>
              <p className="text-xs text-gray-400">v{data.version} • Min Android {data.minAndroid}</p>
            </div>
          </div>

          {/* Mode */}
          <div className="flex justify-between items-center px-4 py-3">
            <span className="text-sm text-gray-600">Mode</span>
            <span className="text-sm font-semibold text-gray-900 capitalize">{data.mode.replace('-', ' ')}</span>
          </div>

          {data.mode === 'website' && (
            <div className="flex justify-between items-center px-4 py-3">
              <span className="text-sm text-gray-600">URL</span>
              <span className="text-sm font-semibold text-indigo-600 truncate max-w-[180px]">{data.websiteUrl}</span>
            </div>
          )}

          {/* Look */}
          <div className="flex justify-between items-center px-4 py-3">
            <span className="text-sm text-gray-600">Theme Color</span>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: data.themeColor }} />
              <span className="text-sm font-mono text-gray-900">{data.themeColor.toUpperCase()}</span>
            </div>
          </div>

          <div className="flex justify-between items-center px-4 py-3">
            <span className="text-sm text-gray-600">Orientation</span>
            <span className="text-sm font-semibold text-gray-900 capitalize">{data.orientation}</span>
          </div>

          {/* Permissions */}
          <div className="px-4 py-3">
            <span className="text-sm text-gray-600">Permissions</span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {enabledPerms.map((p) => (
                <span key={p} className="px-2 py-0.5 text-xs rounded-full bg-indigo-100 text-indigo-700 font-medium">{p}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Real In-App Cloud Build Status & Output */}
        {buildStatus === 'idle' && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
            <p className="text-sm text-indigo-900 font-semibold mb-1">Direct Signed APK Compiler</p>
            <p className="text-xs text-indigo-700 leading-relaxed">
              Your app will be compiled directly right here into a <strong>real, signed, installable .APK</strong> file (plus Google Play <strong>.AAB &amp; Keystore</strong> bundle) — without redirecting to any 2nd website.
            </p>
          </div>
        )}

        {(buildStatus === 'queued' || buildStatus === 'building') && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
              <span className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
                Compiling Android APK...
              </span>
              <span className="font-mono text-indigo-600">{buildProgress}%</span>
            </div>
            <div className="w-full h-2.5 bg-indigo-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-500 rounded-full"
                style={{ width: `${buildProgress}%` }}
              />
            </div>
            <p className="text-xs text-indigo-700">{buildStage}</p>
          </div>
        )}

        {buildStatus === 'error' && buildError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-1">
            <p className="text-sm text-red-800 font-bold">APK Build Failed</p>
            <p className="text-xs text-red-700 leading-relaxed">{buildError}</p>
          </div>
        )}

        {buildStatus === 'completed' && buildJobId && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <Check className="w-5 h-5 text-emerald-600" />
              <span>Real Signed APK Ready to Install!</span>
            </div>
            <p className="text-xs text-emerald-700">
              File: <strong className="font-mono">{builtApkName}</strong> ({(builtApkSize / (1024 * 1024)).toFixed(2)} MB)
            </p>
            <div className="grid grid-cols-1 gap-2">
              <a
                href={`/api/apk/download?id=${encodeURIComponent(buildJobId)}&format=apk`}
                download={builtApkName}
                className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Download className="w-4 h-4" />
                Download {builtApkName} (Install on Android)
              </a>
              <a
                href={`/api/apk/download?id=${encodeURIComponent(buildJobId)}&format=zip`}
                download={builtApkName.replace(/\.apk$/i, '_bundle.zip')}
                className="w-full py-2.5 rounded-full bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Package className="w-4 h-4" />
                Download Full Bundle (.AAB + Signing Keystore • {(builtZipSize / (1024 * 1024)).toFixed(2)} MB)
              </a>
            </div>
          </div>
        )}

        {/* Build button */}
        <button
          onClick={handleBuild}
          disabled={buildStatus === 'queued' || buildStatus === 'building'}
          className="w-full py-4 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 active:scale-95 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          {buildStatus === 'queued' || buildStatus === 'building' ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Building APK Directly (1–2 min)...
            </>
          ) : (
            <>
              <Smartphone className="w-5 h-5" />
              {buildStatus === 'completed' ? 'Rebuild APK Package' : 'Build & Download Real APK'}
            </>
          )}
        </button>

        <p className="text-center text-xs text-gray-400">
          Compiles a real Android Gradle APK directly inside Afjal Hub — no external redirect.
        </p>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────
  return (
    // Light theme wrapper — only inside this component
    <div className="min-h-screen bg-gray-50 text-gray-900 -mx-4 sm:-mx-6 -my-4">
      <div className="max-w-lg mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-gray-900">Create Your App</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 bg-white border border-gray-200 rounded-full px-3 py-1 font-semibold">FREE</span>
          </div>
        </div>

        {/* Step Indicator */}
        <StepIndicator current={step} />

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
          {step === 5 && renderStep5()}
        </div>

        {/* Navigation */}
        <div className="flex gap-3 mt-5">
          {step > 1 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-2 px-6 py-4 rounded-full border-2 border-gray-200 text-gray-700 font-semibold hover:border-gray-300 bg-white transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}

          {step < 5 && (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canContinue()}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-full text-white font-bold text-base transition-all shadow
                ${canContinue()
                  ? 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'
                  : 'bg-indigo-300 cursor-not-allowed'}`}
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
