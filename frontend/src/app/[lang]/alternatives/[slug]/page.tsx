import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Faq from "@/components/Faq"
import HumanizeDemo from "@/components/HumanizeDemo"
import { buildMetadata, faqJsonLd } from "@/lib/seo"
import { COMPETITORS, getCompetitor } from "@/lib/alternatives"
import { DEFAULT_LOCALE, LOCALES, isLocale, localePath, t, type Locale } from "@/lib/i18n"

export const dynamic = "force-static"

/**
 * Страница-сравнение «HomoText vs Конкурент» (programmatic SEO, BOFU).
 * Контент из lib/alternatives.ts, демо и FAQ переиспользуются из общих компонентов.
 */
export function generateStaticParams() {
  return COMPETITORS.flatMap((c) => LOCALES.map((lang) => ({ lang, slug: c.slug })))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}): Promise<Metadata> {
  const { lang, slug } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const comp = getCompetitor(slug)
  if (!comp) return {}
  const c = comp.content[locale]
  return buildMetadata(locale, `/alternatives/${slug}`, c.metaTitle, c.metaDescription)
}

export default async function AlternativePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  const { lang, slug } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const comp = getCompetitor(slug)
  if (!comp) notFound()
  const c = comp.content[locale]

  const others = COMPETITORS.filter((x) => x.slug !== slug)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(locale, `/alternatives/${slug}`, c.faq)),
        }}
      />

      <div className="flex flex-col min-h-screen">
        {/* Hero */}
        <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-10 sm:pb-12 text-center">
          <h1 className="max-w-4xl text-3xl sm:text-5xl font-serif font-semibold tracking-tight text-ink leading-[1.1]">
            {c.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-lg text-ink-soft leading-relaxed">
            {c.subtitle}
          </p>
          <a
            href="#demo"
            className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm sm:text-base hover:bg-ink-hover transition-colors min-h-[48px]"
          >
            {c.cta}
          </a>
        </header>

        {/* Интерактивное демо (Aha-момент) */}
        <section
          id="demo"
          className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20 scroll-mt-4"
        >
          <HumanizeDemo placeholder={c.demoPlaceholder} source={`alternatives/${slug}`} />
        </section>

        {/* Сравнительная матрица (Kill Box) */}
        <section className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20">
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink text-center mb-6 sm:mb-8 max-w-3xl">
            {t(locale, "alternatives.compareTitle", { name: comp.name })}
          </h2>
          <div className="w-full max-w-4xl overflow-x-auto rounded-none border border-line">
            <table className="w-full border-collapse text-left text-sm sm:text-base">
              <thead className="bg-ink/5">
                <tr>
                  <th className="px-4 py-3 font-semibold text-ink">
                    {t(locale, "alternatives.colFeature")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-clay-text">🧠 HomoText</th>
                  <th className="px-4 py-3 font-semibold text-muted">{comp.name}</th>
                </tr>
              </thead>
              <tbody>
                {c.killbox.map((row) => (
                  <tr key={row.feature} className="border-t border-line align-top">
                    <th scope="row" className="px-4 py-3 font-semibold text-ink">
                      {row.feature}
                    </th>
                    <td className="px-4 py-3 text-ink-soft">{row.homotext}</td>
                    <td className="px-4 py-3 text-muted">{row.competitor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Главная боль (JTBD) */}
        <section className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20">
          <div className="w-full max-w-3xl">
            <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink text-center mb-6 sm:mb-8">
              {c.jtbdHeading}
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-ink-soft leading-relaxed">
              {c.jtbdText.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20">
          <Faq items={c.faq} />
        </section>

        {/* Перелинковка с другими сравнениями */}
        <footer className="mt-auto py-8 px-4 text-center text-[11px] sm:text-xs text-muted">
          <span className="block mb-3 font-mono uppercase tracking-wider">
            {t(locale, "alternatives.more")}
          </span>
          <div className="flex items-center justify-center gap-x-4 gap-y-2 flex-wrap">
            <a href={localePath(locale, "/")} className="hover:text-ink transition-colors">
              HomoText
            </a>
            {others.map((o) => (
              <a
                key={o.slug}
                href={localePath(locale, `/alternatives/${o.slug}`)}
                className="hover:text-ink transition-colors"
              >
                {o.name}
              </a>
            ))}
          </div>
        </footer>
      </div>
    </>
  )
}
