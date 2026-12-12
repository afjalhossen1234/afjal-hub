import { WebsiteScanResult, DiscoveredEndpoint, ClientProject, ScanSession } from '../types/analyzer';
import jsPDF from 'jspdf';

const STORAGE_KEY_SCANS = 'afjal_analyzer_scans';
const STORAGE_KEY_CLIENTS = 'afjal_analyzer_clients';

// ── Redact Sensitive Data Helper ──────────────────────────────────────────
export function redactSensitiveData(data: any): any {
  if (typeof data === 'string') {
    return data
      .replace(/("?(?:password|token|secret|authorization|api_?key|otp|auth_token)"?\s*[:=]\s*["']?)([^"'&\s]{4,})(["']?)/gi, '$1[REDACTED_SECRET]$3')
      .replace(/(\b\d{6}\b)/g, '[REDACTED_OTP]')
      .replace(/(\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b)/g, '[REDACTED_EMAIL]');
  }
  if (Array.isArray(data)) {
    return data.map(redactSensitiveData);
  }
  if (data !== null && typeof data === 'object') {
    const redacted: Record<string, any> = {};
    for (const [k, v] of Object.entries(data)) {
      if (/password|secret|token|auth|key|otp|cookie|credential/i.test(k)) {
        redacted[k] = '[REDACTED_SENSITIVE_FIELD]';
      } else {
        redacted[k] = redactSensitiveData(v);
      }
    }
    return redacted;
  }
  return data;
}

// ── Scan API Call ─────────────────────────────────────────────────────────
export async function executeWebsiteScan(targetUrl: string): Promise<WebsiteScanResult> {
  const cleanUrl = targetUrl.trim();

  const res = await fetch('/api/analyzer/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: cleanUrl })
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error(errData.error || `Failed to scan ${cleanUrl}. Target could not be reached or timed out.`);
  }

  const data: WebsiteScanResult = await res.json();
  saveScanResult(data);
  return data;
}

// ── Local Storage Management ──────────────────────────────────────────────
export function getStoredScans(): WebsiteScanResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SCANS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveScanResult(scan: WebsiteScanResult) {
  try {
    const list = getStoredScans();
    const filtered = list.filter((s) => s.id !== scan.id && s.targetUrl !== scan.targetUrl);
    filtered.unshift(scan);
    localStorage.setItem(STORAGE_KEY_SCANS, JSON.stringify(filtered.slice(0, 30)));
  } catch (err) {
    console.error('Failed to save scan to storage:', err);
  }
}

export function deleteScanResult(id: string) {
  try {
    const list = getStoredScans().filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY_SCANS, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to delete scan:', err);
  }
}

export function getStoredClients(): ClientProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CLIENTS);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function saveClientProject(client: ClientProject) {
  const list = getStoredClients();
  const existingIdx = list.findIndex((c) => c.id === client.id);
  if (existingIdx >= 0) {
    list[existingIdx] = client;
  } else {
    list.unshift(client);
  }
  localStorage.setItem(STORAGE_KEY_CLIENTS, JSON.stringify(list));
}

export function deleteClientProject(id: string) {
  const list = getStoredClients().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEY_CLIENTS, JSON.stringify(list));
}

