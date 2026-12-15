import { DEFAULT_LOCALE, type Locale, type TranslationKey } from "@/lib/i18n"

export type PackDef = {
  id: string
  nameKey: TranslationKey
  tokens: number
  /** Цена в валюте локали: ₽ для ru, $ для en/es/pt. */
  price: number
}

export const MONTH_TOKENS = 100_000

/**
 * Русская ветка платит рублями через ЮKassa, международные — долларами
 * через Robokassa. Везде это разовый платёж за 30 дней доступа.
 */
export function isInternational(locale: Locale): boolean {
  return locale !== DEFAULT_LOCALE
}

/** Основной тариф: доступ Pro на 30 дней (разовый платёж, без автопродления). */
export function proPack(locale: Locale): PackDef {
  const intl = isInternational(locale)
  return {
    id: "pro",
    nameKey: intl ? "pricing.pack.month" : "pricing.pack.pro",
    tokens: MONTH_TOKENS,
    price: intl ? 9 : 490,
  }
}

export function extraPacks(locale: Locale): PackDef[] {
  const [s, m, l] = isInternational(locale) ? [5, 9, 18] : [290, 490, 990]
  return [
    { id: "pack_s", nameKey: "pricing.pack.s", tokens: 50_000, price: s },
    { id: "pack_m", nameKey: "pricing.pack.m", tokens: 100_000, price: m },
    { id: "pack_l", nameKey: "pricing.pack.l", tokens: 250_000, price: l },
  ]
}
