export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';

export type DiscoveryLabel = 'DISCOVERED' | 'OBSERVED' | 'VERIFIED' | 'INFERRED';

export interface DiscoveredEndpoint {
  id: string;
  url: string;
  path: string;
  method: HttpMethod;
  sourcePage: string;
  discoverySource: 'Public JavaScript' | 'HTML Source' | 'API Documentation' | 'Robots/Sitemap' | 'Authorized Network' | 'Pattern Inference';
  contentType: string;
  status?: number;
  label: DiscoveryLabel;
  parameters: string[];
  requestStructure?: Record<string, any>;
  responseStructure?: Record<string, any>;
  timestamp: string;
  isOtpRelated?: boolean;
  isRest?: boolean;
  isGraphql?: boolean;
  isWebSocket?: boolean;
}

export interface TechnologyFinding {
  name: string;
  category: 'Framework' | 'CMS' | 'UI Library' | 'Programming Language' | 'Web Server' | 'Analytics' | 'CDN / Cloud' | 'Database / Backend';
  version?: string;
  confidence: number; // 0 - 100
  evidence: string[];
  icon?: string;
}

export interface SecurityHeaderItem {
  header: string;
  value?: string;
  status: 'Pass' | 'Fail' | 'Warning';
  importance: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  recommendation: string;
}

export interface SslCertificateInfo {
  valid: boolean;
  issuer: string;
  subject: string;
  validFrom: string;
  validTo: string;
  daysRemaining: number;
  protocol?: string;
  cipher?: string;
  serialNumber?: string;
  fingerprint?: string;
}

export interface OtpEndpointFinding {
  id: string;
  endpoint: string;
  method: HttpMethod;
  detectionSource: string;
  category: 'send-otp' | 'verify-otp' | 'request-otp' | 'phone-verification' | 'email-verification' | 'two-factor' | 'auth';
  providerIndicator?: string; // e.g. Twilio, Firebase, Nexmo, Custom
  contentType: string;
  observedStatus?: number;
  securityObservations: string[];
  rateLimitIndicator: boolean;
  hasCaptchaHint: boolean;
}

export interface LinkItem {
  url: string;
  text: string;
  type: 'internal' | 'external';
  protocol: 'https:' | 'http:' | 'other';
  statusCode?: number;
}

export interface ResourceItem {
  url: string;
  type: 'script' | 'stylesheet' | 'image' | 'font' | 'media' | 'other';
  size?: number;
  statusCode?: number;
}

export interface SecurityVulnerabilityFinding {
  id: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
  category: 'Security Headers' | 'SSL/TLS' | 'CORS Policy' | 'Information Disclosure' | 'Authentication' | 'Cookie Security' | 'OWASP Standard';
  description: string;
  evidence: string;
  recommendation: string;
}

export interface WebsiteScanResult {
  id: string;
  targetUrl: string;
  domain: string;
  ipAddress?: string;
  scanTimestamp: string;
  durationMs: number;
  status: 'completed' | 'failed' | 'in_progress';
  statusCode: number;
  statusText: string;
  pageTitle: string;
  metaDescription: string;
  metaTags: Record<string, string>;
  serverHeader: string;
  contentType: string;
  contentLength: number;
  isHttps: boolean;
  ssl: SslCertificateInfo;
  headers: Record<string, string>;
  securityHeaders: SecurityHeaderItem[];
  technologies: TechnologyFinding[];
  endpoints: DiscoveredEndpoint[];
  otpEndpoints: OtpEndpointFinding[];
  vulnerabilities: SecurityVulnerabilityFinding[];
  internalLinks: LinkItem[];
  externalLinks: LinkItem[];
  resources: ResourceItem[];
  robotsTxt: {
    exists: boolean;
    content?: string;
    rulesCount: number;
    sitemaps: string[];
    disallowedPaths: string[];
  };
  sitemapXml: {
    exists: boolean;
    urlsCount: number;
    sampleUrls: string[];
  };
  securityScore: number; // 0 - 100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface ClientProject {
  id: string;
  clientName: string;
  domain: string;
  authorizedBy: string;
  authorizedEmail: string;
  scope: string[];
  allowedCategories: string[];
  status: 'Active' | 'Pending' | 'Expired' | 'Revoked';
  startDate: string;
  expirationDate: string;
  notes?: string;
}

export interface ScanSession {
  id: string;
  targetUrl: string;
  domain: string;
  timestamp: string;
  status: 'completed' | 'failed' | 'running';
  securityScore: number;
  endpointsCount: number;
  technologiesCount: number;
  vulnerabilitiesCount: number;
  clientName?: string;
}
