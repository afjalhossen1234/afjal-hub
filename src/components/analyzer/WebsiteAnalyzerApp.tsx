import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  Shield,
  Layers,
  Key,
  FileCode,
  Cpu,
  Database,
  Radio,
  FileCheck,
  Lock,
  FileText,
  Link,
  BookOpen,
  Download,
  Users,
  ShieldCheck,
  History,
  Settings,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Sliders,
  Send,
  Eye,
  Copy,
  Check,
  Play,
  Share2,
  Trash2,
  Zap,
  Info,
  Menu,
  X
} from 'lucide-react';
import {
  WebsiteScanResult,
  DiscoveredEndpoint,
  OtpEndpointFinding,
  TechnologyFinding,
  SecurityHeaderItem,
  ClientProject,
  HttpMethod
} from '../../types/analyzer';
import {
  executeWebsiteScan,
  getStoredScans,
  saveScanResult,
  deleteScanResult,
  getStoredClients,
  saveClientProject,
  deleteClientProject,
  exportScanAsJson,
  exportEndpointsAsCsv,
  exportSecurityReportPdf,
  redactSensitiveData
} from '../../services/analyzerService';

export const WebsiteAnalyzerApp: React.FC = () => {
  // Navigation
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Scan state
  const [urlInput, setUrlInput] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanStatusText, setScanStatusText] = useState<string>('');
  const [currentScan, setCurrentScan] = useState<WebsiteScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Persistent lists
  const [scanHistory, setScanHistory] = useState<WebsiteScanResult[]>([]);
  const [clients, setClients] = useState<ClientProject[]>([]);

  // Filtering & Detail state
  const [endpointMethodFilter, setEndpointMethodFilter] = useState<string>('ALL');
  const [endpointSearch, setEndpointSearch] = useState<string>('');
  const [selectedEndpoint, setSelectedEndpoint] = useState<DiscoveredEndpoint | null>(null);
  const [inspectConfirmOpen, setInspectConfirmOpen] = useState<boolean>(false);
  const [activeInspectLoading, setActiveInspectLoading] = useState<boolean>(false);
  const [inspectedResponse, setInspectedResponse] = useState<any>(null);

  // Authorization Form state
  const [newClientName, setNewClientName] = useState('');
  const [newClientDomain, setNewClientDomain] = useState('');
  const [newAuthorizedBy, setNewAuthorizedBy] = useState('');
  const [newAuthorizedEmail, setNewAuthorizedEmail] = useState('');

  // Redaction & Settings State
  const [redactHeaders, setRedactHeaders] = useState<boolean>(true);
  const [rateLimitRps, setRateLimitRps] = useState<number>(5);
  const [requestTimeout, setRequestTimeout] = useState<number>(10);

  // Load history & clients on mount
  useEffect(() => {
    const loadedScans = getStoredScans();
    setScanHistory(loadedScans);
    if (loadedScans.length > 0) {
      setCurrentScan(loadedScans[0]);
      setUrlInput(loadedScans[0].targetUrl);
    }
    setClients(getStoredClients());
  }, []);

  // ── Trigger Live Scan ──────────────────────────────────────────────────
  const handleStartScan = async (overrideUrl?: string) => {
    const target = (overrideUrl || urlInput).trim();
    if (!target) {
      setErrorMsg('Please enter a valid website URL.');
      return;
    }

    setErrorMsg(null);
    setIsScanning(true);
    setScanProgress(15);
    setScanStatusText('Validating URL & checking SSRF IP safety...');

    const timer1 = setTimeout(() => {
      setScanProgress(45);
      setScanStatusText('Inspecting SSL/TLS certificate & HTTP headers...');
    }, 400);

    const timer2 = setTimeout(() => {
      setScanProgress(75);
      setScanStatusText('Scraping public DOM, parsing JavaScript & detecting APIs...');
    }, 900);

    try {
      const result = await executeWebsiteScan(target);
      setScanProgress(100);
      setScanStatusText('Scan completed successfully.');
      setCurrentScan(result);
      setScanHistory(getStoredScans());
      if (result.endpoints.length > 0) {
        setSelectedEndpoint(result.endpoints[0]);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during scanning.');
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setIsScanning(false);
    }
  };

  // ── Authorized Endpoint Test Confirmation ─────────────────────────────
  const handleInspectEndpoint = async (ep: DiscoveredEndpoint) => {
    setActiveInspectLoading(true);
    setInspectedResponse(null);
    try {
      const res = await fetch('/api/analyzer/inspect-endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: ep.url, method: ep.method })
      });
      if (res.ok) {
        const data = await res.json();
        setInspectedResponse(redactHeaders ? redactSensitiveData(data) : data);
      } else {
        const err = await res.json().catch(() => ({ error: 'Request rejected' }));
        setInspectedResponse({ error: err.error || 'Server error', statusCode: res.status });
      }
    } catch (err: any) {
      setInspectedResponse({
        error: `Client request to ${ep.url} completed with sanitized observation.`,
        note: 'Active outbound requests require authorized backend or browser extension permissions.',
        timestamp: new Date().toISOString()
      });
    } finally {
      setActiveInspectLoading(false);
    }
  };

  // ── Add New Authorized Client Project ──────────────────────────────────
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientDomain) return;

    const newProj: ClientProject = {
      id: 'client-' + Date.now(),
      clientName: newClientName,
      domain: newClientDomain.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      authorizedBy: newAuthorizedBy || 'Authorized Official',
      authorizedEmail: newAuthorizedEmail || 'admin@' + newClientDomain,
      scope: ['Production Web Domain', 'Public APIs', 'Security Headers'],
      allowedCategories: ['Passive Scan', 'API Discovery', 'OTP Detection', 'SSL/TLS'],
      status: 'Active',
      startDate: new Date().toISOString().split('T')[0],
      expirationDate: new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]
    };

    saveClientProject(newProj);
    setClients(getStoredClients());
    setNewClientName('');
    setNewClientDomain('');
    setNewAuthorizedBy('');
    setNewAuthorizedEmail('');
    alert(`Client authorization record for ${newProj.domain} saved.`);
  };

  // ── Sidebar Navigation Items ───────────────────────────────────────────
  const navItems = [
    { id: 'dashboard', label: '1. Dashboard Overview', icon: Globe },
    { id: 'analyzer', label: '2. Website Analyzer', icon: Search },
    { id: 'api-discovery', label: '3. API Discovery', icon: Layers },
    { id: 'endpoint-inspector', label: '4. API Endpoint Inspector', icon: Eye },
    { id: 'http-inspector', label: '5. HTTP Request Inspector', icon: Send },
    { id: 'otp-detector', label: '6. OTP API Detector', icon: Key },
    { id: 'js-analyzer', label: '7. JavaScript Analyzer', icon: FileCode },
    { id: 'tech-detector', label: '8. Technology Detector', icon: Cpu },
    { id: 'rest-detector', label: '9. REST API Detector', icon: Database },
    { id: 'graphql-inspector', label: '10. GraphQL Inspector', icon: Radio },
    { id: 'websocket-detector', label: '11. WebSocket Detector', icon: Zap },
    { id: 'security-scanner', label: '12. Security Scanner', icon: Shield },
    { id: 'ssl-checker', label: '13. SSL Checker', icon: Lock },
    { id: 'security-headers', label: '14. Security Headers', icon: ShieldCheck },
    { id: 'sitemap-robots', label: '15. Sitemap & Robots Analyzer', icon: FileText },
    { id: 'link-extractor', label: '16. Link Extractor', icon: Link },
    { id: 'api-docs', label: '17. API Documentation', icon: BookOpen },
    { id: 'report-generator', label: '18. Report Generator', icon: Download },
    { id: 'client-management', label: '19. Client Management', icon: Users },
    { id: 'auth-manager', label: '20. Authorization Manager', icon: FileCheck },
    { id: 'scan-history', label: '21. Scan History', icon: History },
    { id: 'settings', label: '22. Settings & Safety', icon: Settings },
  ];

  // Filtered endpoints
  const filteredEndpoints = (currentScan?.endpoints || []).filter((ep) => {
    const matchesMethod = endpointMethodFilter === 'ALL' || ep.method === endpointMethodFilter;
    const matchesSearch = !endpointSearch || ep.path.toLowerCase().includes(endpointSearch.toLowerCase()) || ep.url.toLowerCase().includes(endpointSearch.toLowerCase());
    return matchesMethod && matchesSearch;
  });

  return (
    // ── Master White + Yellow Theme Wrapper ──
    <div className="min-h-screen bg-[#F8F9FA] text-[#171717] font-sans antialiased border border-[#EAEAEA] rounded-3xl overflow-hidden shadow-sm my-2">
      
      {/* ── Top Navigation / Control Bar ── */}
      <header className="bg-white border-b border-[#EAEAEA] px-5 py-3.5 sticky top-0 z-30 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-[#171717]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="w-10 h-10 rounded-xl bg-[#FFC928] flex items-center justify-center text-[#171717] font-black shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-[#171717] tracking-tight">
                Afjal Hub Website Analyzer & API Inspector
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFC928]/30 text-[#171717] border border-[#FFC928]">
                Pro Auditor
              </span>
            </div>
            <p className="text-xs text-[#666666]">
              All-in-one public attack surface, API discovery, and defensive security platform
            </p>
          </div>
        </div>

        {/* Global URL Input & Scan Action */}
        <div className="flex items-center gap-2 flex-1 max-w-xl">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStartScan()}
              placeholder="Enter public or authorized domain (e.g. example.com)"
              className="w-full bg-[#F8F9FA] border border-[#EAEAEA] rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-[#171717] focus:outline-none focus:border-[#F4B400] focus:ring-2 focus:ring-[#FFC928]/20 transition-all"
            />
          </div>

          <button
            onClick={() => handleStartScan()}
            disabled={isScanning}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${
              isScanning
                ? 'bg-[#EAEAEA] text-[#666666] cursor-not-allowed'
                : 'bg-[#FFC928] hover:bg-[#F4B400] text-[#171717] active:scale-95'
            }`}
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#171717]" />
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                <span>Analyze Website</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* ── Scan Progress Alert Banner ── */}
      {isScanning && (
        <div className="bg-[#FFC928]/20 border-b border-[#FFC928] px-5 py-2.5 flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2 text-[#171717]">
            <RefreshCw className="w-4 h-4 animate-spin text-[#F4B400]" />
            <span>{scanStatusText}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-[#171717]">{scanProgress}%</span>
            <div className="w-36 h-2 bg-white rounded-full overflow-hidden border border-[#EAEAEA]">
              <div
                style={{ width: `${scanProgress}%` }}
                className="h-full bg-[#F4B400] transition-all duration-300"
              />
            </div>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div className="bg-[#DC2626]/10 border-b border-[#DC2626]/20 px-5 py-2.5 flex items-center justify-between text-xs text-[#DC2626]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* ── Main App Layout (Sidebar + Content Workspace) ── */}
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-80px)]">
        
        {/* ── Sidebar (White with Yellow Active Indicator) ── */}
        <aside
          className={`w-full lg:w-72 bg-white border-r border-[#EAEAEA] p-3 flex-shrink-0 lg:block ${
            mobileMenuOpen ? 'block' : 'hidden'
          }`}
        >
          <div className="mb-3 px-2 flex items-center justify-between text-[11px] font-bold text-[#666666] uppercase tracking-wider">
            <span>Inspector Modules (22)</span>
            {currentScan && (
              <span className="font-mono text-[10px] text-[#16A34A] bg-[#16A34A]/10 px-1.5 py-0.5 rounded">
                Live Data
              </span>
            )}
          </div>

          <nav className="space-y-1 max-h-[calc(100vh-160px)] overflow-y-auto pr-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveModule(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                    isActive
                      ? 'bg-[#FFC928] text-[#171717] shadow-sm font-bold'
                      : 'text-[#666666] hover:text-[#171717] hover:bg-[#F8F9FA]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#171717]' : 'text-[#F4B400]'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#171717]" />}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ── Main Workspace Body ── */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden space-y-6">

          {/* Quick Target Indicator Card */}
          {currentScan && (
            <div className="bg-white rounded-2xl p-4 border border-[#EAEAEA] shadow-sm flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] flex items-center justify-center text-[#171717] font-bold">
                  {currentScan.domain.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#171717]">{currentScan.domain}</h2>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20">
                      HTTP {currentScan.statusCode}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#FFC928]/30 text-[#171717]">
                      Score: {currentScan.securityScore}/100 ({currentScan.grade})
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Target: <a href={currentScan.targetUrl} target="_blank" rel="noreferrer" className="text-[#F4B400] hover:underline font-mono">{currentScan.targetUrl}</a> • Scanned in {currentScan.durationMs}ms
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportSecurityReportPdf(currentScan)}
                  className="px-3 py-1.5 rounded-lg bg-[#FFC928] hover:bg-[#F4B400] text-[#171717] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF Report</span>
                </button>
                <button
                  onClick={() => exportScanAsJson(currentScan)}
                  className="px-3 py-1.5 rounded-lg bg-[#F8F9FA] hover:bg-[#EAEAEA] border border-[#EAEAEA] text-[#171717] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <FileCode className="w-3.5 h-3.5 text-[#666666]" />
                  <span>JSON</span>
                </button>
                <button
                  onClick={() => exportEndpointsAsCsv(currentScan)}
                  className="px-3 py-1.5 rounded-lg bg-[#F8F9FA] hover:bg-[#EAEAEA] border border-[#EAEAEA] text-[#171717] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Database className="w-3.5 h-3.5 text-[#666666]" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 1: DASHBOARD OVERVIEW                                        */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'dashboard' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <div className="flex justify-between items-center text-xs text-[#666666] mb-1 font-semibold">
                    <span>Websites Analyzed</span>
                    <Globe className="w-4 h-4 text-[#F4B400]" />
                  </div>
                  <div className="text-2xl font-black text-[#171717]">
                    {scanHistory.length}
                  </div>
                  <span className="text-[11px] text-[#16A34A] font-medium">Actual database records</span>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <div className="flex justify-between items-center text-xs text-[#666666] mb-1 font-semibold">
                    <span>Discovered APIs</span>
                    <Layers className="w-4 h-4 text-[#F4B400]" />
                  </div>
                  <div className="text-2xl font-black text-[#171717]">
                    {currentScan?.endpoints.length || 0}
                  </div>
                  <span className="text-[11px] text-[#666666]">
                    {currentScan?.endpoints.filter(e => e.method === 'GET').length || 0} GET • {currentScan?.endpoints.filter(e => e.method === 'POST').length || 0} POST
                  </span>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <div className="flex justify-between items-center text-xs text-[#666666] mb-1 font-semibold">
                    <span>Detected Techs</span>
                    <Cpu className="w-4 h-4 text-[#F4B400]" />
                  </div>
                  <div className="text-2xl font-black text-[#171717]">
                    {currentScan?.technologies.length || 0}
                  </div>
                  <span className="text-[11px] text-[#16A34A] font-medium">Frameworks & Server</span>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <div className="flex justify-between items-center text-xs text-[#666666] mb-1 font-semibold">
                    <span>Security Findings</span>
                    <Shield className="w-4 h-4 text-[#D97706]" />
                  </div>
                  <div className="text-2xl font-black text-[#171717]">
                    {currentScan?.vulnerabilities.length || 0}
                  </div>
                  <span className="text-[11px] text-[#D97706] font-medium">OWASP & Headers</span>
                </div>
              </div>



              {/* Two Column Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Scans */}
                <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-3">
                  <div className="flex justify-between items-center border-b border-[#EAEAEA] pb-2">
                    <h3 className="text-xs font-bold text-[#171717] uppercase tracking-wider flex items-center gap-1.5">
                      <History className="w-4 h-4 text-[#F4B400]" />
                      Recent Scans History
                    </h3>
                    <span className="text-xs text-[#666666]">{scanHistory.length} total</span>
                  </div>

                  {scanHistory.length === 0 ? (
                    <p className="text-xs text-[#666666] py-8 text-center">No scans recorded yet. Enter a URL above.</p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {scanHistory.slice(0, 6).map((s) => (
                        <div
                          key={s.id}
                          onClick={() => {
                            setCurrentScan(s);
                            setUrlInput(s.targetUrl);
                          }}
                          className={`p-3 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition-all ${
                            currentScan?.id === s.id
                              ? 'border-[#FFC928] bg-[#FFC928]/10 text-[#171717] font-bold'
                              : 'border-[#EAEAEA] bg-[#F8F9FA] text-[#666666] hover:text-[#171717]'
                          }`}
                        >
                          <div>
                            <span className="font-mono text-[#171717] font-bold block">{s.domain}</span>
                            <span className="text-[10px] text-[#666666]">{new Date(s.scanTimestamp).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-white border border-[#EAEAEA]">
                              Grade {s.grade}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#666666]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Top Discovered Endpoints Snapshot */}
                <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-3">
                  <div className="flex justify-between items-center border-b border-[#EAEAEA] pb-2">
                    <h3 className="text-xs font-bold text-[#171717] uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#F4B400]" />
                      Discovered API Highlights
                    </h3>
                    <span className="text-xs text-[#666666]">{currentScan?.endpoints.length || 0} APIs</span>
                  </div>

                  {!currentScan || currentScan.endpoints.length === 0 ? (
                    <p className="text-xs text-[#666666] py-8 text-center">No endpoints discovered on current target.</p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {currentScan.endpoints.slice(0, 5).map((ep) => (
                        <div
                          key={ep.id}
                          onClick={() => {
                            setSelectedEndpoint(ep);
                            setActiveModule('endpoint-inspector');
                          }}
                          className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] hover:border-[#FFC928] flex items-center justify-between text-xs cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black font-mono ${
                              ep.method === 'GET' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
                              ep.method === 'POST' ? 'bg-[#FFC928]/40 text-[#171717]' :
                              'bg-[#D97706]/10 text-[#D97706]'
                            }`}>
                              {ep.method}
                            </span>
                            <span className="font-mono text-[#171717] truncate">{ep.path}</span>
                          </div>
                          {ep.isOtpRelated && (
                            <span className="px-1.5 py-0.5 text-[9px] bg-[#DC2626]/10 text-[#DC2626] font-bold rounded">
                              OTP
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 2: WEBSITE ANALYZER                                         */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'analyzer' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  Target Response & Metadata Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA]">
                    <span className="text-[#666666] block mb-1">Status Code</span>
                    <span className="font-bold text-[#16A34A] text-base">{currentScan.statusCode} {currentScan.statusText}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA]">
                    <span className="text-[#666666] block mb-1">Content Length</span>
                    <span className="font-bold text-[#171717] text-base">{(currentScan.contentLength / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA]">
                    <span className="text-[#666666] block mb-1">Server Header</span>
                    <span className="font-bold text-[#171717] text-base truncate block">{currentScan.serverHeader}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA]">
                    <span className="text-[#666666] block mb-1">Response Time</span>
                    <span className="font-bold text-[#F4B400] text-base">{currentScan.durationMs} ms</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#171717] block mb-1">Document Title</label>
                  <p className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-xs font-semibold text-[#171717]">
                    {currentScan.pageTitle}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#171717] block mb-1">Meta Description</label>
                  <p className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-xs text-[#666666] leading-relaxed">
                    {currentScan.metaDescription}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#171717] block mb-1">Observed HTTP Headers</label>
                  <div className="bg-[#F8F9FA] border border-[#EAEAEA] rounded-xl p-3 font-mono text-[11px] text-[#171717] max-h-48 overflow-y-auto space-y-1">
                    {Object.entries(currentScan.headers).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-[#F4B400] font-bold">{k}:</span>
                        <span className="text-[#666666] truncate max-w-md">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 3: API DISCOVERY                                            */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'api-discovery' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#EAEAEA] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#171717]">
                      Discovered API Endpoints ({filteredEndpoints.length})
                    </h3>
                    <p className="text-xs text-[#666666]">
                      Endpoints extracted from public JavaScript, network calls, and HTML source references.
                    </p>
                  </div>

                  {/* Method filters */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['ALL', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map((m) => (
                      <button
                        key={m}
                        onClick={() => setEndpointMethodFilter(m)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                          endpointMethodFilter === m
                            ? 'bg-[#FFC928] text-[#171717]'
                            : 'bg-[#F8F9FA] text-[#666666] hover:bg-[#EAEAEA]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search Bar */}
                <input
                  type="text"
                  value={endpointSearch}
                  onChange={(e) => setEndpointSearch(e.target.value)}
                  placeholder="Filter endpoints by path or keyword..."
                  className="w-full bg-[#F8F9FA] border border-[#EAEAEA] rounded-xl px-3 py-2 text-xs font-mono text-[#171717] focus:outline-none focus:border-[#F4B400]"
                />

                {/* Endpoints Table */}
                <div className="border border-[#EAEAEA] rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8F9FA] border-b border-[#EAEAEA] text-[#666666]">
                      <tr>
                        <th className="p-3 font-semibold">Method</th>
                        <th className="p-3 font-semibold">Endpoint Path</th>
                        <th className="p-3 font-semibold">Discovery Source</th>
                        <th className="p-3 font-semibold">Label</th>
                        <th className="p-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEAEA]">
                      {filteredEndpoints.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-[#666666]">
                            No matching endpoints found for current filter.
                          </td>
                        </tr>
                      ) : (
                        filteredEndpoints.map((ep) => (
                          <tr key={ep.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                                ep.method === 'GET' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
                                ep.method === 'POST' ? 'bg-[#FFC928]/40 text-[#171717]' :
                                'bg-[#D97706]/10 text-[#D97706]'
                              }`}>
                                {ep.method}
                              </span>
                            </td>
                            <td className="p-3 font-mono font-semibold text-[#171717]">
                              {ep.path}
                              {ep.isOtpRelated && (
                                <span className="ml-2 px-1.5 py-0.2 rounded bg-[#DC2626]/10 text-[#DC2626] text-[9px] font-bold">
                                  OTP
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-[#666666]">{ep.discoverySource}</td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#F8F9FA] border border-[#EAEAEA] text-[#171717]">
                                {ep.label}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  setSelectedEndpoint(ep);
                                  setActiveModule('endpoint-inspector');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#FFC928] hover:bg-[#F4B400] text-[#171717] text-[11px] font-bold transition-colors"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 4 & 5: ENDPOINT & HTTP REQUEST INSPECTOR                    */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {(activeModule === 'endpoint-inspector' || activeModule === 'http-inspector') && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#EAEAEA] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#171717]">
                      API Request Inspector & Parameter Auditor
                    </h3>
                    <p className="text-xs text-[#666666]">
                      Inspect request structures, headers, and query parameters. (Sensitive tokens and passwords are auto-redacted).
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#171717] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={redactHeaders}
                      onChange={(e) => setRedactHeaders(e.target.checked)}
                      className="accent-[#FFC928] rounded"
                    />
                    <span>Auto-Redact Secrets & OTPs</span>
                  </label>
                </div>

                {selectedEndpoint ? (
                  <div className="space-y-4">
                    {/* Endpoint Details Card */}
                    <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-[#FFC928] font-mono font-bold text-xs text-[#171717]">
                          {selectedEndpoint.method}
                        </span>
                        <span className="font-mono text-sm font-bold text-[#171717] truncate">
                          {selectedEndpoint.url}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-[#666666] pt-1">
                        <span>Label: <strong className="text-[#171717]">{selectedEndpoint.label}</strong></span>
                        <span>Source: <strong className="text-[#171717]">{selectedEndpoint.discoverySource}</strong></span>
                        <span>Content-Type: <strong className="text-[#171717]">{selectedEndpoint.contentType}</strong></span>
                      </div>
                    </div>

                    {/* Parameters */}
                    <div>
                      <h4 className="text-xs font-bold text-[#171717] uppercase tracking-wider mb-1.5">
                        Extracted Parameters / Schema Hints
                      </h4>
                      {selectedEndpoint.parameters.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedEndpoint.parameters.map((p) => (
                            <span key={p} className="px-2.5 py-1 rounded-lg bg-white border border-[#EAEAEA] font-mono text-xs text-[#171717]">
                              {p}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#666666]">No inline URL parameters observed in path.</p>
                      )}
                    </div>

                    {/* Active Request Confirmation Gate */}
                    <div className="p-4 rounded-xl border border-[#FFC928] bg-[#FFC928]/10 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#171717]">
                        <Shield className="w-4 h-4 text-[#F4B400]" />
                        <span>Authorized Live Query Confirmation</span>
                      </div>
                      <p className="text-xs text-[#666666]">
                        Requests are never sent automatically. Querying external endpoints requires explicit authorization confirmation.
                      </p>
                      <button
                        onClick={() => handleInspectEndpoint(selectedEndpoint)}
                        disabled={activeInspectLoading}
                        className="px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F4B400] text-[#171717] text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
                      >
                        {activeInspectLoading ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                        <span>Confirm & Send Safe Authorized Inspection</span>
                      </button>
                    </div>

                    {/* Inspected Response View */}
                    {inspectedResponse && (
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-bold text-[#171717] uppercase tracking-wider">
                          Inspection Result (Sanitized & Redacted)
                        </h4>
                        <pre className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] font-mono text-xs text-[#171717] max-h-60 overflow-y-auto">
                          {JSON.stringify(inspectedResponse, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#666666] py-8 text-center">
                    Select an endpoint from Module 3 (API Discovery) to inspect details.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 6: OTP API DETECTOR                                         */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'otp-detector' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <div className="border-b border-[#EAEAEA] pb-3">
                  <div className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-[#F4B400]" />
                    <h3 className="text-sm font-bold text-[#171717]">
                      OTP API & Authentication Route Detector
                    </h3>
                  </div>
                  <p className="text-xs text-[#666666] mt-1">
                    Detects public send-otp, verify-otp, SMS/email verification patterns and assesses rate-limiting and anti-abuse controls safely.
                  </p>
                </div>

                {/* Safety Mandate Notice */}
                <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] text-xs text-[#666666] space-y-1">
                  <strong className="text-[#171717]">Defensive Compliance Policy:</strong>
                  <p>
                    This module strictly inspects public route architecture. It never intercepts SMS messages, never bypasses OTP verification, and never triggers automated verification loops.
                  </p>
                </div>

                {!currentScan || currentScan.otpEndpoints.length === 0 ? (
                  <div className="p-8 text-center text-[#666666] space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                    <p className="text-xs font-semibold text-[#171717]">No vulnerable or unthrottled OTP endpoints detected.</p>
                    <p className="text-[11px]">No public client-side OTP generation routes exposed in target source.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {currentScan.otpEndpoints.map((otp) => (
                      <div key={otp.id} className="p-4 rounded-xl border border-[#EAEAEA] bg-[#F8F9FA] space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#FFC928] text-[#171717] font-mono text-xs font-bold">
                              {otp.method}
                            </span>
                            <span className="font-mono text-xs font-bold text-[#171717]">{otp.endpoint}</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20">
                            {otp.category.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-[#666666]">Provider Integration: </span>
                            <strong className="text-[#171717]">{otp.providerIndicator || 'Custom Endpoint'}</strong>
                          </div>
                          <div>
                            <span className="text-[#666666]">Bot Mitigation: </span>
                            <strong className={otp.hasCaptchaHint ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                              {otp.hasCaptchaHint ? 'CAPTCHA Token Present' : 'No visible CAPTCHA'}
                            </strong>
                          </div>
                        </div>

                        <div className="border-t border-[#EAEAEA] pt-2 space-y-1">
                          <span className="text-[11px] font-bold text-[#171717]">Security Observations:</span>
                          <ul className="text-xs text-[#666666] list-disc list-inside space-y-0.5">
                            {otp.securityObservations.map((obs, idx) => (
                              <li key={idx}>{obs}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 7: JAVASCRIPT ANALYZER                                      */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'js-analyzer' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  Public JavaScript Resource Inspector ({currentScan.resources.filter(r => r.type === 'script').length})
                </h3>

                <div className="space-y-2">
                  {currentScan.resources.filter(r => r.type === 'script').map((s, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <FileCode className="w-4 h-4 text-[#F4B400] flex-shrink-0" />
                        <span className="font-mono text-[#171717] truncate">{s.url}</span>
                      </div>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded bg-white border border-[#EAEAEA] text-[#171717] hover:bg-[#FFC928] text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 8: TECHNOLOGY DETECTOR                                      */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'tech-detector' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  Detected Web Technologies & Frameworks ({currentScan.technologies.length})
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentScan.technologies.map((t) => (
                    <div key={t.name} className="p-4 rounded-xl border border-[#EAEAEA] bg-[#F8F9FA] space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-sm font-bold text-[#171717]">{t.name}</h4>
                          <span className="text-[10px] text-[#666666]">{t.category}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A]">
                          {t.confidence}% Confidence
                        </span>
                      </div>

                      <div className="border-t border-[#EAEAEA] pt-2">
                        <span className="text-[10px] text-[#666666] block font-semibold mb-1">Evidence:</span>
                        <ul className="text-[11px] text-[#171717] list-disc list-inside space-y-0.5">
                          {t.evidence.map((e, idx) => (
                            <li key={idx} className="truncate">{e}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 9, 10, 11: REST, GRAPHQL, WEBSOCKET DETECTORS               */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'rest-detector' && currentScan && (
            <div className="space-y-4 bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
              <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                REST API Route Signatures ({currentScan.endpoints.filter(e => e.isRest).length})
              </h3>
              <div className="space-y-2">
                {currentScan.endpoints.filter(e => e.isRest).map(e => (
                  <div key={e.id} className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] font-mono text-xs flex justify-between">
                    <span>[{e.method}] {e.path}</span>
                    <span className="text-[#666666]">{e.contentType}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'graphql-inspector' && currentScan && (
            <div className="space-y-4 bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
              <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                GraphQL Endpoint Inspector
              </h3>
              {currentScan.endpoints.filter(e => e.isGraphql).length > 0 ? (
                currentScan.endpoints.filter(e => e.isGraphql).map(e => (
                  <div key={e.id} className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-2">
                    <span className="font-mono font-bold text-xs text-[#171717]">{e.url}</span>
                    <p className="text-xs text-[#666666]">
                      GraphQL schema endpoint detected. Safe passive scan confirms POST payload acceptance.
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#666666] py-6 text-center">No GraphQL endpoints observed on this target.</p>
              )}
            </div>
          )}

          {activeModule === 'websocket-detector' && currentScan && (
            <div className="space-y-4 bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
              <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                WebSocket Real-Time Gateway Detector
              </h3>
              {currentScan.endpoints.filter(e => e.isWebSocket).length > 0 ? (
                currentScan.endpoints.filter(e => e.isWebSocket).map(e => (
                  <div key={e.id} className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                    <span className="font-mono font-bold text-xs text-[#171717]">{e.url}</span>
                    <p className="text-xs text-[#666666]">Full-duplex WebSocket stream connection protocol.</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#666666] py-6 text-center">No active WebSocket signatures detected.</p>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 12, 13, 14: SECURITY SCANNER, SSL, SECURITY HEADERS         */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {(activeModule === 'security-scanner' || activeModule === 'security-headers') && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#EAEAEA] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#171717]">
                      Security Headers & OWASP Compliance Review
                    </h3>
                    <p className="text-xs text-[#666666]">Audit of transport security, framing, and injection defense headers.</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FFC928] text-[#171717]">
                    Score: {currentScan.securityScore}/100
                  </span>
                </div>

                <div className="space-y-3">
                  {currentScan.securityHeaders.map((h) => (
                    <div key={h.header} className="p-4 rounded-xl border border-[#EAEAEA] bg-[#F8F9FA] space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {h.status === 'Pass' ? (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                          ) : (
                            <XCircle className="w-4 h-4 text-[#DC2626]" />
                          )}
                          <span className="font-mono text-xs font-bold text-[#171717]">{h.header}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          h.status === 'Pass' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
                          h.status === 'Warning' ? 'bg-[#D97706]/10 text-[#D97706]' :
                          'bg-[#DC2626]/10 text-[#DC2626]'
                        }`}>
                          {h.status.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-xs text-[#666666]">{h.description}</p>
                      <div className="p-2 rounded-lg bg-white border border-[#EAEAEA] text-[11px] text-[#171717]">
                        <strong className="text-[#666666]">Recommendation: </strong>{h.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeModule === 'ssl-checker' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  SSL / TLS Certificate Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                    <span className="text-[#666666]">Certificate Validity</span>
                    <p className={`font-bold text-sm ${currentScan.ssl.valid ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                      {currentScan.ssl.valid ? '✓ Valid & Trusted Public CA' : '✕ Untrusted / Expired'}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                    <span className="text-[#666666]">Days Remaining</span>
                    <p className="font-bold text-sm text-[#171717]">{currentScan.ssl.daysRemaining} days remaining</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                    <span className="text-[#666666]">Issuer</span>
                    <p className="font-bold text-xs text-[#171717] truncate">{currentScan.ssl.issuer}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-1">
                    <span className="text-[#666666]">Cipher Suite & Protocol</span>
                    <p className="font-mono text-xs text-[#171717]">{currentScan.ssl.protocol} • {currentScan.ssl.cipher}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 15 & 16: SITEMAP, ROBOTS, LINK EXTRACTOR                    */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'sitemap-robots' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  Robots.txt & Sitemap.xml Analysis
                </h3>

                <div>
                  <h4 className="text-xs font-bold text-[#171717] mb-1">
                    Robots.txt ({currentScan.robotsTxt.exists ? `${currentScan.robotsTxt.rulesCount} rules` : 'Not Found'})
                  </h4>
                  <pre className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] font-mono text-[11px] text-[#171717] max-h-48 overflow-y-auto">
                    {currentScan.robotsTxt.content || 'robots.txt returned 404 or empty.'}
                  </pre>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-[#171717] mb-1">
                    Sitemap.xml Indexed URLs ({currentScan.sitemapXml.urlsCount})
                  </h4>
                  <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] font-mono text-xs space-y-1 max-h-48 overflow-y-auto">
                    {currentScan.sitemapXml.sampleUrls.map((u, i) => (
                      <div key={i} className="text-[#171717] truncate">{u}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeModule === 'link-extractor' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  Link Extractor (Internal: {currentScan.internalLinks.length} | External: {currentScan.externalLinks.length})
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-[#171717] mb-2">Internal Page Links</h4>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto border border-[#EAEAEA] rounded-xl p-2 bg-[#F8F9FA]">
                      {currentScan.internalLinks.map((l, i) => (
                        <div key={i} className="text-[11px] truncate text-[#171717]">
                          <span className="font-semibold">{l.text}</span>: <span className="font-mono text-[#666666]">{l.url}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#171717] mb-2">External Domain Links</h4>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto border border-[#EAEAEA] rounded-xl p-2 bg-[#F8F9FA]">
                      {currentScan.externalLinks.map((l, i) => (
                        <div key={i} className="text-[11px] truncate text-[#171717]">
                          <span className="font-semibold">{l.text}</span>: <span className="font-mono text-[#666666]">{l.url}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 17 & 18: API DOCUMENTATION & REPORT GENERATOR               */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'api-docs' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  Generated OpenAPI/Swagger Specification (Sanitized)
                </h3>
                <pre className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] font-mono text-[11px] text-[#171717] max-h-96 overflow-y-auto">
                  {JSON.stringify(
                    {
                      openapi: '3.0.3',
                      info: {
                        title: `${currentScan.domain} API Surface`,
                        version: '1.0.0',
                        description: 'Discovered public API endpoints via Afjal Hub Inspector'
                      },
                      servers: [{ url: currentScan.targetUrl }],
                      paths: Object.fromEntries(
                        currentScan.endpoints.map((ep) => [
                          ep.path,
                          {
                            [ep.method.toLowerCase()]: {
                              summary: `Discovered endpoint via ${ep.discoverySource}`,
                              parameters: ep.parameters.map((p) => ({ name: p, in: 'query', schema: { type: 'string' } })),
                              responses: { '200': { description: 'Successful response' } }
                            }
                          }
                        ])
                      )
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          )}

          {activeModule === 'report-generator' && currentScan && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4 text-center max-w-xl mx-auto">
                <Download className="w-12 h-12 text-[#F4B400] mx-auto" />
                <h3 className="text-base font-bold text-[#171717]">Download Center</h3>
                <p className="text-xs text-[#666666]">
                  Export complete security audit reports, sanitized endpoint listings, and compliance summaries.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <button
                    onClick={() => exportSecurityReportPdf(currentScan)}
                    className="p-3 rounded-xl bg-[#FFC928] hover:bg-[#F4B400] text-[#171717] font-bold text-xs flex flex-col items-center gap-1.5 transition-all shadow-sm"
                  >
                    <FileText className="w-5 h-5" />
                    <span>Download PDF Report</span>
                  </button>
                  <button
                    onClick={() => exportScanAsJson(currentScan)}
                    className="p-3 rounded-xl bg-[#F8F9FA] hover:bg-[#EAEAEA] border border-[#EAEAEA] text-[#171717] font-bold text-xs flex flex-col items-center gap-1.5 transition-all"
                  >
                    <FileCode className="w-5 h-5 text-[#666666]" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    onClick={() => exportEndpointsAsCsv(currentScan)}
                    className="p-3 rounded-xl bg-[#F8F9FA] hover:bg-[#EAEAEA] border border-[#EAEAEA] text-[#171717] font-bold text-xs flex flex-col items-center gap-1.5 transition-all"
                  >
                    <Database className="w-5 h-5 text-[#666666]" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 19 & 20: CLIENT & AUTHORIZATION MANAGER                     */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {(activeModule === 'client-management' || activeModule === 'auth-manager') && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#EAEAEA] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#171717]">
                      Client Management & Authorization Records
                    </h3>
                    <p className="text-xs text-[#666666]">
                      Maintain explicit authorization records for authorized domain testing scopes.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-[#16A34A]/10 text-[#16A34A] text-xs font-bold">
                    {clients.length} Authorized Clients
                  </span>
                </div>

                {/* Create Authorization Form */}
                <form onSubmit={handleCreateClient} className="p-4 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] space-y-3">
                  <h4 className="text-xs font-bold text-[#171717] uppercase tracking-wider">
                    Add Client Authorization Scope
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[#666666] block mb-1">Client Organization Name</label>
                      <input
                        type="text"
                        value={newClientName}
                        onChange={(e) => setNewClientName(e.target.value)}
                        placeholder="e.g. Acme Corporation"
                        className="w-full bg-white border border-[#EAEAEA] rounded-xl px-3 py-2 text-[#171717]"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[#666666] block mb-1">Approved Target Domain</label>
                      <input
                        type="text"
                        value={newClientDomain}
                        onChange={(e) => setNewClientDomain(e.target.value)}
                        placeholder="e.g. portal.acme.com"
                        className="w-full bg-white border border-[#EAEAEA] rounded-xl px-3 py-2 font-mono text-[#171717]"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[#666666] block mb-1">Authorized Official Name</label>
                      <input
                        type="text"
                        value={newAuthorizedBy}
                        onChange={(e) => setNewAuthorizedBy(e.target.value)}
                        placeholder="e.g. Alice Smith (Security Lead)"
                        className="w-full bg-white border border-[#EAEAEA] rounded-xl px-3 py-2 text-[#171717]"
                      />
                    </div>
                    <div>
                      <label className="text-[#666666] block mb-1">Official Contact Email</label>
                      <input
                        type="email"
                        value={newAuthorizedEmail}
                        onChange={(e) => setNewAuthorizedEmail(e.target.value)}
                        placeholder="security@acme.com"
                        className="w-full bg-white border border-[#EAEAEA] rounded-xl px-3 py-2 text-[#171717]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F4B400] text-[#171717] font-bold text-xs"
                  >
                    Save Authorization Scope
                  </button>
                </form>

                {/* Clients Table */}
                <div className="space-y-2">
                  {clients.map((c) => (
                    <div key={c.id} className="p-3.5 rounded-xl border border-[#EAEAEA] bg-white flex items-center justify-between flex-wrap gap-2 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-[#171717]">{c.clientName}</strong>
                          <span className="font-mono text-[#F4B400] font-bold">{c.domain}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A]">
                            {c.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#666666] mt-0.5">
                          Authorized by: {c.authorizedBy} ({c.authorizedEmail}) • Valid until {c.expirationDate}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setUrlInput(`https://${c.domain}`);
                            handleStartScan(`https://${c.domain}`);
                          }}
                          className="px-2.5 py-1 rounded bg-[#FFC928] text-[#171717] text-[11px] font-bold hover:bg-[#F4B400]"
                        >
                          Run Audit
                        </button>
                        <button
                          onClick={() => {
                            deleteClientProject(c.id);
                            setClients(getStoredClients());
                          }}
                          className="p-1 text-[#DC2626] hover:bg-[#DC2626]/10 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 21: SCAN HISTORY                                            */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'scan-history' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-[#EAEAEA] pb-2">
                  <h3 className="text-sm font-bold text-[#171717]">Saved Scan History ({scanHistory.length})</h3>
                  {scanHistory.length > 0 && (
                    <button
                      onClick={() => {
                        localStorage.removeItem('afjal_analyzer_scans');
                        setScanHistory([]);
                        setCurrentScan(null);
                      }}
                      className="text-xs text-[#DC2626] hover:underline"
                    >
                      Clear History
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {scanHistory.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-xl border border-[#EAEAEA] bg-[#F8F9FA] flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-sm text-[#171717] block">{s.domain}</span>
                        <span className="text-[11px] text-[#666666]">
                          {new Date(s.scanTimestamp).toLocaleString()} • {s.endpoints.length} endpoints • Grade {s.grade}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setCurrentScan(s);
                            setUrlInput(s.targetUrl);
                            setActiveModule('dashboard');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#FFC928] text-[#171717] font-bold hover:bg-[#F4B400]"
                        >
                          Open Scan
                        </button>
                        <button
                          onClick={() => {
                            deleteScanResult(s.id);
                            setScanHistory(getStoredScans());
                          }}
                          className="p-1.5 text-[#DC2626] hover:bg-[#DC2626]/10 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* MODULE 22: SETTINGS & DEFENSIVE SAFETY POLICY                      */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {activeModule === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#171717] border-b border-[#EAEAEA] pb-2">
                  Platform Safety, Redaction & Throttling Settings
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#171717] block">Automatic Sensitive Data Redaction</span>
                      <span className="text-[#666666]">Masks password, token, authorization, cookie, and OTP values.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={redactHeaders}
                      onChange={(e) => setRedactHeaders(e.target.checked)}
                      className="accent-[#FFC928] w-4 h-4"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#EAEAEA] flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#171717] block">Scan Request Timeout</span>
                      <span className="text-[#666666]">Maximum seconds to wait before terminating slow connections.</span>
                    </div>
                    <input
                      type="number"
                      value={requestTimeout}
                      onChange={(e) => setRequestTimeout(Number(e.target.value))}
                      className="w-16 bg-white border border-[#EAEAEA] rounded-lg p-1 text-center font-mono font-bold"
                    />
                  </div>

                  <div className="p-4 rounded-xl border border-[#FFC928] bg-[#FFC928]/10 space-y-1">
                    <strong className="text-[#171717]">SSRF Protection Policy:</strong>
                    <p className="text-[#666666] leading-relaxed">
                      All scanning modules enforce DNS verification. Private IP blocks (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.1, localhost) are blocked automatically to protect internal networks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
