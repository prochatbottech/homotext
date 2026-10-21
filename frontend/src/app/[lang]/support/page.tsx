import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, localePath, t, type Locale } from "@/lib/i18n"

/**
 * Поддержка (/support). Страница нужна как публичный канал связи: Chrome Web
 * Store требует «Support URL», который открывается без авторизации и содержит
 * рабочие контакты. Здесь же — как удалить аккаунт: этого ждут и в Data safety.
 *
 * Контакты вынесены в константы: одни и те же значения уходят в листинг
 * магазина, в письма и в бота — расхождение здесь дорого стоит.
 */
const SUPPORT_TELEGRAM = "https://t.me/homotext_support"
const SUPPORT_EMAIL = "svjatoslav0312@gmail.com"

/** Пункты «Частых обращений» — пары ключей словаря. */
const FAQ = [1, 2, 3, 4] as const

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return buildMetadata(
    locale,
    "/support",
    t(locale, "meta.support.title"),
    t(locale, "meta.support.description")
  )
}

export default async function SupportPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE

  return (
    <>
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-10 sm:pb-12 text-center">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
          {t(locale, "support.title")}
        </h1>
        <p className="mt-4 max-w-2xl text-sm sm:text-base text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {t(locale, "support.intro")}
        </p>
      </header>

      {/* Каналы связи */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 w-full max-w-3xl">
          <a
            href={SUPPORT_TELEGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 hover:border-accent-border transition-colors"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
              {t(locale, "support.tgLabel")}
            </span>
            <p className="mt-1 text-lg font-bold text-accent-text">
              {t(locale, "support.tgValue")}
            </p>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {t(locale, "support.tgNote")}
            </p>
          </a>

          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 hover:border-accent-border transition-colors"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
              {t(locale, "support.emailLabel")}
            </span>
            <p className="mt-1 text-lg font-bold break-all text-zinc-900 dark:text-zinc-100">
              {t(locale, "support.emailValue")}
            </p>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {t(locale, "support.emailNote")}
            </p>
          </a>
        </div>
      </section>

      {/* Частые обращения */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-8 sm:mb-10">
          {t(locale, "support.faqTitle")}
        </h2>
        <div className="w-full max-w-3xl space-y-5 sm:space-y-6">
          {FAQ.map((n) => (
            <article
              key={n}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6"
            >
              <h3 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {t(locale, `support.f${n}q`)}
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {t(locale, `support.f${n}a`)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Персональные данные */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="w-full max-w-3xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 text-center">
          <h2 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {t(locale, "support.dataTitle")}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {t(locale, "support.dataText")}
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 flex-wrap text-[11px] sm:text-xs text-zinc-400 dark:text-zinc-500">
            <a
              href={localePath(locale, "/privacy")}
              className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              {t(locale, "support.privacy")}
            </a>
            <a
              href={localePath(locale, "/oferta")}
              className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              {t(locale, "support.oferta")}
            </a>
          </div>
        </div>
      </section>

      <footer className="mt-auto py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <a
          href={localePath(locale, "/")}
          className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        >
          {t(locale, "support.back")}
        </a>
      </footer>
    </>
  )
}
