"use client"

import { createContext, useContext, useEffect, useMemo } from "react"
import {
  DEFAULT_LOCALE,
  Locale,
  TranslationKey,
  formatNumber,
  isLocale,
  localePath,
  stripLocale,
  t as translate,
} from "@/lib/i18n"

export const BRAND = "HomoText"

type I18n = {
  locale: Locale
  /** Перевод по ключу: `t("header.login")` или `t("demo.elapsed", { n: 3 })`. */
  t: (key: TranslationKey, params?: Record<string, string | number>) => string
  /** Ссылка внутри текущей локали: `href("/privacy")` → `/en/privacy` на английской ветке. */
  href: (path: string) => string
  /** Число по правилам локали: 12 480 / 12,480. */
  n: (value: number) => string
  /** Цена с валютой локали: `490₽` для ru, `$9` для остальных. */
  money: (value: number) => string
}

const LocaleContext = createContext<I18n | null>(null)

/** Русская ветка платит в рублях, международные — в долларах. */
export function currencyFor(locale: Locale): "RUB" | "USD" {
  return locale === DEFAULT_LOCALE ? "RUB" : "USD"
}

function formatMoney(locale: Locale, value: number): string {
  const amount = formatNumber(locale, value)
  return locale === DEFAULT_LOCALE ? `${amount}₽` : `$${amount}`
}

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  const value = useMemo<I18n>(
    () => ({
      locale,
      t: (key, params) => translate(locale, key, params),
      href: (path) => localePath(locale, path),
      n: (value) => formatNumber(locale, value),
      money: (value) => formatMoney(locale, value),
    }),
    [locale]
  )
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

/**
 * Хук локали. Вне провайдера отдаёт русский — это осознанный фолбэк, чтобы
 * компонент, отрендеренный без обёртки, не падал, а показывал исходный язык.
 */
export function useI18n(): I18n {
  const ctx = useContext(LocaleContext)
  if (ctx) return ctx
  return {
    locale: DEFAULT_LOCALE,
    t: (key, params) => translate(DEFAULT_LOCALE, key, params),
    href: (path) => localePath(DEFAULT_LOCALE, path),
    n: (value) => formatNumber(DEFAULT_LOCALE, value),
    money: (value) => formatMoney(DEFAULT_LOCALE, value),
  }
}

export function useT() {
  return useI18n().t
}

/**
 * Платёжный сервис возвращает покупателя на один адрес из кабинета (русская
 * ветка). Если посетитель выбрал другой язык — уводим его на свою ветку.
 * Robokassa требует, чтобы GET-адреса были без параметров, поэтому различие
 * success/fail задаётся путём, а не query.
 */
export function useLocaleRedirect(): void {
  const { locale } = useI18n()
  useEffect(() => {
    if (locale !== DEFAULT_LOCALE) return
    const match = document.cookie.match(/(?:^|;\s*)lang=([a-z]{2})/)
    const lang = match?.[1] ?? ""
    if (isLocale(lang) && lang !== DEFAULT_LOCALE) {
      const rest = stripLocale(window.location.pathname)
      window.location.replace(localePath(lang, rest))
    }
  }, [locale])
}

export function useHref() {
  return useI18n().href
}

/**
 * Рендер строки с подстановкой {brand} акцентным цветом.
 * Нужен там, где перевод содержит название продукта внутри фразы.
 */
export function Branded({ text }: { text: string }) {
  const parts = text.split("{brand}")
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <span className="text-accent">{BRAND}</span>}
          {part}
        </span>
      ))}
    </>
  )
}
