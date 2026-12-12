import http from 'http';
import https from 'https';
import tls from 'tls';
import dns from 'dns';
import { URL } from 'url';
import {
  WebsiteScanResult,
  SecurityHeaderItem,
  TechnologyFinding,
  DiscoveredEndpoint,
  OtpEndpointFinding,
  SecurityVulnerabilityFinding,
  LinkItem,
  ResourceItem,
  SslCertificateInfo,
  HttpMethod,
  DiscoveryLabel
} from '../types/analyzer';

// ── SSRF & Private IP Protection ──────────────────────────────────────────
export function isPrivateIp(ip: string): boolean {
  // IPv4 checks
  if (ip === '127.0.0.1' || ip === '0.0.0.0' || ip === 'localhost') return true;
  const parts = ip.split('.').map(Number);
  if (parts.length === 4) {
    if (parts[0] === 10) return true; // 10.0.0.0/8
    if (parts[0] === 127) return true; // 127.0.0.0/8
    if (parts[0] === 169 && parts[1] === 254) return true; // 169.254.0.0/16 Link-local
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true; // 172.16.0.0/12
    if (parts[0] === 192 && parts[1] === 168) return true; // 192.168.0.0/16
  }
  // IPv6 checks
  if (ip === '::1' || ip.startsWith('fe80:') || ip.startsWith('fc00:') || ip.startsWith('fd00:')) {
    return true;
  }
  return false;
}

export async function validateAndResolveUrl(inputUrl: string): Promise<{ url: URL; resolvedIp: string }> {
  let target = inputUrl.trim();
  if (!target.startsWith('http://') && !target.startsWith('https://')) {
    target = 'https://' + target;
  }

  const parsedUrl = new URL(target);
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS protocols are permitted.');
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw new Error('Access to localhost and internal domain names is blocked for security (SSRF Protection).');
  }

  // Check if hostname itself is an IP
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.includes(':')) {
    if (isPrivateIp(hostname)) {
      throw new Error(`Access to private IP address ${hostname} is blocked.`);
    }
  }

  // DNS Lookup
  const lookup = await dns.promises.lookup(hostname);
  if (isPrivateIp(lookup.address)) {
    throw new Error(`Hostname ${hostname} resolves to private IP (${lookup.address}), which is blocked for security.`);
  }

  return { url: parsedUrl, resolvedIp: lookup.address };
}

// ── Fetch HTTP Content & Headers with Timeout & Redirect Following ───────
export async function fetchUrl(
  urlObj: URL,
  timeoutMs = 9000,
  redirectHops = 0
): Promise<{ statusCode: number; statusText: string; headers: Record<string, string>; body: string; responseTime: number }> {
  if (redirectHops > 5) {
    throw new Error('Too many HTTP redirects (exceeded 5 hops).');
  }

  const startTime = Date.now();
  const isHttps = urlObj.protocol === 'https:';
  const client = isHttps ? https : http;

  return new Promise((resolve, reject) => {
    const req = client.request(
      urlObj,
      {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 AfjalHub-Security-Auditor/2.0',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Cache-Control': 'no-cache'
        },
        timeout: timeoutMs,
        rejectUnauthorized: false // We inspect certificate separately
      },
      (res) => {
        // Automatically follow 301, 302, 303, 307, 308 redirects to get the real page
        if (
          (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 303 || res.statusCode === 307 || res.statusCode === 308) &&
          res.headers.location
        ) {
          try {
            const nextUrl = new URL(res.headers.location, urlObj.href);
            req.destroy();
            fetchUrl(nextUrl, timeoutMs, redirectHops + 1).then(resolve).catch(reject);
            return;
          } catch {}
        }

        const rawHeaders: Record<string, string> = {};
        for (const [key, val] of Object.entries(res.headers)) {
          if (val) rawHeaders[key.toLowerCase()] = Array.isArray(val) ? val.join('; ') : val;
        }

        let data = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          data += chunk;
          // Limit response body size to 3MB for security
          if (data.length > 3 * 1024 * 1024) {
            req.destroy();
            resolve({
              statusCode: res.statusCode || 200,
              statusText: res.statusMessage || 'OK',
              headers: rawHeaders,
              body: data,
              responseTime: Date.now() - startTime
            });
          }
        });

        res.on('end', () => {
          resolve({
            statusCode: res.statusCode || 200,
            statusText: res.statusMessage || 'OK',
            headers: rawHeaders,
            body: data,
            responseTime: Date.now() - startTime
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`Connection to ${urlObj.hostname} timed out after ${timeoutMs}ms.`));
    });

    req.on('error', (err) => {
      reject(new Error(`Network error accessing ${urlObj.hostname}: ${err.message}`));
    });

    req.end();
  });
}

