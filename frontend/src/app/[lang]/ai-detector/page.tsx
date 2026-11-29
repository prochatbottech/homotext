import type { Metadata } from "next"
import ClusterCta from "@/components/ClusterCta"
import ClusterFooter from "@/components/ClusterFooter"
import Faq from "@/components/Faq"
import HumanizeDemo from "@/components/HumanizeDemo"
import { detectorFaqItems } from "@/lib/faq"
import { buildMetadata, faqJsonLd } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, localePath, t, type Locale } from "@/lib/i18n"

/**
 * Кластерная страница «ИИ-детектор» (/ai-detector). Интент — «проверить текст
 * на нейросеть»: оценка 0–100% и признаки. Отличается от /chatgpt-bypass
 * (обход) и /seo-copywriting (SEO): здесь фокус на проверке, а не на обходе.
 *
 * Серверный компонент: весь текст в статическом HTML.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return buildMetadata(
    locale,
    "/ai-detector",
    t(locale, "meta.detector.title"),
    t(locale, "meta.detector.description")
  )
}

/** Карточки блока «Как работает проверка». */
const CARDS = [1, 2, 3] as const

export default async function AiDetectorPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const faq = detectorFaqItems(locale)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(locale, "/ai-detector", faq)),
        }}
      />

      {/* Hero */}
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16 text-center">
        <h1 className="max-w-4xl text-3xl sm:text-5xl md:text-6xl font-serif font-semibold tracking-tight text-ink leading-[1.1]">
          {t(locale, "detector.h1")}
        </h1>
        <p className="mt-4 sm:mt-5 max-w-2xl text-sm sm:text-lg text-ink-soft leading-relaxed">
          {t(locale, "detector.subtitle")}
        </p>
      </header>

      {/* Демо (teaser/gate) */}
      <section
        id="detector-demo"
        className="flex flex-col items-center px-4 sm:px-6 pb-24 sm:pb-32 scroll-mt-4"
      >
        <HumanizeDemo
          placeholder={t(locale, "detector.demoPlaceholder")}
          source="ai-detector"
          initialTool="detect"
        />
      </section>

      {/* Как работает проверка */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink text-center mb-8 sm:mb-10 max-w-3xl">
          {t(locale, "detector.cards.title")}
        </h2>
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-3 w-full max-w-4xl">
          {CARDS.map((n) => (
            <article
              key={n}
              className="rounded-none border border-line bg-surface p-5 sm:p-6"
            >
              <h3 className="text-base sm:text-lg font-semibold text-ink">
                {t(locale, `detector.cards.${n}.title`)}
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-soft">
                {t(locale, `detector.cards.${n}.text`)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ: видимый блок и FAQPage-разметка из одного источника */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <Faq items={faq} title={t(locale, "detector.faq.title")} />
      </section>

      {/* CTA */}
      <ClusterCta
        title={t(locale, "detector.cta.title")}
        text={t(locale, "detector.cta.text")}
        button={t(locale, "detector.cta.button")}
        demoId="detector-demo"
      />

      <ClusterFooter
        links={[
          { href: localePath(locale, "/"), label: t(locale, "detector.backHome") },
          {
            href: localePath(locale, "/chatgpt-bypass"),
            label: t(locale, "footer.bypass"),
          },
          {
            href: localePath(locale, "/seo-copywriting"),
            label: t(locale, "footer.seo"),
          },
          {
            href: localePath(locale, "/students"),
            label: t(locale, "footer.students"),
          },
          {
            href: localePath(locale, "/ai-humanizer"),
            label: t(locale, "footer.humanizer"),
          },
        ]}
      />
    </>
  )
}
