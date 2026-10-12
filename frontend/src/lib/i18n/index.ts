/**
 * Ядро локализации.
 *
 * Ключевой принцип: `ru.ts` — источник истины. Остальные словари типизированы
 * как `typeof ru`, поэтому ЗАБЫТЫЙ ПЕРЕВОД СТАНОВИТСЯ ОШИБКОЙ КОМПИЛЯЦИИ,
 * а не молчаливым русским текстом в английском интерфейсе.
 *
 * URL: русский живёт на `/` (эти адреса уже проиндексированы), остальные —
 * на `/en/`, `/es/`, `/pt/`.
 */
import ru from "./locales/ru"
import en from "./locales/en"
import es from "./locales/es"
import pt from "./locales/pt"

export const LOCALES = ["ru", "en", "es", "pt"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "ru"

/** Все ключи словаря. Опечатка в ключе не скомпилируется. */
export type TranslationKey = keyof typeof ru
/** Любой словарь обязан содержать ровно эти ключи. */
export type Dictionary = typeof ru

const DICTS: Record<Locale, Dictionary> = { ru, en, es, pt }

/** Тег для Intl.NumberFormat / Intl.DateTimeFormat. */
export const INTL_TAG: Record<Locale, string> = {
  ru: "ru-RU",
  en: "en-US",
  es: "es-ES",
  pt: "pt-BR",
}

/** Названия языков в переключателе — всегда на самом языке. */
export const LOCALE_LABEL: Record<Locale, string> = {
  ru: "RU",
  en: "EN",
  es: "ES",
  pt: "PT",
}

export const LOCALE_COOKIE = "lang"
/**
 * Префикс локали в пути. `ru` здесь тоже нужен: статический экспорт кладёт
 * русские страницы во внутренние пути `/ru`, `/ru/privacy`, хотя канонически
 * они отдаются с корня (`/`, `/privacy`). Без `ru` в этом списке stripLocale
 * не срезал бы префикс, и переключатель на русской странице вёл бы на `/en/ru`.
 */
const LOCALE_PREFIX = /^\/(ru|en|es|pt)(?=\/|$)/

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value)
}

/**
 * Перевод по ключу. Поддерживает подстановку `{name}`.
 * Если ключа нет в словаре локали — падаем на русский, а не показываем ключ.
 */
export function t(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  const dict = DICTS[locale] ?? DICTS[DEFAULT_LOCALE]
  const raw = dict[key] ?? DICTS[DEFAULT_LOCALE][key] ?? key
  if (!params) return raw
  return raw.replace(/\{(\w+)\}/g, (_, name: string) =>
    name in params ? String(params[name]) : `{${name}}`
  )
}

export function formatNumber(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL_TAG[locale]).format(value)
}

/**
 * Убрать языковой префикс: "/en/privacy" → "/privacy", "/en" → "/".
 * Нужно, чтобы ссылки внутри страницы оставались в текущей локали.
 */
export function stripLocale(pathname: string): string {
  if (!pathname) return "/"
  const match = pathname.match(LOCALE_PREFIX)
  if (!match) return pathname
  const rest = pathname.slice(match[0].length)
  return rest.startsWith("/") ? rest : `/${rest}`
}

/**
 * Собрать путь для локали: ("en", "/privacy") → "/en/privacy",
 * ("ru", "/en/privacy") → "/privacy".
 */
export function localePath(locale: Locale, pathname: string): string {
  const clean = stripLocale(pathname)
  if (locale === DEFAULT_LOCALE) return clean
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`
}

/** Локаль из пути (серверная часть, без доступа к window). */
export function localeFromPath(pathname: string): Locale {
  const match = pathname.match(LOCALE_PREFIX)
  return isLocale(match?.[1]) ? match[1] : DEFAULT_LOCALE
}

/** Запомнить выбор пользователя. Именно cookie читает nginx для редиректа. */
export function setLocaleCookie(locale: Locale): void {
  if (typeof document === "undefined") return
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`
}

/**
 * Язык, который предпочитает браузер. Используется как подсказка на клиенте:
 * основной редирект делает nginx, но при клиентской навигации это пригодится.
 */
export function preferredLocale(): Locale {
  if (typeof navigator === "undefined") return DEFAULT_LOCALE
  const list = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const raw of list) {
    const code = (raw || "").toLowerCase().split("-")[0]
    if (isLocale(code)) return code
  }
  return DEFAULT_LOCALE
}