// ── Inspect SSL Certificate ────────────────────────────────────────────────
export async function inspectSslCertificate(hostname: string, port = 443): Promise<SslCertificateInfo> {
  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host: hostname,
        port: port,
        servername: hostname,
        rejectUnauthorized: false
      },
      () => {
        try {
          const cert = socket.getPeerCertificate(true);
          const protocol = socket.getProtocol() || 'TLSv1.3';
          const cipher = socket.getCipher()?.name || 'AES-GCM';

          if (!cert || Object.keys(cert).length === 0) {
            socket.destroy();
            resolve({
              valid: false,
              issuer: 'None detected',
              subject: hostname,
              validFrom: 'N/A',
              validTo: 'N/A',
              daysRemaining: 0
            });
            return;
          }

          const validToDate = new Date(cert.valid_to);
          const now = new Date();
          const daysRemaining = Math.max(0, Math.floor((validToDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
          const isValid = socket.authorized && daysRemaining > 0;

          const issuerStr = cert.issuer ? (cert.issuer.O || cert.issuer.CN || 'Verified Certificate Authority') : 'Unknown Issuer';
          const subjectStr = cert.subject ? (cert.subject.CN || hostname) : hostname;

          socket.destroy();
          resolve({
            valid: isValid,
            issuer: String(issuerStr),
            subject: String(subjectStr),
            validFrom: cert.valid_from || new Date().toISOString(),
            validTo: cert.valid_to || new Date().toISOString(),
            daysRemaining,
            protocol,
            cipher,
            serialNumber: cert.serialNumber || 'N/A',
            fingerprint: cert.fingerprint || 'N/A'
          });
        } catch {
          socket.destroy();
          resolve({
            valid: false,
            issuer: 'Error parsing certificate',
            subject: hostname,
            validFrom: 'N/A',
            validTo: 'N/A',
            daysRemaining: 0
          });
        }
      }
    );

    socket.on('error', () => {
      socket.destroy();
      resolve({
        valid: false,
        issuer: 'Unable to establish TLS connection',
        subject: hostname,
        validFrom: 'N/A',
        validTo: 'N/A',
        daysRemaining: 0
      });
    });

    socket.setTimeout(6000, () => {
      socket.destroy();
      resolve({
        valid: false,
        issuer: 'TLS connection timeout',
        subject: hostname,
        validFrom: 'N/A',
        validTo: 'N/A',
        daysRemaining: 0
      });
    });
  });
}

