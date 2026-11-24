import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo"
import { COMPETITORS } from "@/lib/alternatives"
import { DEFAULT_LOCALE, isLocale, localePath, t, type Locale } from "@/lib/i18n"

export const dynamic = "force-static"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return buildMetadata(
    locale,
    "/alternatives",
    t(locale, "alternatives.title"),
    t(locale, "alternatives.subtitle")
  )
}

export default async function AlternativesIndex({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-10 sm:pb-12 text-center">
        <h1 className="max-w-4xl text-3xl sm:text-5xl font-serif font-semibold tracking-tight text-ink">
          {t(locale, "alternatives.title")}
        </h1>
        <p className="mt-4 max-w-2xl text-sm sm:text-lg text-ink-soft leading-relaxed">
          {t(locale, "alternatives.subtitle")}
        </p>
      </header>

      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-24">
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 w-full max-w-5xl">
          {COMPETITORS.map((c) => {
            const content = c.content[locale]
            return (
              <a
                key={c.slug}
                href={localePath(locale, `/alternatives/${c.slug}`)}
                className="rounded-none border border-line bg-surface p-5 sm:p-6 hover:border-clay-border transition-colors flex flex-col"
              >
                <h2 className="text-base sm:text-lg font-serif font-semibold text-ink">
                  {c.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {content.subtitle}
                </p>
                <span className="mt-4 text-sm font-semibold text-clay-text">
                  {content.cta} →
                </span>
              </a>
            )
          })}
        </div>
      </section>
    </div>
  )
}
