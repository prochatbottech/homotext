const API_BASE = "https://homotext.ru"
const BOT_USERNAME = "homotext_ai_bot"

// ---------- storage helpers ----------
async function storageGet(key) {
  const obj = await chrome.storage.local.get(key)
  return obj[key]
}
async function storageSet(obj) {
  await chrome.storage.local.set(obj)
}

// ---------- API ----------
async function api(path, options = {}) {
  const token = await storageGet("token")
  const headers = { ...(options.headers || {}) }
  if (token) headers["Authorization"] = `Bearer ${token}`
  if (options.body && typeof options.body === "string") headers["Content-Type"] = "application/json"
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    // 401 → invalidate stale token
    if (res.status === 401 && path !== "/api/login" && path !== "/api/telegram-auth") {
      await storageSet({ token: null, user: null })
    }
    let detail = "Ошибка запроса"
    try {
      const err = await res.json()
      if (err.detail) detail = typeof err.detail === "string" ? err.detail : (err.detail[0]?.msg || detail)
    } catch {
      detail = `Ошибка ${res.status}`
    }
    const error = new Error(detail)
    error.status = res.status
    throw error
  }
  return res.json()
}

// ---------- DOM ----------
const authScreen = document.getElementById("authScreen")
const mainScreen = document.getElementById("mainScreen")
const tabLogin = document.getElementById("tabLogin")
const tabRegister = document.getElementById("tabRegister")
const emailForm = document.getElementById("emailForm")
const codeForm = document.getElementById("codeForm")
const emailEl = document.getElementById("email")
const passwordEl = document.getElementById("password")
const authBtn = document.getElementById("authBtn")
const codeEl = document.getElementById("code")
const verifyBtn = document.getElementById("verifyBtn")
const resendBtn = document.getElementById("resendBtn")
const telegramBtn = document.getElementById("telegramBtn")
const googleBtn = document.getElementById("googleBtn")
const authError = document.getElementById("authError")
const authMsg = document.getElementById("authMsg")
const codeEmail = document.getElementById("codeEmail")
const avatarEl = document.getElementById("avatar")
const accountName = document.getElementById("accountName")
const accountBalance = document.getElementById("accountBalance")
const logoutBtn = document.getElementById("logoutBtn")

const input = document.getElementById("input")
const instruction = document.getElementById("instruction")
const btn = document.getElementById("humanizeBtn")
const errorEl = document.getElementById("error")
const resultBlock = document.getElementById("resultBlock")
const resultEl = document.getElementById("result")
const statsEl = document.getElementById("stats")
const copyBtn = document.getElementById("copyBtn")
const limitHint = document.getElementById("limitHint")
const styleButtons = Array.from(document.querySelectorAll(".style-btn"))

let mode = "login"
let style = "student"

// ---------- style picker ----------
styleButtons.forEach((el) => {
  el.addEventListener("click", () => {
    style = el.dataset.style || "student"
    styleButtons.forEach((b) => b.classList.toggle("active", b === el))
  })
})

// ---------- theme ----------
// Палитра живёт в CSS (:root + data-theme="dark"). Здесь только решаем, какой
// вариант включён: явный выбор пользователя важнее системной темы. Если выбора
// нет — атрибут не ставим, и работает @media (prefers-color-scheme: dark),
// поэтому первый кадр не мигает светлым.
async function applyTheme() {
  const stored = await storageGet("homotext_theme")
  const root = document.documentElement
  if (stored === "dark" || stored === "light") {
    root.dataset.theme = stored
  } else {
    delete root.dataset.theme
  }
}

// ---------- auth flow ----------
function showEmailForm() {
  emailForm.classList.remove("hidden")
  codeForm.classList.add("hidden")
  authError.classList.add("hidden")
  authMsg.classList.add("hidden")
}

function showCodeForm(email) {
  emailForm.classList.add("hidden")
  codeForm.classList.remove("hidden")
  codeEmail.textContent = email
  codeEl.value = ""
  authError.classList.add("hidden")
  authMsg.classList.add("hidden")
}

function showError(msg) {
  authError.textContent = msg
  authError.classList.remove("hidden")
  authMsg.classList.add("hidden")
}

function showMsg(msg) {
  authMsg.textContent = msg
  authMsg.classList.remove("hidden")
  authError.classList.add("hidden")
}

tabLogin.addEventListener("click", () => {
  mode = "login"
  tabLogin.classList.add("active")
  tabRegister.classList.remove("active")
  authBtn.textContent = "Войти"
  showEmailForm()
})

tabRegister.addEventListener("click", () => {
  mode = "register"
  tabRegister.classList.add("active")
  tabLogin.classList.remove("active")
  authBtn.textContent = "Зарегистрироваться"
  showEmailForm()
})