// ── Analyze Security Headers ──────────────────────────────────────────────
export function analyzeSecurityHeaders(headers: Record<string, string>, isHttps: boolean): SecurityHeaderItem[] {
  const list: SecurityHeaderItem[] = [];

  // 1. Strict-Transport-Security (HSTS)
  const hsts = headers['strict-transport-security'];
  if (hsts) {
    const hasPreload = hsts.includes('preload');
    const hasSubdomains = hsts.includes('includeSubDomains');
    list.push({
      header: 'Strict-Transport-Security',
      value: hsts,
      status: 'Pass',
      importance: 'Critical',
      description: 'Enforces encrypted HTTPS connections and mitigates SSL-stripping attacks.',
      recommendation: hasSubdomains ? 'Optimal configuration verified.' : 'Consider adding includeSubDomains directive.'
    });
  } else {
    list.push({
      header: 'Strict-Transport-Security',
      status: isHttps ? 'Fail' : 'Warning',
      importance: 'Critical',
      description: 'HSTS header missing. Browsers may connect via insecure plaintext HTTP initially.',
      recommendation: 'Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload'
    });
  }

  // 2. Content-Security-Policy (CSP)
  const csp = headers['content-security-policy'];
  if (csp) {
    const hasUnsafeInline = csp.includes("'unsafe-inline'");
    list.push({
      header: 'Content-Security-Policy',
      value: csp.length > 100 ? csp.substring(0, 100) + '...' : csp,
      status: hasUnsafeInline ? 'Warning' : 'Pass',
      importance: 'Critical',
      description: 'Restricts script sources and mitigates Cross-Site Scripting (XSS) and data injection attacks.',
      recommendation: hasUnsafeInline ? 'Contains unsafe-inline directive. Consider moving to cryptographic nonces or hashes.' : 'Strong Content Security Policy active.'
    });
  } else {
    list.push({
      header: 'Content-Security-Policy',
      status: 'Fail',
      importance: 'Critical',
      description: 'No Content-Security-Policy header defined. Vulnerable to XSS and unauthorized script execution.',
      recommendation: "Implement a baseline CSP: default-src 'self'; script-src 'self'; object-src 'none';"
    });
  }

  // 3. X-Frame-Options
  const xfo = headers['x-frame-options'];
  if (xfo) {
    list.push({
      header: 'X-Frame-Options',
      value: xfo,
      status: 'Pass',
      importance: 'High',
      description: 'Controls whether the website can be framed inside an <iframe>, preventing Clickjacking.',
      recommendation: 'Clickjacking protection enabled.'
    });
  } else {
    list.push({
      header: 'X-Frame-Options',
      status: 'Fail',
      importance: 'High',
      description: 'Missing X-Frame-Options header. Page could potentially be framed in malicious phishing overlays.',
      recommendation: 'Add header: X-Frame-Options: DENY or SAMEORIGIN'
    });
  }

  // 4. X-Content-Type-Options
  const xcto = headers['x-content-type-options'];
  if (xcto && xcto.toLowerCase().includes('nosniff')) {
    list.push({
      header: 'X-Content-Type-Options',
      value: xcto,
      status: 'Pass',
      importance: 'Medium',
      description: 'Prevents MIME-type sniffing by browsers.',
      recommendation: 'Correctly set to nosniff.'
    });
  } else {
    list.push({
      header: 'X-Content-Type-Options',
      status: 'Fail',
      importance: 'Medium',
      description: 'Missing nosniff header. Allows browsers to guess MIME types which can lead to script execution.',
      recommendation: 'Add header: X-Content-Type-Options: nosniff'
    });
  }

  // 5. Referrer-Policy
  const refPol = headers['referrer-policy'];
  if (refPol) {
    list.push({
      header: 'Referrer-Policy',
      value: refPol,
      status: 'Pass',
      importance: 'Medium',
      description: 'Protects user privacy by controlling referral information sent in outgoing request headers.',
      recommendation: 'Referrer information is actively restricted.'
    });
  } else {
    list.push({
      header: 'Referrer-Policy',
      status: 'Warning',
      importance: 'Medium',
      description: 'Referrer-Policy is not specified. Full URL may leak to third-party endpoints.',
      recommendation: 'Add header: Referrer-Policy: strict-origin-when-cross-origin'
    });
  }

  // 6. Permissions-Policy
  const permPol = headers['permissions-policy'] || headers['feature-policy'];
  if (permPol) {
    list.push({
      header: 'Permissions-Policy',
      value: permPol.length > 80 ? permPol.substring(0, 80) + '...' : permPol,
      status: 'Pass',
      importance: 'Low',
      description: 'Restricts browser device features like camera, microphone, geolocation.',
      recommendation: 'Device permissions explicitly restricted.'
    });
  } else {
    list.push({
      header: 'Permissions-Policy',
      status: 'Warning',
      importance: 'Low',
      description: 'Missing Permissions-Policy. Browser hardware features are unrestricted by default.',
      recommendation: 'Add header: Permissions-Policy: camera=(), microphone=(), geolocation=()'
    });
  }

  // 7. CORS (Access-Control-Allow-Origin)
  const cors = headers['access-control-allow-origin'];
  if (cors) {
    const isWildcard = cors === '*';
    list.push({
      header: 'Access-Control-Allow-Origin',
      value: cors,
      status: isWildcard ? 'Warning' : 'Pass',
      importance: 'High',
      description: 'Defines which cross-origin websites can read data from this domain.',
      recommendation: isWildcard ? 'Wildcard (*) allows any external site to read public responses. Restrict if private data is served.' : 'Restricted CORS domain configured.'
    });
  }

  return list;
}

