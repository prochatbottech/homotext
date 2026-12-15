import { getToken } from "./auth"

// Прод: пустая строка → запросы на тот же домен (Nginx проксирует /api)
// Локально: NEXT_PUBLIC_API_URL=http://localhost:8000
const API_BASE = process.env.NEXT_PUBLIC_API_URL || ""

function nonJsonErrorMessage(status: number): string {
  if (status === 504 || status === 502 || status === 503) {
    return "Сервис не ответил вовремя — попробуйте ещё раз. Обработка длинного текста занимает время."
  }
  return "Сервер вернул неожиданный ответ. Попробуйте ещё раз."
}

/**
 * Разобрать тело ответа как JSON. Если пришёл не JSON (например, nginx отдал
 * HTML-страницу 504/502 при таймауте) — понятная ошибка вместо
 * «Unexpected token '<', "<html>…" is not valid JSON».
 */
function parseJsonText<T>(raw: string, status: number): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    throw new Error(nonJsonErrorMessage(status))
  }
}

/** Достать detail из тела ошибки; не-JSON → понятное сообщение. */
function errorDetail(raw: string, status: number): string {
  try {
    return (JSON.parse(raw) as HumanizeError).detail || ""
  } catch {
    return nonJsonErrorMessage(status)
  }
}

export type HumanizeResponse = {
  humanized: string
  changes_made: number
  tokens_used: number
  free_remaining: number | null
  tokens_balance: number | null
}

/** Инструменты текстовой студии. humanize — единственный с бесплатным тиром. */
export const TOOL_IDS = [
  "humanize",
  "paraphrase",
  "summarize",
  "expand",
  "generate",
  "detect",
  "grammar",
] as const
export type ToolId = (typeof TOOL_IDS)[number]

export type ToolResponse = HumanizeResponse & {
  tool: ToolId
  changes?: { from: string; to: string; alternatives?: string[] }[] | null
  score?: number | null
  reasons?: string[] | null
  issues?: { from: string; to: string; reason?: string }[] | null
}

export type HumanizeError = {
  detail: string
}

export type TokenPack = {
  name: string
  tokens: number
  price: number
}

function authHeaders(): Record<string, string> {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/**
 * Ключи стилей очеловечивания. Подписи берутся из i18n по ключу
 * `demo.style.<key>` — в самом API никакого текста быть не должно.
 * Порядок здесь задаёт порядок кнопок в интерфейсе.
 */
export const HUMANIZE_STYLES = [
  "infostyle",
  "commercial",
  "business",
  "seo",
  "academic",
  "student",
  "comments",
  "school",
  "youth",
] as const
export type HumanizeStyle = (typeof HUMANIZE_STYLES)[number]

/** Дисциплины для стилометрических правил (только академическая семья стилей). */
export const DISCIPLINES = [
  "law",
  "economics",
  "tech_it",
  "medicine",
  "humanities",
  "natural_sciences",
] as const
export type Discipline = (typeof DISCIPLINES)[number]

/** Стили, для которых имеет смысл выбор дисциплины. */
export const ACADEMIC_STYLE_KEYS: readonly string[] = ["academic", "student", "school"]

/** Запустить инструмент текстовой студии (один endpoint, параметр `tool`). */
export async function runTool(
  tool: ToolId,
  payload: {
    text: string
    style?: string
    extraInstruction?: string
    topic?: string
    discipline?: string
  }
): Promise<ToolResponse> {
  const res = await fetch(`${API_BASE}/api/humanize`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({
      text: payload.text,
      style: payload.style || "student",
      extra_instruction: payload.extraInstruction || undefined,
      tool,
      topic: payload.topic || undefined,
      discipline: payload.discipline || undefined,
    }),
  })

  const raw = await res.text()
  if (!res.ok) {
    const error = new Error(errorDetail(raw, res.status) || "Something went wrong") as Error & {
      status?: number
    }
    error.status = res.status
    throw error
  }

  return parseJsonText<ToolResponse>(raw, res.status)
}

export async function humanizeText(
  text: string,
  style: string = "student",
  extraInstruction?: string
): Promise<HumanizeResponse> {
  return runTool("humanize", { text, style, extraInstruction })
}

/**
 * Анонимная обработка (teaser/gate): результат моделью не отдаётся, только
 * preview_id. Сам текст вернёт revealPreview уже после входа.
 */
