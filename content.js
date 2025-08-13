// This script is injected into the Gemini Storybook page.
// It will be responsible for extracting the storybook data.

console.log("Content script loaded.");

// --- SELECTORS ---
// As I cannot see the page, these are educated guesses.
// Please update them with the correct selectors from the Gemini Storybook page.
const SELECTORS = {
  storybookContainer: '.storybook-container', // The main container of the storybook
  page: '.page',                         // The element for a single page
  image: 'img',                          // The image element on a page
  audio: 'audio source',                 // The audio source element on a page
  text: '.text-element',                 // The text element on a page
  title: '.storybook-title'              // The title of the storybook
};

function extractStorybookData() {
  const storybookContainer = document.querySelector(SELECTORS.storybookContainer);
  if (!storybookContainer) {
    console.error("Storybook container not found. Please check the selectors.");
    return null;
  }

  const title = storybookContainer.querySelector(SELECTORS.title)?.innerText || 'My Storybook';
  const pages = [];
  const pageElements = storybookContainer.querySelectorAll(SELECTORS.page);

  pageElements.forEach((pageElement, index) => {
    const image = pageElement.querySelector(SELECTORS.image)?.src;
    const audio = pageElement.querySelector(SELECTORS.audio)?.src;
    const text = pageElement.querySelector(SELECTORS.text)?.innerText;

    if (image || audio || text) {
      pages.push({
        pageNumber: index + 1,
        image,
        audio,
        text
      });
    }
  });

  return { title, pages };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extract") {
    console.log("Received extract request.");
    const data = extractStorybookData();
    if (data) {
      chrome.runtime.sendMessage({ action: "download", data: data });
      sendResponse({ status: "success", data: data });
    } else {
      sendResponse({ status: "error", message: "Could not extract data." });
    }
  }
  return true; // Keep the message channel open for async response
});
