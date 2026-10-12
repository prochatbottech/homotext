// Background service worker — relay tg-auth messages from tg-login page to popup.
// tg-login.html calls chrome.runtime.sendMessage, but popup may not be open.
// We store the result so popup can read it on next open.

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "tgAuth" && msg.token) {
    chrome.storage.local.set({ token: msg.token, user: msg.user }, () => {
      sendResponse({ ok: true })
    })
    return true // keep channel open for async sendResponse
  }
})