export async function humanizePreview(
  text: string,
  style: string = "student",
  extraInstruction?: string,
  discipline?: string
): Promise<{ preview_id: string; snippet?: string }> {
  const res = await fetch(`${API_BASE}/api/humanize-preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      style,
      extra_instruction: extraInstruction || undefined,
      discipline: discipline || undefined,
    }),
  })

  const raw = await res.text()
  if (!res.ok) {
    const error = new Error(errorDetail(raw, res.status) || "Something went wrong") as Error & {
      status?: number
    }
    error.status = res.status
    throw error
  }

  return parseJsonText<{ preview_id: string; snippet?: string }>(raw, res.status)
}

/** Раскрыть анонимный результат после входа, списав 1 бесплатную попытку. */
export async function revealPreview(previewId: string): Promise<HumanizeResponse> {
  const res = await fetch(`${API_BASE}/api/reveal-preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ preview_id: previewId }),
  })

  const raw = await res.text()
  if (!res.ok) {
    const error = new Error(errorDetail(raw, res.status) || "Something went wrong") as Error & {
      status?: number
    }
    error.status = res.status
    throw error
  }

  return parseJsonText<HumanizeResponse>(raw, res.status)
}

export async function fetchPacks(): Promise<Record<string, TokenPack>> {
  const res = await fetch(`${API_BASE}/api/packs`)
  return res.json()
}

export type SubscriptionStatus = {
  status: string
  tokens_balance: number
  expires_at: string | null
  has_card: boolean
  /** Идёт ли оплаченный период подписки прямо сейчас. */
  active: boolean
  /** Можно ли тратить токены и открывать платные инструменты (Pro или наследие). */
  pro_access: boolean
  /** Включено ли автосписание (после отмены — false, доступ при этом сохраняется). */
  auto_renew: boolean
  /** Норма токенов подписки. */
  limit: number
  /** Сколько токенов израсходовано всего. */
  spent: number
  /** Сколько бесплатных попыток ещё осталось. */
  free_remaining: number
  /** Сколько знаков можно обработать за раз следующей попыткой. */
  text_limit: number
  /** Бесплатные попытки недоступны, пока не привязан Telegram или Яндекс. */
  free_requires_login: boolean
}

export async function createPayment(
  packId: string,
  currency: "RUB" | "USD" = "RUB",
  culture: string = "ru"
): Promise<string> {
  // Возвращаемся на страницу /pay в языке пользователя: на русской ветке это
  // /pay, на остальных — /en/pay и т.д. Robokassa сама допишет к адресу свои
  // параметры, поэтому query не добавляем.
  const prefix = culture === "ru" ? "" : `/${culture}`
  const returnUrl = `${window.location.origin}${prefix}/pay`

  const res = await fetch(`${API_BASE}/api/create-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({
      pack: packId,
      return_url: returnUrl,
      currency,
      culture,
    }),
  })

  if (!res.ok) {
    // 500 от сервера приходит как plain-text "Internal Server Error" —
    // res.json() на нём падает в WebKit («The string did not match the
    // expected pattern»), поэтому разбираем тело защищённо.
    const raw = await res.text()
    let detail = ""
    try {
      detail = (JSON.parse(raw) as HumanizeError).detail || ""
    } catch {}
    throw new Error(detail || "Платёжный сервис недоступен. Попробуйте позже.")
  }

  const data = await res.json()
  if (!data?.payment_url) {
    throw new Error("Платёжный сервис не вернул ссылку на оплату. Попробуйте позже.")
  }
  return data.payment_url
}

export async function fetchSubscriptionStatus(): Promise<SubscriptionStatus> {
  const res = await fetch(`${API_BASE}/api/subscription-status`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error("Не удалось получить статус доступа")
  return res.json()
}

export type ApiKeyInfo = { prefix: string | null }
export type ApiKeyCreated = { key: string; prefix: string }

export async function fetchApiKey(): Promise<ApiKeyInfo> {
  const res = await fetch(`${API_BASE}/api/key`, { headers: authHeaders() })
  if (!res.ok) throw new Error("Не удалось получить API-ключ")
  return res.json()
}

export async function createApiKey(): Promise<ApiKeyCreated> {
  const res = await fetch(`${API_BASE}/api/key`, {
    method: "POST",
    headers: authHeaders(),
  })
  if (!res.ok) {
    const err = (await res.json()) as HumanizeError
    throw new Error(err.detail || "Не удалось создать ключ")
  }
  return res.json()
}

export async function deleteApiKey(): Promise<void> {
  const res = await fetch(`${API_BASE}/api/key`, {
    method: "DELETE",
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error("Не удалось удалить ключ")
}
