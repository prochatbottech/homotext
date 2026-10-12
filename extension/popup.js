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
    throw new Error(detail)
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

// Telegram login: открываем remote-страницу с виджетом.
// Передаём id расширения — у окна, созданного chrome.windows.create, нет
// window.opener, поэтому результат приходит в service worker через
// chrome.runtime.sendMessage (см. externally_connectable в манифесте).
telegramBtn.addEventListener("click", () => {
  const url = `${API_BASE}/tg-login.html?ext=${chrome.runtime.id}`
  chrome.windows.create({ url, type: "popup", width: 420, height: 520 })
})

// Слушаем postMessage от tg-login.html (remote page → opener)
window.addEventListener("message", async (event) => {
  if (event.origin !== API_BASE) return
  if (event.data?.type === "tgAuth" && event.data.token) {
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

// ---------- humanize ----------
btn.addEventListener("click", async () => {
  const text = input.value.trim()
  if (text.length < 10) { errorEl.textContent = "Текст слишком короткий (минимум 10 символов)"; errorEl.classList.remove("hidden"); return }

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
  } catch (e) {
    if (e.message.includes("исчерпан")) {
      // показать сообщение о лимите
      errorEl.textContent = e.message + " Купите пакет токенов на homotext.ru"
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
