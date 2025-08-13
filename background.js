// This script runs in the background.
// It is responsible for receiving data from the content script
// and handling the downloads.

console.log("Background script loaded.");

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "download") {
    const { title, pages } = request.data;
    const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    // Save text content as a JSON file
    const textContent = JSON.stringify(pages.map(p => ({ page: p.pageNumber, text: p.text })), null, 2);
    const textBlob = new Blob([textContent], { type: 'application/json' });
    const textUrl = URL.createObjectURL(textBlob);
    chrome.downloads.download({
      url: textUrl,
      filename: `${safeTitle}/story.json`
    });


    pages.forEach(page => {
      if (page.image) {
        chrome.downloads.download({
          url: page.image,
          filename: `${safeTitle}/page_${page.pageNumber}_image.png`
        });
      }
      if (page.audio) {
        chrome.downloads.download({
          url: page.audio,
          filename: `${safeTitle}/page_${page.pageNumber}_audio.mp3`
        });
      }
    });

    sendResponse({ status: "success" });
  }
  return true;
});
