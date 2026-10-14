/**
 * Аналитика: Яндекс.Метрика.
 *
 * Номер счётчика приходит из NEXT_PUBLIC_YM_COUNTER_ID. При статическом экспорте
 * Next вшивает NEXT_PUBLIC_* в бандл НА СБОРКЕ, поэтому включение счётчика —
 * это задать переменную и пересобрать (код менять не нужно). Пока переменная
 * пуста, код счётчика не рендерится, а вызовы целей ничего не делают.
 */
export const YM_COUNTER_ID = (process.env.NEXT_PUBLIC_YM_COUNTER_ID || "").trim()

/** Опции init. `webvisor: true` обязателен — запись действий посетителя. */
export const YM_INIT_OPTIONS = {
  clickmap: true,
  trackLinks: true,
  accurateTrackBounce: true,
  webvisor: true,
} as const

/** Цель: нажатие «Очеловечить» в демо-блоке. */
export const YM_GOAL_HUMANIZE = "humanize_click"
/** Цель: клик по кнопке оплаты в тарифах. */
export const YM_GOAL_PAY = "pay_click"

type YmFn = (id: number, method: string, ...args: unknown[]) => void

/**
 * Отправить цель Метрики. Молчит, если счётчик не подключён или ещё не загрузился:
 * цель не должна ломать интерфейс и не должна падать в SSR.
 */
export function reachGoal(goal: string, params?: Record<string, unknown>): void {
  if (!YM_COUNTER_ID || typeof window === "undefined") return
  const ym = (window as unknown as { ym?: YmFn }).ym
  if (typeof ym !== "function") return
  ym(Number(YM_COUNTER_ID), "reachGoal", goal, params)
}