authBtn.addEventListener("click", async () => {
  const email = emailEl.value.trim()
  const password = passwordEl.value
  if (!email || !password) { showError("Заполни email и пароль"); return }

  authBtn.disabled = true
  try {
    if (mode === "login") {
      const res = await api("/api/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })
      await storageSet({ token: res.token, user: res.user })
      passwordEl.value = ""
      showMain(res.user)
    } else {
      await api("/api/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })
      showCodeForm(email)
    }
  } catch (e) {
    const m = e.message
    showError(m)
    if (mode === "login" && m.includes("не подтверждён")) {
      showCodeForm(email)
    }
  } finally {
    authBtn.disabled = false
  }
})

verifyBtn.addEventListener("click", async () => {
  const email = emailEl.value.trim()
  const code = codeEl.value.trim()
  if (!email || !code) { showError("Заполни email и код"); return }
  verifyBtn.disabled = true
  try {
    const res = await api("/api/verify-email", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    })
    await storageSet({ token: res.token, user: res.user })
    showMain(res.user)
  } catch (e) {
    showError(e.message)
  } finally {
    verifyBtn.disabled = false
  }
})

resendBtn.addEventListener("click", async () => {
  const email = emailEl.value.trim()
  if (!email) { showError("Введи email"); return }
  resendBtn.disabled = true
  try {
    await api("/api/resend-code", { method: "POST", body: JSON.stringify({ email }) })
    showMsg("Код отправлен повторно")
  } catch (e) {
    showError(e.message)
  } finally {
    resendBtn.disabled = false
  }
})

// Вход через провайдера: открываем окно на сайте. У окна, созданного
// chrome.windows.create, нет window.opener, поэтому токен возвращается в
// service worker через chrome.runtime.sendMessage (externally_connectable),
// а попап забирает его по chrome.storage.onChanged.
//   /tg-login — страница сайта с виджетом Telegram (маршрут Next, НЕ .html);
//   /auth-callback?provider=google&ext=… — сама запускает OAuth и отдаёт токен.
telegramBtn.addEventListener("click", () => {
  const url = `${API_BASE}/tg-login?ext=${chrome.runtime.id}`
  chrome.windows.create({ url, type: "popup", width: 420, height: 560 })
})

googleBtn.addEventListener("click", () => {
  const url = `${API_BASE}/auth-callback?provider=google&ext=${chrome.runtime.id}`
  chrome.windows.create({ url, type: "popup", width: 460, height: 640 })
})

// Резервный канал: попап сайта присылает результат и через postMessage.
// Тип сообщения — homotext-auth (исторический tgAuth оставлен для совместимости).
window.addEventListener("message", async (event) => {
  if (event.origin !== API_BASE) return
  const type = event.data?.type
  if ((type === "homotext-auth" || type === "tgAuth") && event.data.token) {
    await storageSet({ token: event.data.token, user: event.data.user })
    showMain(event.data.user)
  }
})

// Также слушаем storage changes (на случай если popup был закрыт во время auth)
chrome.storage.onChanged.addListener(async (changes) => {
  if (changes.token?.newValue && changes.user?.newValue) {
    const user = changes.user.newValue
    await storageSet({ user })
    showMain(user)
  }
})

// ---------- main screen ----------
async function showMain(user) {
  await applyTheme()
  authScreen.classList.add("hidden")
  mainScreen.classList.remove("hidden")
  renderAccount(user)
  refreshStatus()
}

function renderAccount(user) {
  if (!user) return
  const display = user.email || user.first_name || "Пользователь"
  accountName.textContent = display
  accountBalance.textContent = `Баланс: ${(user.tokens_balance ?? 0).toLocaleString("ru-RU")} токенов`
  // очистить старое содержимое
  avatarEl.textContent = ""
  if (user.avatar_url) {
    const img = document.createElement("img")
    img.src = `${API_BASE}${user.avatar_url}`
    img.style.cssText = "width:100%;height:100%;object-fit:cover;"
    img.alt = display
    avatarEl.appendChild(img)
  } else {
    avatarEl.textContent = display.charAt(0).toUpperCase()
  }
}

logoutBtn.addEventListener("click", async () => {
  try {
    await api("/api/logout", { method: "POST" })
  } catch {}
  await storageSet({ token: null, user: null })
  mainScreen.classList.add("hidden")
  authScreen.classList.remove("hidden")
  showEmailForm()
})

// ---------- лимиты и баланс ----------
// Сервер отдаёт text_limit (1500 знаков бесплатно / 8000 на тарифе), остаток
// бесплатных попыток и баланс. Держим статус в памяти попапа, чтобы показать
// лимит заранее и не отправлять заведомо отклоняемый запрос.
let statusCache = null

async function refreshStatus() {
  try {
    statusCache = await api("/api/subscription-status")
    if (statusCache.text_limit) input.maxLength = statusCache.text_limit
    updateLimit()
  } catch {}
}

function updateLimit() {
  if (!statusCache) return
  const limit = statusCache.text_limit || 1500
  const parts = [`${input.value.length} / ${limit} знаков`]
  if (statusCache.free_requires_login) {
    parts.push("бесплатные попытки — после привязки Telegram или Google")
  } else if (typeof statusCache.free_remaining === "number") {
    parts.push(`бесплатных попыток: ${statusCache.free_remaining}`)
  }
  if (statusCache.tokens_balance) {
    parts.push(`баланс: ${statusCache.tokens_balance.toLocaleString("ru-RU")}`)
  }
  limitHint.textContent = parts.join(" · ")
}

/**
 * Открыть личный кабинет на сайте. Токен передаём во фрагменте адреса: он не
 * уходит на сервер, а страница сразу убирает его из строки браузера.
 */
async function openAccount() {
  const token = await storageGet("token")
  const url = token
    ? `${API_BASE}/account#token=${encodeURIComponent(token)}`
    : `${API_BASE}/account`
  chrome.tabs.create({ url })
}

/** Закончились и токены, и бесплатные попытки. */
function isOutOfFunds() {
  if (!statusCache) return false
  const balance = statusCache.tokens_balance || 0
  const free = statusCache.free_remaining || 0
  return balance === 0 && free === 0
}

input.addEventListener("input", updateLimit)

// ---------- humanize ----------
btn.addEventListener("click", async () => {
  const text = input.value.trim()
  if (text.length < 10) { errorEl.textContent = "Текст слишком короткий (минимум 10 символов)"; errorEl.classList.remove("hidden"); return }

  // Не отправляем запрос, который сервер всё равно отклонит: сразу в кабинет.
  if (isOutOfFunds()) {
    openAccount()
    errorEl.textContent = "Токены и бесплатные попытки закончились — открыл личный кабинет, там можно докупить пакет."
    errorEl.classList.remove("hidden")
    return
  }

  btn.disabled = true
  btn.textContent = "Очеловечиваю..."
  errorEl.classList.add("hidden")
  resultBlock.classList.add("hidden")

  try {
    const res = await api("/api/humanize", {
      method: "POST",
      body: JSON.stringify({
        text,
        style,
        extra_instruction: instruction.value.trim() || undefined,
      }),
    })
    resultEl.textContent = res.humanized

    let remaining = ""
    if (res.tokens_balance !== null && res.tokens_balance !== undefined) {
      remaining = `Баланс токенов: ${res.tokens_balance.toLocaleString("ru-RU")}`
    } else if (res.free_remaining !== null && res.free_remaining !== undefined) {
      remaining = `Бесплатных осталось: ${res.free_remaining}`
    }
    statsEl.textContent = `Изменений: ${res.changes_made} | Токенов: ${res.tokens_used} | ${remaining}`
    resultBlock.classList.remove("hidden")

    // обновить баланс в шапке
    const user = await storageGet("user")
    if (user && res.tokens_balance !== null && res.tokens_balance !== undefined) {
      user.tokens_balance = res.tokens_balance
      await storageSet({ user })
      renderAccount(user)
    }
    refreshStatus()
  } catch (e) {
    if (e.status === 402 || /исчерпан/i.test(e.message)) {
      // Предложений о покупке в попапе нет: уводим в личный кабинет на сайте.
      openAccount()
      errorEl.textContent = "Лимит исчерпан — открыл личный кабинет, там можно докупить пакет токенов."
    } else if (e.status === 403) {
      errorEl.textContent = `${e.message} Привяжите Telegram или Google на homotext.ru.`
    } else {
      errorEl.textContent = e.message
    }
    errorEl.classList.remove("hidden")
  } finally {
    btn.disabled = false
    btn.textContent = "🔄 Очеловечить"
  }
})

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultEl.textContent)
    copyBtn.textContent = "✅ Скопировано!"
    setTimeout(() => (copyBtn.textContent = "📋 Копировать"), 1500)
  } catch {
    // fallback для случаев когда clipboard API недоступен
    const range = document.createRange()
    range.selectNodeContents(resultEl)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    document.execCommand("copy")
    window.getSelection().removeAllRanges()
    copyBtn.textContent = "✅ Скопировано!"
    setTimeout(() => (copyBtn.textContent = "📋 Копировать"), 1500)
  }
})

// ---------- init ----------
async function init() {
  await applyTheme()
  const token = await storageGet("token")
  if (!token) {
    authScreen.classList.remove("hidden")
    mainScreen.classList.add("hidden")
    return
  }
  try {
    const user = await api("/api/me")
    await storageSet({ user })
    showMain(user)
  } catch {
    // api() already clears token on 401; for transient errors just show auth screen
    authScreen.classList.remove("hidden")
    mainScreen.classList.add("hidden")
  }
}

init()
