import { DEFAULT_LOCALE, type Locale, type TranslationKey } from "@/lib/i18n"

export type PackDef = {
  id: string
  nameKey: TranslationKey
  tokens: number
  /** Цена в валюте локали: ₽ для ru, $ для en/es/pt. */
  price: number
  /** Рекуррент только на русской ветке (ЮKassa); за рубежом — разовый платёж. */
  recurring: boolean
}

export const MONTH_TOKENS = 100_000

/**
 * Русская ветка платит рублями через ЮKassa (подписка с автопродлением),
 * международные — долларами через Robokassa, разовым платежом.
 */
export function isInternational(locale: Locale): boolean {
  return locale !== DEFAULT_LOCALE
}

/** Основной тариф: на ru — подписка Pro, за рубежом — доступ на месяц без продления. */
export function proPack(locale: Locale): PackDef {
  const intl = isInternational(locale)
  return {
    id: "pro",
    nameKey: intl ? "pricing.pack.month" : "pricing.pack.pro",
    tokens: MONTH_TOKENS,
    price: intl ? 9 : 490,
    recurring: !intl,
  }
}

export function extraPacks(locale: Locale): PackDef[] {
  const [s, m, l] = isInternational(locale) ? [5, 9, 18] : [290, 490, 990]
  return [
    { id: "pack_s", nameKey: "pricing.pack.s", tokens: 50_000, price: s, recurring: false },
    { id: "pack_m", nameKey: "pricing.pack.m", tokens: 100_000, price: m, recurring: false },
    { id: "pack_l", nameKey: "pricing.pack.l", tokens: 250_000, price: l, recurring: false },
  ]
}
