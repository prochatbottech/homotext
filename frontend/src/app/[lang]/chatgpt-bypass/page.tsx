import type { Metadata } from "next"
import ClusterCta from "@/components/ClusterCta"
import ClusterFooter from "@/components/ClusterFooter"
import Faq from "@/components/Faq"
import HumanizeDemo from "@/components/HumanizeDemo"
import { bypassFaqItems } from "@/lib/faq"
import { buildMetadata, faqJsonLd } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, localePath, t, type Locale } from "@/lib/i18n"

/**
 * Кластерная страница «Антидетектор ChatGPT» (/chatgpt-bypass). Интент узкий:
 * «убрать машинный след конкретной модели», поэтому в тексте названы GPT-4o,
 * Claude 3.5, ZeroGPT — в отличие от /seo-copywriting, который говорит про
 * поисковые фильтры, и /students, который говорит про проверку в вузе.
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
    "/chatgpt-bypass",
    t(locale, "meta.bypass.title"),
    t(locale, "meta.bypass.description")
  )
}

/** Карточки блока «Как это работает». */
const CARDS = [1, 2, 3, 4] as const
/** Отзывы: текст + подпись. */
const REVIEWS = [1, 2] as const

export default async function ChatGptBypassPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const faq = bypassFaqItems(locale)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(locale, "/chatgpt-bypass", faq)),
        }}
      />

      {/* Hero */}
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16 text-center">
        <h1 className="max-w-4xl text-3xl sm:text-5xl md:text-6xl font-serif font-semibold tracking-tight text-ink leading-[1.1]">
          {t(locale, "bypass.h1")}
        </h1>
        <p className="mt-4 sm:mt-5 max-w-2xl text-sm sm:text-lg text-ink-soft leading-relaxed">
          {t(locale, "bypass.subtitle")}
        </p>
      </header>

      {/* Демо (teaser/gate) — подсказка под ответы ChatGPT/Claude */}
      <section
        id="bypass-demo"
        className="flex flex-col items-center px-4 sm:px-6 pb-24 sm:pb-32 scroll-mt-4"
      >
        <HumanizeDemo placeholder={t(locale, "bypass.demoPlaceholder")} />
      </section>

      {/* Почему ИИ-текст распознаётся */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink text-center mb-6 sm:mb-8">
          {t(locale, "bypass.pain.title")}
        </h2>
        <p className="max-w-3xl text-sm sm:text-base text-ink-soft leading-relaxed text-center">
          {t(locale, "bypass.pain.text")}
        </p>
      </section>

      {/* Как работает гуманизатор */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink text-center mb-8 sm:mb-10 max-w-3xl">
          {t(locale, "bypass.cards.title")}
        </h2>
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 w-full max-w-3xl">
          {CARDS.map((n) => (
            <article
              key={n}
              className="rounded-none border border-line bg-surface p-5 sm:p-6"
            >
              <h3 className="text-base sm:text-lg font-semibold text-ink">
                {t(locale, `bypass.cards.${n}.title`)}
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-soft">
                {t(locale, `bypass.cards.${n}.text`)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Отзывы */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink text-center mb-8 sm:mb-10 max-w-3xl">
          {t(locale, "bypass.reviews.title")}
        </h2>
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 w-full max-w-3xl">
          {REVIEWS.map((n) => (
            <figure
              key={n}
              className="rounded-none border border-line bg-surface p-5 sm:p-6 flex flex-col"
            >
              <blockquote className="text-sm sm:text-base leading-relaxed text-ink-soft">
                {t(locale, `bypass.review${n}.text`)}
              </blockquote>
              <figcaption className="mt-4 text-xs sm:text-sm font-semibold text-muted">
                — {t(locale, `bypass.review${n}.author`)}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ: видимый блок и FAQPage-разметка из одного источника */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <Faq items={faq} title={t(locale, "bypass.faq.title")} />
      </section>

      {/* CTA */}
      <ClusterCta
        title={t(locale, "bypass.cta.title")}
        text={t(locale, "bypass.cta.text")}
        button={t(locale, "bypass.cta.button")}
        demoId="bypass-demo"
      />

      <ClusterFooter
        links={[
          { href: localePath(locale, "/"), label: t(locale, "bypass.backHome") },
          {
            href: localePath(locale, "/students"),
            label: t(locale, "footer.students"),
          },
          {
            href: localePath(locale, "/seo-copywriting"),
            label: t(locale, "footer.seo"),
          },
          {
            href: localePath(locale, "/ai-detector"),
            label: t(locale, "footer.detector"),
          },
          {
            href: localePath(locale, "/undetectable-ai"),
            label: t(locale, "footer.undetectable"),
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
