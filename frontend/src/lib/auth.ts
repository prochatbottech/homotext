const API_BASE = process.env.NEXT_PUBLIC_API_URL || ""
const TOKEN_KEY = "homotext_token"

export type User = {
  user_id: string
  email: string | null
  telegram_id: string | null
  yandex_id: string | null
  google_id: string | null
  vk_id: string | null
  username: string | null
  first_name: string | null
  tokens_balance: number
  referred: boolean
  avatar_url: string
  is_admin: boolean
}

export function getToken(): string {
  if (typeof window === "undefined") return ""
  return window.localStorage.getItem(TOKEN_KEY) || ""
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY)
}

function base64ToUtf8(value: string): string {
  const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"))
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/**
 * Разобрать `#tgAuthResult=...` из редиректа Telegram.
 *
 * Формат зависит от потока: Login Widget отдаёт percent-encoded JSON, а
 * OAuth-редирект (oauth.telegram.org) — base64url(JSON). Раньше здесь был
 * только decodeURIComponent, из-за чего OAuth-возврат всегда падал с
 * «Некорректные данные авторизации». Пробуем все варианты по очереди.
 */
export function parseTgAuthResult(raw: string): Record<string, unknown> | null {
  const attempts: Array<() => unknown> = [
    () => JSON.parse(raw),
    () => JSON.parse(decodeURIComponent(raw)),
    () => JSON.parse(base64ToUtf8(raw)),
    () => JSON.parse(decodeURIComponent(base64ToUtf8(raw))),
  ]
  for (const attempt of attempts) {
    try {
      const value = attempt()
      if (value && typeof value === "object" && !Array.isArray(value)) {
        return value as Record<string, unknown>
      }
    } catch {
      // пробуем следующий вариант
    }
  }
  return null
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) headers["Authorization"] = `Bearer ${token}`
  if (options.body) headers["Content-Type"] = "application/json"

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    let detail = "Ошибка запроса"
    try {
      const err = await res.json()
      if (err.detail) detail = typeof err.detail === "string" ? err.detail : err.detail[0]?.msg || detail
    } catch {}
    throw new Error(detail)
  }
  return res.json()
}

export function register(email: string, password: string, ref?: string) {
  return request<{ ok: boolean; message: string }>("/api/register", {
    method: "POST",
    body: JSON.stringify({ email, password, ref: ref || undefined }),
  })
}

export function verifyEmail(email: string, code: string) {
  return request<{ token: string; user: User }>("/api/verify-email", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  })
}

export function resendCode(email: string) {
  return request<{ ok: boolean; message: string }>("/api/resend-code", {
    method: "POST",
    body: JSON.stringify({ email }),
  })
}

export function telegramAuth(authData: Record<string, unknown>, ref?: string) {
  return request<{ token: string; user: User }>("/api/telegram-auth", {
    method: "POST",
    body: JSON.stringify({ auth_data: authData, ref: ref || undefined }),
  })
}

export function login(email: string, password: string) {
  return request<{ token: string; user: User }>("/api/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

export function me() {
  return request<User>("/api/me")
}

export function logout() {
  return request<{ ok: boolean }>("/api/logout", { method: "POST" })
}

export function linkTelegram(authData: Record<string, unknown>) {
  return request<User>("/api/link-telegram", {
    method: "POST",
    body: JSON.stringify({ auth_data: authData }),
  })
}

export function miniAppAuth(initData: string) {
  return request<{ token: string; user: User }>("/api/miniapp-auth", {
    method: "POST",
    body: JSON.stringify({ init_data: initData }),
  })
}

export function vkMiniAppAuth(launchParams: string) {
  return request<{ token: string; user: User }>("/api/vk-auth", {
    method: "POST",
    body: JSON.stringify({ launch_params: launchParams }),
  })
}

export function vkLinkAccount(launchParams: string, email: string, password: string) {
  return request<{ token: string; user: User }>("/api/vk-link-account", {
    method: "POST",
    body: JSON.stringify({ launch_params: launchParams, email, password }),
  })
}

export function miniAppLink(initData: string, email: string, password: string) {
  return request<{ token: string; user: User }>("/api/miniapp-link", {
    method: "POST",
    body: JSON.stringify({ init_data: initData, email, password }),
  })
}

export function miniAppRegister(initData: string, email: string, password: string) {
  return request<{ token: string; user: User }>("/api/miniapp-register", {
    method: "POST",
    body: JSON.stringify({ init_data: initData, email, password }),
  })
}