// ── Technology Detection Engine ───────────────────────────────────────────
export function detectTechnologies(
  html: string,
  headers: Record<string, string>,
  scripts: string[]
): TechnologyFinding[] {
  const techs: TechnologyFinding[] = [];
  const lowerHtml = html.toLowerCase();
  const lowerScripts = scripts.map((s) => s.toLowerCase()).join(' ');

  // React
  if (html.includes('_reactRootContainer') || html.includes('data-reactroot') || lowerScripts.includes('react') || lowerScripts.includes('react-dom')) {
    techs.push({
      name: 'React',
      category: 'UI Library',
      confidence: 95,
      evidence: ['DOM attributes (_reactRootContainer/data-reactroot)', 'React runtime bundle signatures']
    });
  }

  // Next.js
  if (html.includes('__NEXT_DATA__') || html.includes('/_next/') || lowerScripts.includes('/_next/static')) {
    techs.push({
      name: 'Next.js',
      category: 'Framework',
      confidence: 100,
      evidence: ['__NEXT_DATA__ hydration JSON', '/_next/ static asset directory']
    });
  }

  // Vue.js / Nuxt
  if (html.includes('v-cloak') || html.includes('data-v-') || lowerScripts.includes('vue.runtime') || lowerScripts.includes('vue.esm')) {
    techs.push({
      name: 'Vue.js',
      category: 'UI Library',
      confidence: 90,
      evidence: ['Scoped CSS attributes (data-v-*)', 'Vue runtime bundle']
    });
  }
  if (html.includes('__NUXT__') || html.includes('/_nuxt/')) {
    techs.push({
      name: 'Nuxt',
      category: 'Framework',
      confidence: 98,
      evidence: ['__NUXT__ server state', '/_nuxt/ chunk paths']
    });
  }

  // Angular
  if (html.includes('ng-version') || html.includes('ng-app') || lowerScripts.includes('@angular/core')) {
    const match = html.match(/ng-version="([^"]+)"/);
    techs.push({
      name: 'Angular',
      category: 'Framework',
      version: match ? match[1] : undefined,
      confidence: 95,
      evidence: ['ng-version DOM attribute', 'Angular platform bundle']
    });
  }

  // Tailwind CSS
  if (
    lowerHtml.includes('tailwind') ||
    (lowerHtml.includes('flex') && lowerHtml.includes('items-center') && lowerHtml.includes('rounded-') && lowerHtml.includes('bg-'))
  ) {
    techs.push({
      name: 'Tailwind CSS',
      category: 'UI Library',
      confidence: 90,
      evidence: ['Utility classes naming patterns', 'Tailwind stylesheet signature']
    });
  }

  // Bootstrap
  if (lowerHtml.includes('bootstrap') || lowerScripts.includes('bootstrap')) {
    techs.push({
      name: 'Bootstrap',
      category: 'UI Library',
      confidence: 92,
      evidence: ['Bootstrap CSS/JS resource references']
    });
  }

  // WordPress
  if (lowerHtml.includes('/wp-content/') || lowerHtml.includes('/wp-includes/') || lowerHtml.includes('name="generator" content="wordpress')) {
    techs.push({
      name: 'WordPress',
      category: 'CMS',
      confidence: 100,
      evidence: ['wp-content / wp-includes directory structure', 'WordPress meta generator']
    });
  }

  // Shopify
  if (lowerHtml.includes('shopify.theme') || lowerHtml.includes('cdn.shopify.com')) {
    techs.push({
      name: 'Shopify',
      category: 'CMS',
      confidence: 98,
      evidence: ['Shopify theme variables', 'cdn.shopify.com asset host']
    });
  }

  // Web Servers & Cloudflare
  const server = headers['server'] || '';
  if (server.toLowerCase().includes('cloudflare') || headers['cf-ray']) {
    techs.push({
      name: 'Cloudflare',
      category: 'CDN / Cloud',
      confidence: 100,
      evidence: ['cf-ray header', 'Server: cloudflare response header']
    });
  } else if (server.toLowerCase().includes('nginx')) {
    techs.push({
      name: 'Nginx',
      category: 'Web Server',
      confidence: 95,
      evidence: [`Server header: ${server}`]
    });
  } else if (server.toLowerCase().includes('apache')) {
    techs.push({
      name: 'Apache',
      category: 'Web Server',
      confidence: 95,
      evidence: [`Server header: ${server}`]
    });
  }

  if (headers['x-vercel-id']) {
    techs.push({
      name: 'Vercel',
      category: 'CDN / Cloud',
      confidence: 100,
      evidence: ['x-vercel-id response header']
    });
  }

  if (headers['x-nf-request-id']) {
    techs.push({
      name: 'Netlify',
      category: 'CDN / Cloud',
      confidence: 100,
      evidence: ['x-nf-request-id response header']
    });
  }

  // Backend indicators
  const poweredBy = headers['x-powered-by'] || '';
  if (poweredBy.toLowerCase().includes('express')) {
    techs.push({
      name: 'Express / Node.js',
      category: 'Framework',
      confidence: 95,
      evidence: [`X-Powered-By: ${poweredBy}`]
    });
  } else if (poweredBy.toLowerCase().includes('php') || lowerHtml.includes('.php')) {
    techs.push({
      name: 'PHP',
      category: 'Programming Language',
      confidence: 90,
      evidence: [poweredBy ? `X-Powered-By: ${poweredBy}` : 'PHP script links observed']
    });
  }

  return techs;
}

