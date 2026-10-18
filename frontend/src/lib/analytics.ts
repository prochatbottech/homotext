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

/** Заморозка Яндекс.Метрики: код остаётся на месте, отправки нет. */
export const METRICA_ENABLED = false

/** Номер счётчика Метрики. Нужен только при METRICA_ENABLED = true. */
export const YM_COUNTER_ID = (process.env.NEXT_PUBLIC_YM_COUNTER_ID || "").trim()

/** Опции init Метрики. `webvisor: true` обязателен — запись действий посетителя. */
export const YM_INIT_OPTIONS = {
  clickmap: true,
  trackLinks: true,
  accurateTrackBounce: true,
  webvisor: true,
} as const

/** Имена событий GA4. Совпадают с прежними именами целей Метрики. */
export const GA_EVENT_HUMANIZE = "humanize_click"
export const GA_EVENT_PAY = "pay_click"

type GtagFn = (
  command: "event",
  name: string,
  params?: Record<string, unknown>
) => void
type YmFn = (id: number, method: string, ...args: unknown[]) => void

/**
 * Отправить событие. Основной канал — GA4, Метрика вызывается только если её
 * разморозили. Молчит в SSR и никогда не бросает: аналитика не должна ломать
 * интерфейс и не должна мешать оплате или обработке текста.
 */
export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined") return

  const w = window as unknown as {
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
