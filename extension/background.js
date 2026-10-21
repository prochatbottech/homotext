// Background service worker — принимает результат входа со страниц сайта
// (/tg-login и /auth-callback). Они открываются через chrome.windows.create,
// где нет window.opener, поэтому токен приходит runtime-сообщением
// (externally_connectable), а попап забирает его из storage.
// Тип "homotext-auth" — текущий, "tgAuth" оставлен для совместимости.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if ((msg.type === "homotext-auth" || msg.type === "tgAuth") && msg.token) {
    chrome.storage.local.set({ token: msg.token, user: msg.user }, () => {
      sendResponse({ ok: true })
    })
    return true // keep channel open for async sendResponse
  }
})
