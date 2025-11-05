// Fixed array of winners to check in order
const WINNERS = ['khai nguyen', 'hoang quan', 'phuoc sang'];

function updatePageIndicator(enabled) {
  // Find all <a> tags and look for one containing "Add to My Page!"
  const allLinks = Array.from(document.querySelectorAll('a'));
  const targetLink = allLinks.find(
    (link) =>
      link.textContent.trim() === 'Add to My Page!' ||
      link.textContent.trim() === 'Add to My Page!!'
  );

  if (targetLink) {
    if (enabled) {
      // Add extra ! if not already there
      if (targetLink.textContent.trim() === 'Add to My Page!') {
        targetLink.textContent = 'Add to My Page!!';
      }
    } else {
      // Remove extra ! if present
      if (targetLink.textContent.trim() === 'Add to My Page!!') {
        targetLink.textContent = 'Add to My Page!';
      }
    }
  }
}

updafunction activateOverride(winners) {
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

  // Update page indicator
  updatePageIndicator(true);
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

  // Update page indicator
  updatePageIndicator(false);
}

function toggleOverride() {
  const enabled = localStorage.getItem('tms-enabled') === 'true';
  if (enabled) {
    deactivateOverride();
    console.log('Duck Race Override: Deactivated');
  } else {
    activateOverride(WINNERS);
    console.log('Duck Race Override: Activated');
  }
}

// Reset to off on page load/refresh
deactivateOverride();

// Watch for dynamically added elements and update indicator
let observerTimeout = null;
const observer = new MutationObserver(() => {
  // Debounce the update to avoid excessive calls
  if (observerTimeout) {
    clearTimeout(observerTimeout);
  }
  observerTimeout = setTimeout(() => {
    const enabled = localStorage.getItem('tms-enabled') === 'true';
    updatePageIndicator(enabled);
  }, 100);
});

// Start observing when body is available
if (document.body) {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
} else {
  // Wait for body to be available
  const bodyObserver = new MutationObserver(() => {
    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
      bodyObserver.disconnect();
    }
  });
  bodyObserver.observe(document.documentElement, {
    childList: true
  });
}

// Also check on initial load with delays
setTimeout(() => {
  const enabled = localStorage.getItem('tms-enabled') === 'true';
  updatePageIndicator(enabled);
}, 500);
setTimeout(() => {
  const enabled = localStorage.getItem('tms-enabled') === 'true';
  updatePageIndicator(enabled);
}, 2000);

// Alt key hold detection (2 seconds)
let altHoldTimer = null;
let altKeyPressed = false;
let altKeyStartTime = null;

document.addEventListener('keydown', (e) => {
  // Check if Alt key is pressed (left or right Alt)
  if ((e.key === 'Alt' || e.keyCode === 18) && !altKeyPressed) {
    altKeyPressed = true;
    altKeyStartTime = Date.now();

    // Start 2-second timer
    altHoldTimer = setTimeout(() => {
      toggleOverride();
      // Reset after toggle
      altKeyPressed = false;
      altHoldTimer = null;
      altKeyStartTime = null;
    }, 2000);
  }
});

document.addEventListener('keyup', (e) => {
  // Check if Alt key is released
  if (e.key === 'Alt' || e.keyCode === 18) {
    if (altHoldTimer) {
      clearTimeout(altHoldTimer);
      altHoldTimer = null;
    }
    altKeyPressed = false;
    altKeyStartTime = null;
  }
});

// Also handle window blur to cancel timer if window loses focus
window.addEventListener('blur', () => {
  if (altHoldTimer) {
    clearTimeout(altHoldTimer);
    altHoldTimer = null;
  }
  altKeyPressed = false;
  altKeyStartTime = null;
});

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
