/**
 * Аналитика сайта: GA4 — рабочий канал, Яндекс.Метрика — заморожена.
 *
 * Идентификатор GA4 публичный (он всё равно уезжает в браузер), поэтому вшит по
 * умолчанию и переопределяется NEXT_PUBLIC_GA_ID на сборке.
 *
 * Метрику НЕ удаляем: её серверы недоступны. `METRICA_ENABLED = false` выключает
 * и init-сниппет в layout, и отправку целей; чтобы вернуть — поставить true,
 * задать NEXT_PUBLIC_YM_COUNTER_ID и пересобрать фронт (один коммит).
 */

export const GA_MEASUREMENT_ID = (
  process.env.NEXT_PUBLIC_GA_ID || "G-877830MVVZ"
).trim()

/** Заморозка Яндекс.Метрики снята 21.10.2026: серверы Яндекса снова отвечают. */
export const METRICA_ENABLED = true

/** Номер счётчика Метрики. Переопределяется NEXT_PUBLIC_YM_COUNTER_ID. */
export const YM_COUNTER_ID = (
  process.env.NEXT_PUBLIC_YM_COUNTER_ID || "113723337"
).trim()

/**
 * Опции init Метрики. `webvisor` — запись действий посетителя, `ssr` — сообщает
 * счётчику, что страница отрендерена на сервере (иначе Вебвизор путает
 * повторные загрузки одного URL).
 */
export const YM_INIT_OPTIONS = {
  ssr: true,
  clickmap: true,
  trackLinks: true,
  accurateTrackBounce: true,
  webvisor: true,
} as const

/**
 * Событие «пользователь изменил решение по cookie». Его слушает компонент
 * Metrica: у Метрики нет режима согласия, как у GA4, поэтому тег подключается
 * только после согласия — через это событие, а не при загрузке страницы.
 */
export const CONSENT_EVENT = "homotext:consent"

/** Имена событий GA4. Совпадают с прежними именами целей Метрики. */
export const GA_EVENT_HUMANIZE = "humanize_click"
export const GA_EVENT_PAY = "pay_click"

/**
 * Ключ localStorage с выбором пользователя в cookie-баннере:
 * "accepted" | "declined". Читается и баннером, и Consent Mode.
 */
export const CONSENT_KEY = "homotext_cookie_consent"

export type ConsentChoice = "accepted" | "declined"

/** Сигналы Consent Mode v2, когда пользователь разрешил статистику. */
const CONSENT_GRANTED = {
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
  analytics_storage: "granted",
} as const

/** Сигналы по умолчанию: до выбора пользователя всё запрещено. */
const CONSENT_DENIED = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const

/**
 * Начальное согласие для inline-скрипта в layout. Ставится ДО `gtag('config')`,
 * поэтому в режиме advanced Google не пишет cookie, пока пользователь не
 * согласился, но продолжает слать обезличенные пинги (конверсии не теряются).
 * `wait_for_update` даёт вернувшемуся пользователю 500 мс, чтобы применить
 * сохранённый выбор до отправки первого хита.
 */
export const GA_CONSENT_DEFAULTS = { ...CONSENT_DENIED, wait_for_update: 500 }

type GtagFn = (command: string, ...args: unknown[]) => void
type YmFn = (id: number, method: string, ...args: unknown[]) => void

/** Выбор пользователя из localStorage. null — ещё не выбрано. */
export function readConsentChoice(): ConsentChoice | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY)
    return raw === "accepted" || raw === "declined" ? raw : null
  } catch {
    return null
  }
}

function zone() {
  const w = window as unknown as { gtag?: GtagFn; dataLayer?: unknown[] }
  return w
}

/**
 * Применить согласие: `gtag('consent','update', …)`. Вызывается из баннера при
 * выборе и при загрузке страницы (если выбор уже сохранён).
 */
export function applyConsent(choice: ConsentChoice): void {
  if (typeof window === "undefined") return
  const w = zone()
  const signals = choice === "accepted" ? CONSENT_GRANTED : CONSENT_DENIED
  if (typeof w.gtag === "function") {
    w.gtag("consent", "update", signals)
  } else {
    // gtag.js ещё не загрузился — команда в том же формате встанет в очередь.
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push(["consent", "update", signals])
  }
  // Метрика не умеет режим согласия: её тег подключается только по этому
  // событию, поэтому сигналим о решении явно.
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }))
}

/**
 * Отправить событие. Основной канал — GA4, Метрика вызывается только если её
 * разморозили. Молчит в SSR и никогда не бросает: аналитика не должна ломать
 * интерфейс и не должна мешать оплате или обработке текста.
 */
export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined") return

  const w = zone() as unknown as {
    gtag?: GtagFn
    dataLayer?: unknown[]
    ym?: YmFn
  }

  if (typeof w.gtag === "function") {
    w.gtag("event", name, params)
  } else {
    // gtag.js ещё не загрузился (или его заблокил блокировщик) — кладём команду
    // в dataLayer в том же формате: Google обработает её при подключении.
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push(["event", name, params])
  }

  if (METRICA_ENABLED && YM_COUNTER_ID && typeof w.ym === "function") {
    w.ym(Number(YM_COUNTER_ID), "reachGoal", name, params)
  }
}
