document.addEventListener('DOMContentLoaded', () => {
  const saveButton = document.getElementById('saveButton');
  const statusDiv = document.getElementById('status');

  saveButton.addEventListener('click', () => {
    statusDiv.textContent = 'Extracting data...';
    saveButton.disabled = true;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'extract' }, (response) => {
        if (chrome.runtime.lastError) {
          statusDiv.textContent = 'Error: Could not connect to the page. Please reload the page and try again.';
          console.error(chrome.runtime.lastError.message);
          saveButton.disabled = false;
          return;
        }

        if (response && response.status === 'success') {
          statusDiv.textContent = 'Download started!';
        } else {
          statusDiv.textContent = response.message || 'Error: Could not extract data. Is this a storybook page?';
        }
        saveButton.disabled = false;
      });
    });
  });
});
