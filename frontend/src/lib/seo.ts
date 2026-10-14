import type { Metadata } from "next"
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/i18n"

export const SITE_URL = "https://homotext.ru"

/**
 * Публичный (канонический) путь. Русская локаль живёт на корне, остальные —
 * с префиксом: ru -> "/privacy", en -> "/en/privacy".
 */
export function publicPath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`
  return locale === DEFAULT_LOCALE ? clean || "/" : `/${locale}${clean}`
}

/**
 * Метатеги страницы.
 *
 * `localized: true` (по умолчанию) — страница действительно переведена:
 * ставим canonical + hreflang по всем локалям (главная).
 *
 * `localized: false` — контент существует только на русском (оферта, политика,
 * реквизиты): canonical всегда на русскую версию, а en/es/pt получают noindex,
 * иначе одинаковый русский контент под разными hreflang будет считаться дублем.
 */
export function buildMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  opts?: { noindex?: boolean; localized?: boolean }
): Metadata {
  const localized = opts?.localized !== false
  const canonical = `${SITE_URL}${publicPath(localized ? locale : DEFAULT_LOCALE, path)}`

  const metadata: Metadata = {
    title,
    description,
    alternates: { canonical },
  }

  if (localized) {
    const languages: Record<string, string> = {}
    for (const l of LOCALES) {
      languages[l] = `${SITE_URL}${publicPath(l, path)}`
    }
    languages["x-default"] = `${SITE_URL}${publicPath(DEFAULT_LOCALE, path)}`
    metadata.alternates = { canonical, languages }
  } else if (locale !== DEFAULT_LOCALE) {
    metadata.robots = { index: false, follow: false }
  }

  if (opts?.noindex) {
    metadata.robots = { index: false, follow: false }
  }

  return metadata
}
