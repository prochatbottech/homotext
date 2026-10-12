"use client"

import { createContext, useContext, useMemo } from "react"
import {
  DEFAULT_LOCALE,
  Locale,
  TranslationKey,
  formatNumber,
  localePath,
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
}

const LocaleContext = createContext<I18n | null>(null)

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
  }
}

export function useT() {
  return useI18n().t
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
