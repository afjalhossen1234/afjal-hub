// Afjal Hub Authorized Chrome Network Inspector (Manifest V3)
let isRecording = false;
let approvedDomains = [];
let capturedRequests = [];

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'start') {
    isRecording = true;
    approvedDomains = request.domains || [];
    capturedRequests = [];
    sendResponse({ status: 'started' });
  } else if (request.action === 'stop') {
    isRecording = false;
    sendResponse({ status: 'stopped', count: capturedRequests.length });
  } else if (request.action === 'getData') {
    sendResponse({ isRecording, requests: capturedRequests });
  }
  return true;
});

// Capture outgoing network requests safely on approved domains
chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    if (!isRecording) return;
    try {
      const url = new URL(details.url);
      const isApproved = approvedDomains.length === 0 || approvedDomains.some(d => url.hostname.includes(d));
      if (!isApproved) return;

      if (details.type === 'xmlhttprequest' || details.type === 'fetch' || url.pathname.includes('/api/')) {
        capturedRequests.push({
          id: details.requestId,
          url: details.url,
          method: details.method,
          type: details.type,
          timestamp: new Date().toISOString()
        });
      }
    } catch (e) {
      // Ignore invalid URL parse
    }
  },
  { urls: ['<all_urls>'] }
);
