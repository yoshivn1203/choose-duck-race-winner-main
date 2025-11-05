document.addEventListener('DOMContentLoaded', function () {
  const toggleSwitch = document.getElementById('toggle-switch');
  const switchLabel = document.getElementById('switch-label');

  // Fixed array of winners to check in order
  const winners = ['khai nguyen', 'hoang quan', 'phuoc sang']; // Add your list of winners here

  // Default to off
  toggleSwitch.checked = false;
  switchLabel.textContent = 'Off';

  // Check current state and update switch
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getStatus' }, (response) => {
      if (response && response.enabled) {
        toggleSwitch.checked = true;
        switchLabel.textContent = 'On';
      } else {
        toggleSwitch.checked = false;
        switchLabel.textContent = 'Off';
      }
    });
  });

  // Handle switch toggle
  toggleSwitch.addEventListener('change', function () {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (toggleSwitch.checked) {
        switchLabel.textContent = 'On';
        chrome.tabs.sendMessage(
          tabs[0].id,
          { action: 'activate', winners: winners },
          (response) => {
            // Keep popup open to show the switch state
          }
        );
      } else {
        switchLabel.textContent = 'Off';
        chrome.tabs.sendMessage(
          tabs[0].id,
          { action: 'inactivate' },
          (response) => {
            // Keep popup open to show the switch state
          }
        );
      }
    });
  });
});
