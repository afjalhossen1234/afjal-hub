const statusText = document.getElementById('statusText');
const countSpan = document.getElementById('count');
const toggleBtn = document.getElementById('toggleBtn');
const exportBtn = document.getElementById('exportBtn');

let isRecording = false;

function updateUI() {
  chrome.runtime.sendMessage({ action: 'getData' }, (response) => {
    if (response) {
      isRecording = response.isRecording;
      countSpan.textContent = response.requests.length;
      statusText.textContent = isRecording ? 'Recording Live Traffic' : 'Idle';
      statusText.style.color = isRecording ? '#16A34A' : '#666666';
      toggleBtn.textContent = isRecording ? 'Stop Recording' : 'Start Recording';
      toggleBtn.className = isRecording ? 'btn btn-stop' : 'btn btn-primary';
    }
  });
}

toggleBtn.addEventListener('click', () => {
  if (!isRecording) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      const domain = activeTab && activeTab.url ? new URL(activeTab.url).hostname : '';
      chrome.runtime.sendMessage({ action: 'start', domains: domain ? [domain] : [] }, () => {
        updateUI();
      });
    });
  } else {
    chrome.runtime.sendMessage({ action: 'stop' }, () => {
      updateUI();
    });
  }
});

exportBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'getData' }, (response) => {
    if (response && response.requests) {
      const blob = new Blob([JSON.stringify(response.requests, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `authorized-api-traffic-${Date.now()}.json`;
      a.click();
    }
  });
});

updateUI();