// ── Public API Discovery Engine ────────────────────────────────────────────
export function discoverEndpointsFromContent(
  html: string,
  scriptsText: string[],
  baseUrl: string
): DiscoveredEndpoint[] {
  const endpointsMap = new Map<string, DiscoveredEndpoint>();
  const allContent = html + '\n' + scriptsText.join('\n');

  // Regex patterns for REST / API endpoints
  const apiPatterns = [
    // Standard /api/v1/users, /v1/auth, /rest/v2/items
    /["'`](\/(?:api|v[0-9]|rest|v[0-9]\.[0-9]|auth|oauth|services|gateway)\/[a-zA-Z0-9_\-\/]+)["'`]/g,
    // fetch('/api/...')
    /fetch\s*\(\s*["'`](\/[a-zA-Z0-9_\-\/\.]+|(?:https?:)?\/\/[a-zA-Z0-9_\-\.\/]+)["'`]/g,
    // axios.get/post/put/delete('/api/...')
    /axios\.(?:get|post|put|delete|patch)\s*\(\s*["'`](\/[a-zA-Z0-9_\-\/\.]+)["'`]/g,
    // GraphQL endpoints
    /["'`](\/(?:graphql|gql|api\/graphql|api\/gql))["'`]/gi,
    // WebSocket
    /["'`](wss?:\/\/[a-zA-Z0-9_\-\.\/]+)["'`]/g
  ];

  for (const pattern of apiPatterns) {
    let match;
    while ((match = pattern.exec(allContent)) !== null) {
      const rawPath = match[1];
      if (!rawPath || rawPath.length < 3 || rawPath.includes(' ') || rawPath.endsWith('.png') || rawPath.endsWith('.jpg') || rawPath.endsWith('.css')) {
        continue;
      }

      const isWs = rawPath.startsWith('ws://') || rawPath.startsWith('wss://');
      const isGql = rawPath.includes('graphql') || rawPath.includes('gql');
      const fullUrl = rawPath.startsWith('http') || isWs ? rawPath : (baseUrl.replace(/\/$/, '') + rawPath);

      // Guess HTTP method from surrounding context
      let method: HttpMethod = 'GET';
      const index = match.index;
      const surrounding = allContent.substring(Math.max(0, index - 80), Math.min(allContent.length, index + 80)).toUpperCase();

      if (surrounding.includes('METHOD: "POST"') || surrounding.includes("METHOD: 'POST'") || surrounding.includes('POST,') || surrounding.includes('AXIOS.POST')) {
        method = 'POST';
      } else if (surrounding.includes('PUT') || surrounding.includes('AXIOS.PUT')) {
        method = 'PUT';
      } else if (surrounding.includes('DELETE') || surrounding.includes('AXIOS.DELETE')) {
        method = 'DELETE';
      } else if (surrounding.includes('PATCH') || surrounding.includes('AXIOS.PATCH')) {
        method = 'PATCH';
      } else if (isGql) {
        method = 'POST';
      }

      const isOtp = /otp|verify|phone|mfa|2fa|sms/i.test(rawPath);

      // Extract parameter hints if present
      const params: string[] = [];
      const paramMatches = rawPath.match(/\{([a-zA-Z0-9_]+)\}/g) || rawPath.match(/:([a-zA-Z0-9_]+)/g);
      if (paramMatches) {
        paramMatches.forEach((p) => params.push(p.replace(/[{}:]/g, '')));
      }

      const key = `${method}:${fullUrl}`;
      if (!endpointsMap.has(key)) {
        endpointsMap.set(key, {
          id: 'ep-' + Math.random().toString(36).substring(2, 9),
          url: fullUrl,
          path: rawPath,
          method,
          sourcePage: baseUrl,
          discoverySource: 'Public JavaScript',
          contentType: isGql ? 'application/json' : 'application/json, text/plain',
          label: 'DISCOVERED',
          parameters: params,
          timestamp: new Date().toISOString(),
          isOtpRelated: isOtp,
          isRest: !isGql && !isWs,
          isGraphql: isGql,
          isWebSocket: isWs
        });
      }
    }
  }

  return Array.from(endpointsMap.values());
}

// ── Dedicated OTP API Detector ─────────────────────────────────────────────
export function detectOtpEndpoints(
  endpoints: DiscoveredEndpoint[],
  allText: string
): OtpEndpointFinding[] {
  const otpList: OtpEndpointFinding[] = [];
  const lowerAll = allText.toLowerCase();

  // Inspect existing discovered endpoints
  for (const ep of endpoints) {
    const p = ep.path.toLowerCase();
    let category: OtpEndpointFinding['category'] | null = null;

    if (p.includes('send-otp') || p.includes('request-otp') || p.includes('generate-otp')) {
      category = 'send-otp';
    } else if (p.includes('verify-otp') || p.includes('validate-otp') || p.includes('confirm-otp')) {
      category = 'verify-otp';
    } else if (p.includes('phone') && (p.includes('verify') || p.includes('auth'))) {
      category = 'phone-verification';
    } else if (p.includes('email') && (p.includes('verify') || p.includes('code'))) {
      category = 'email-verification';
    } else if (p.includes('2fa') || p.includes('two-factor') || p.includes('mfa')) {
      category = 'two-factor';
    } else if (ep.isOtpRelated) {
      category = 'auth';
    }

    if (category) {
      // Look for provider hints
      let provider = 'Custom Server Backend';
      if (lowerAll.includes('firebase') && (lowerAll.includes('recaptcha') || lowerAll.includes('phoneauth'))) {
        provider = 'Firebase Phone Authentication';
      } else if (lowerAll.includes('twilio')) {
        provider = 'Twilio Verify API';
      } else if (lowerAll.includes('messagebird')) {
        provider = 'MessageBird SMS';
      } else if (lowerAll.includes('aws-sdk') && lowerAll.includes('sns')) {
        provider = 'AWS SNS SMS';
      } else if (lowerAll.includes('msg91')) {
        provider = 'MSG91 OTP Service';
      }

      const hasCaptcha = lowerAll.includes('grecaptcha') || lowerAll.includes('hcaptcha') || lowerAll.includes('turnstile');
      const hasRateLimit = lowerAll.includes('ratelimit') || lowerAll.includes('retry-after') || lowerAll.includes('too many requests');

      otpList.push({
        id: 'otp-' + Math.random().toString(36).substring(2, 9),
        endpoint: ep.url,
        method: ep.method,
        detectionSource: 'Public JavaScript Route Patterns',
        category,
        providerIndicator: provider,
        contentType: 'application/json',
        securityObservations: [
          'Endpoint discovered via public client-side JavaScript route definition.',
          hasCaptcha ? 'Bot Mitigation: reCAPTCHA/Turnstile script detected in source.' : 'No visible CAPTCHA token validation in client bundle.',
          hasRateLimit ? 'Client code handles 429 Rate Limit responses.' : 'Ensure server-side IP & phone number throttling is active (Max 3-5 requests/hour).'
        ],
        rateLimitIndicator: hasRateLimit,
        hasCaptchaHint: hasCaptcha
      });
    }
  }

  return otpList;
}

// ── Master Scanner Function ────────────────────────────────────────────────
export async function performFullWebsiteScan(inputUrl: string): Promise<WebsiteScanResult> {
  const startTime = Date.now();
  const { url: targetUrl, resolvedIp } = await validateAndResolveUrl(inputUrl);

  // 1. Fetch main document
  const mainRes = await fetchUrl(targetUrl);
  const isHttps = targetUrl.protocol === 'https:';

  // 2. Fetch SSL details if HTTPS
  const ssl = isHttps
    ? await inspectSslCertificate(targetUrl.hostname, Number(targetUrl.port) || 443)
    : {
        valid: false,
        issuer: 'None (Plaintext HTTP)',
        subject: targetUrl.hostname,
        validFrom: 'N/A',
        validTo: 'N/A',
        daysRemaining: 0
      };

  // 3. Parse HTML basics
  const html = mainRes.body;
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const pageTitle = titleMatch ? titleMatch[1].trim() : targetUrl.hostname;

  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i)
    || html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i);
  const metaDescription = descMatch ? descMatch[1].trim() : 'No meta description tag provided.';

  // Meta tags collection
  const metaTags: Record<string, string> = {};
  const metaRegex = /<meta\s+(?:name|property)=["']([^"']+)["']\s+content=["']([^"']*)["']/gi;
  let mMatch;
  while ((mMatch = metaRegex.exec(html)) !== null) {
    metaTags[mMatch[1]] = mMatch[2];
  }

  // 4. Extract resources (Scripts, Stylesheets, Links)
  const resources: ResourceItem[] = [];
  const scriptUrls: string[] = [];
  const internalLinks: LinkItem[] = [];
  const externalLinks: LinkItem[] = [];

  // Scripts
  const scriptRegex = /<script\s+[^>]*src=["']([^"']+)["'][^>]*>/gi;
  let sMatch;
  while ((sMatch = scriptRegex.exec(html)) !== null) {
    const src = sMatch[1];
    const fullScriptUrl = src.startsWith('http') ? src : new URL(src, targetUrl.origin).href;
    scriptUrls.push(fullScriptUrl);
    resources.push({
      url: fullScriptUrl,
      type: 'script'
    });
  }

  // Stylesheets
  const styleRegex = /<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
  let cssMatch;
  while ((cssMatch = styleRegex.exec(html)) !== null) {
    const href = cssMatch[1];
    const fullCss = href.startsWith('http') ? href : new URL(href, targetUrl.origin).href;
    resources.push({
      url: fullCss,
      type: 'stylesheet'
    });
  }

  // Links
  const linkRegex = /<a\s+[^>]*href=["']([^"'#][^"']*)["'][^>]*>(.*?)<\/a>/gi;
  let lMatch;
  const seenLinks = new Set<string>();
  while ((lMatch = linkRegex.exec(html)) !== null) {
    const rawHref = lMatch[1].trim();
    const linkText = lMatch[2].replace(/<[^>]+>/g, '').trim() || 'Link';

    if (rawHref.startsWith('javascript:') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
      continue;
    }

    try {
      const fullLink = new URL(rawHref, targetUrl.origin);
      if (!seenLinks.has(fullLink.href)) {
        seenLinks.add(fullLink.href);
        const isInternal = fullLink.origin === targetUrl.origin;
        const item: LinkItem = {
          url: fullLink.href,
          text: linkText.substring(0, 50),
          type: isInternal ? 'internal' : 'external',
          protocol: fullLink.protocol === 'https:' ? 'https:' : 'http:'
        };
        if (isInternal) {
          if (internalLinks.length < 150) internalLinks.push(item);
        } else {
          if (externalLinks.length < 150) externalLinks.push(item);
        }
      }
    } catch {
      // Ignore invalid URL formatting
    }
  }

  // 5. Fetch sample public scripts to discover APIs (top 3 scripts)
  const scriptsContent: string[] = [];
  const scriptsToFetch = scriptUrls
    .filter((u) => u.startsWith(targetUrl.origin) || u.includes('/static/') || u.includes('/_next/') || u.includes('/assets/'))
    .slice(0, 3);

  for (const sUrl of scriptsToFetch) {
    try {
      const sRes = await fetchUrl(new URL(sUrl), 4000);
      if (sRes.statusCode === 200) {
        scriptsContent.push(sRes.body);
      }
    } catch {
      // Script fetch timeout or failure ignored safely
    }
  }

  // 6. Security Headers Analysis
  const securityHeaders = analyzeSecurityHeaders(mainRes.headers, isHttps);

  // 7. Technology Detection
  const technologies = detectTechnologies(html, mainRes.headers, scriptUrls);

  // 8. API Endpoints Discovery
  const endpoints = discoverEndpointsFromContent(html, scriptsContent, targetUrl.origin);

  // 9. OTP API Endpoints Detection
  const otpEndpoints = detectOtpEndpoints(endpoints, html + ' ' + scriptsContent.join(' '));

  // 10. Fetch robots.txt & sitemap.xml
  let robotsTxt = { exists: false, content: '', rulesCount: 0, sitemaps: [] as string[], disallowedPaths: [] as string[] };
  try {
    const robotsRes = await fetchUrl(new URL('/robots.txt', targetUrl.origin), 3000);
    if (robotsRes.statusCode === 200 && robotsRes.body.includes('User-agent')) {
      const lines = robotsRes.body.split('\n');
      const disallowed = lines.filter((l) => l.toLowerCase().startsWith('disallow:')).map((l) => l.split(':')[1]?.trim() || '');
      const sitemaps = lines.filter((l) => l.toLowerCase().startsWith('sitemap:')).map((l) => l.substring(8).trim());
      robotsTxt = {
        exists: true,
        content: robotsRes.body.substring(0, 3000),
        rulesCount: lines.length,
        sitemaps,
        disallowedPaths: disallowed.slice(0, 50)
      };
    }
  } catch {
    // robots.txt missing or failed
  }

  let sitemapXml = { exists: false, urlsCount: 0, sampleUrls: [] as string[] };
  try {
    const sitemapRes = await fetchUrl(new URL('/sitemap.xml', targetUrl.origin), 3000);
    if (sitemapRes.statusCode === 200 && sitemapRes.body.includes('<urlset') || sitemapRes.body.includes('<sitemapindex')) {
      const locMatches = sitemapRes.body.match(/<loc>([^<]+)<\/loc>/g) || [];
      const sample = locMatches.map((m) => m.replace(/<\/?loc>/g, '')).slice(0, 30);
      sitemapXml = {
        exists: true,
        urlsCount: locMatches.length,
        sampleUrls: sample
      };
    }
  } catch {
    // sitemap missing or failed
  }

  // 11. Security Vulnerability Findings & Scoring
  const vulnerabilities: SecurityVulnerabilityFinding[] = [];
  let score = 100;

  if (!isHttps) {
    score -= 30;
    vulnerabilities.push({
      id: 'vuln-no-https',
      title: 'Insecure Plaintext HTTP Transport',
      severity: 'Critical',
      category: 'SSL/TLS',
      description: 'The target website does not enforce HTTPS encryption.',
      evidence: `Scheme is ${targetUrl.protocol}`,
      recommendation: 'Configure an SSL/TLS certificate and redirect all HTTP traffic to HTTPS.'
    });
  } else if (!ssl.valid) {
    score -= 20;
    vulnerabilities.push({
      id: 'vuln-invalid-ssl',
      title: 'Untrusted or Expired SSL/TLS Certificate',
      severity: 'High',
      category: 'SSL/TLS',
      description: 'The peer certificate is self-signed, invalid, or expired.',
      evidence: `Issuer: ${ssl.issuer}`,
      recommendation: 'Renew or replace SSL certificate with a trusted public CA (e.g. Let\'s Encrypt).'
    });
  }

  for (const h of securityHeaders) {
    if (h.status === 'Fail') {
      const deduction = h.importance === 'Critical' ? 12 : h.importance === 'High' ? 8 : 4;
      score -= deduction;
      vulnerabilities.push({
        id: `vuln-${h.header.toLowerCase()}`,
        title: `Missing Security Header: ${h.header}`,
        severity: h.importance === 'Critical' ? 'High' : h.importance === 'High' ? 'Medium' : 'Low',
        category: 'Security Headers',
        description: h.description,
        evidence: `Header "${h.header}" was not observed in HTTP response.`,
        recommendation: h.recommendation
      });
    }
  }

  score = Math.max(10, Math.min(100, score));
  const grade: WebsiteScanResult['grade'] =
    score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : score >= 50 ? 'D' : 'F';

  return {
    id: 'scan-' + Date.now(),
    targetUrl: targetUrl.href,
    domain: targetUrl.hostname,
    ipAddress: resolvedIp,
    scanTimestamp: new Date().toISOString(),
    durationMs: Date.now() - startTime,
    status: 'completed',
    statusCode: mainRes.statusCode,
    statusText: mainRes.statusText,
    pageTitle,
    metaDescription,
    metaTags,
    serverHeader: mainRes.headers['server'] || 'Undisclosed Server',
    contentType: mainRes.headers['content-type'] || 'text/html',
    contentLength: mainRes.body.length,
    isHttps,
    ssl,
    headers: mainRes.headers,
    securityHeaders,
    technologies,
    endpoints,
    otpEndpoints,
    vulnerabilities,
    internalLinks,
    externalLinks,
    resources,
    robotsTxt,
    sitemapXml,
    securityScore: score,
    grade
  };
}
