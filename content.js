function activateOverride(winners) {
  // Store the array of winners as JSON string
  localStorage.setItem('tms-winners', JSON.stringify(winners));
  localStorage.setItem('tms-enabled', 'true');

  // Remove existing script if present
  const existingScript = document.querySelector('script[src*="override.js"]');
  if (existingScript) {
    existingScript.remove();
  }

  const scriptUrl = chrome.runtime.getURL('override.js');
  const script = document.createElement('script');
  script.src = scriptUrl;
  document.head.appendChild(script);
}

function deactivateOverride() {
  localStorage.setItem('tms-enabled', 'false');

  // Remove the script
  const existingScript = document.querySelector('script[src*="override.js"]');
  if (existingScript) {
    existingScript.remove();
  }

  // Restore original shuffle - check both window and iframe
  let iframe = document.querySelector('iframe[src*="duck-race"]');
  const windowsToCheck = [window];
  if (iframe && iframe.contentWindow) {
    windowsToCheck.push(iframe.contentWindow);
  }

  windowsToCheck.forEach((win) => {
    try {
      if (
        win.ufs_duckRace_originalShuffle &&
        win.Array.prototype.shuffle !== win.ufs_duckRace_originalShuffle
      ) {
        win.Array.prototype.shuffle = win.ufs_duckRace_originalShuffle;
        console.log('Restored original shuffle function');
      }
    } catch (e) {
      // Ignore cross-origin errors
      console.log('Could not restore shuffle for window:', e);
    }
  });
}

// Reset to off on page load/refresh
deactivateOverride();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'activate') {
    activateOverride(request.winners);
    sendResponse({ status: 'Activated!!!', enabled: true });
  } else if (request.action === 'inactivate') {
    deactivateOverride();
    sendResponse({ status: 'Inactivated!!!', enabled: false });
  } else if (request.action === 'getStatus') {
    const enabled = localStorage.getItem('tms-enabled') === 'true';
    sendResponse({ enabled: enabled });
  }
});