// ── Export Generators ─────────────────────────────────────────────────────
export function exportScanAsJson(scan: WebsiteScanResult) {
  const sanitized = redactSensitiveData(scan);
  const blob = new Blob([JSON.stringify(sanitized, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `security-scan-${scan.domain}-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportEndpointsAsCsv(scan: WebsiteScanResult) {
  const headers = ['Method', 'Endpoint URL', 'Discovery Source', 'Content-Type', 'Label', 'OTP Related', 'Parameters'];
  const rows = scan.endpoints.map((ep) => [
    ep.method,
    `"${ep.url}"`,
    `"${ep.discoverySource}"`,
    `"${ep.contentType}"`,
    ep.label,
    ep.isOtpRelated ? 'Yes' : 'No',
    `"${ep.parameters.join(', ')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `api-endpoints-${scan.domain}-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportSecurityReportPdf(scan: WebsiteScanResult) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner: Yellow & Black White Theme
  doc.setFillColor(255, 201, 40); // #FFC928 Primary Yellow
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(23, 23, 23); // #171717
  doc.text('AFJAL HUB • SECURITY & API AUDIT REPORT', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(50, 50, 50);
  doc.text(`Target Domain: ${scan.domain} | Scan Date: ${new Date(scan.scanTimestamp).toLocaleString()}`, margin, 21);

  let y = 38;

  // Executive Summary Card
  doc.setFillColor(248, 249, 250); // #F8F9FA
  doc.setDrawColor(234, 234, 234); // #EAEAEA
  doc.roundedRect(margin, y, contentWidth, 32, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(23, 23, 23);
  doc.text('EXECUTIVE SECURITY SCORE', margin + 6, y + 8);

  doc.setFontSize(22);
  doc.setTextColor(scan.securityScore >= 80 ? 22 : scan.securityScore >= 60 ? 217 : 220, scan.securityScore >= 80 ? 163 : scan.securityScore >= 60 ? 119 : 38, 38);
  doc.text(`Grade ${scan.grade} (${scan.securityScore}/100)`, margin + 6, y + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(102, 102, 102);
  doc.text(
    `Endpoints: ${scan.endpoints.length} | OTP Routes: ${scan.otpEndpoints.length} | Findings: ${scan.vulnerabilities.length} | SSL: ${scan.ssl.valid ? 'Valid TLS' : 'Invalid/Insecure'}`,
    margin + 6,
    y + 28
  );

  y += 40;

  // Target Information Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(23, 23, 23);
  doc.text('1. Target Metadata & Server Environment', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text(`Target URL: ${scan.targetUrl}`, margin, y);
  y += 5;
  doc.text(`Resolved IP: ${scan.ipAddress || 'Public Cloud IP'} | Response Time: ${scan.durationMs} ms`, margin, y);
  y += 5;
  doc.text(`Server Header: ${scan.serverHeader} | Content-Type: ${scan.contentType}`, margin, y);
  y += 5;
  doc.text(`Title: ${scan.pageTitle.substring(0, 60)}`, margin, y);
  y += 10;

  // Discovered Technologies
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(23, 23, 23);
  doc.text('2. Observed Web Technologies', margin, y);
  y += 6;

  const techText = scan.technologies.map((t) => `${t.name} (${t.category} - ${t.confidence}% confidence)`).join('; ') || 'Standard Web Stack';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  const techLines = doc.splitTextToSize(techText, contentWidth);
  doc.text(techLines, margin, y);
  y += techLines.length * 5 + 6;

  // Key Security Findings
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(23, 23, 23);
  doc.text('3. Key Security Observations & Recommendations', margin, y);
  y += 6;

  if (scan.vulnerabilities.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(22, 163, 74);
    doc.text('✓ No high-severity security misconfigurations detected.', margin, y);
    y += 8;
  } else {
    for (const v of scan.vulnerabilities.slice(0, 5)) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(v.severity === 'Critical' || v.severity === 'High' ? 220 : 217, 38, 38);
      doc.text(`• [${v.severity}] ${v.title}`, margin, y);
      y += 4.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(80, 80, 80);
      const rec = doc.splitTextToSize(`Recommendation: ${v.recommendation}`, contentWidth - 4);
      doc.text(rec, margin + 4, y);
      y += rec.length * 4 + 3;

      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    }
  }

  // Top Discovered API Endpoints
  if (y > 230) {
    doc.addPage();
    y = 20;
  }

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(23, 23, 23);
  doc.text('4. Sample Discovered Public API Endpoints', margin, y);
  y += 6;

  const topEndpoints = scan.endpoints.slice(0, 8);
  if (topEndpoints.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(102, 102, 102);
    doc.text('No public API endpoints detected in public scripts.', margin, y);
  } else {
    for (const ep of topEndpoints) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(23, 23, 23);
      doc.text(`[${ep.method}] ${ep.path}`, margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(102, 102, 102);
      doc.text(`Source: ${ep.discoverySource} | Label: ${ep.label} ${ep.isOtpRelated ? '| [OTP ROUTE]' : ''}`, margin + 50, y);
      y += 5;

      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    }
  }

  // Footer Disclaimer
  doc.setFontSize(7.5);
  doc.setTextColor(140, 140, 140);
  doc.text(
    'Notice: This automated report is generated for authorized security inspection and defensive analysis only. Zero sensitive credentials are retained.',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 8,
    { align: 'center' }
  );

  doc.save(`security-report-${scan.domain}.pdf`);
}
