import type { Metadata } from "next"
import ClusterCta from "@/components/ClusterCta"
import Faq from "@/components/Faq"
import HumanizeDemo from "@/components/HumanizeDemo"
import { seoFaqItems } from "@/lib/faq"
import { buildMetadata, faqJsonLd } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, localePath, t, type Locale } from "@/lib/i18n"

/**
 * Кластерная страница «Копирайтеры и SEO» (/seo-copywriting). Отдельный лендинг
 * под запросы «очеловечить текст для SEO / обойти AI-детекторы в статьях»:
 * свой H1, свои метатеги, своя разметка FAQPage — с главной и с /students не
 * конкурирует, а собирает профильный трафик.
 *
 * Серверный компонент: весь текст в статическом HTML. Клиентские — только
 * демо-блок и кнопка CTA.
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
    "/seo-copywriting",
    t(locale, "meta.seo.title"),
    t(locale, "meta.seo.description")
  )
}

/** Строки сравнительной таблицы «Обычный ChatGPT / HomoText». */
const TABLE_ROWS = [1, 2, 3, 4] as const
/** Карточки блока «Для профессионалов». */
const CARDS = [1, 2, 3] as const
/** Отзывы: текст + подпись. */
const REVIEWS = [1, 2] as const

export default async function SeoCopywritingPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const faq = seoFaqItems(locale)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(locale, "/seo-copywriting", faq)),
        }}
      />

      {/* Hero */}
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16 text-center">
        <h1 className="max-w-4xl text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 leading-[1.1]">
          {t(locale, "seo.h1")}
        </h1>
        <p className="mt-4 sm:mt-5 max-w-2xl text-sm sm:text-lg text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {t(locale, "seo.subtitle")}
        </p>
      </header>

      {/* Демо (teaser/gate) — подсказка под SEO-тексты */}
      <section
        id="seo-demo"
        className="flex flex-col items-center px-4 sm:px-6 pb-24 sm:pb-32 scroll-mt-4"
      >
        <HumanizeDemo placeholder={t(locale, "seo.demoPlaceholder")} />
      </section>

      {/* Риски чистого ИИ-контента */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-6 sm:mb-8">
          {t(locale, "seo.pain.title")}
        </h2>
        <p className="max-w-3xl text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed text-center">
          {t(locale, "seo.pain.text")}
        </p>
      </section>

      {/* Сравнительная таблица */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-8 sm:mb-10">
          {t(locale, "seo.table.title")}
        </h2>
        <div className="w-full max-w-4xl overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full border-collapse text-left text-sm sm:text-base">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th
                  scope="col"
                  className="px-4 sm:px-5 py-3 sm:py-4 font-semibold text-zinc-900 dark:text-zinc-100 min-w-[8.5rem]"
                >
                  {t(locale, "seo.table.col1")}
                </th>
                <th
                  scope="col"
                  className="px-4 sm:px-5 py-3 sm:py-4 font-semibold text-zinc-500 dark:text-zinc-400 min-w-[13rem]"
                >
                  {t(locale, "seo.table.col2")}
                </th>
                <th
                  scope="col"
                  className="px-4 sm:px-5 py-3 sm:py-4 font-semibold text-accent-text bg-accent-soft/40 min-w-[13rem]"
                >
                  {t(locale, "seo.table.col3")}
                </th>
              </tr>
            </thead>
            <tbody>
              {TABLE_ROWS.map((n) => (
                <tr
                  key={n}
                  className="border-t border-zinc-200 dark:border-zinc-800 align-top"
                >
                  <th
                    scope="row"
                    className="px-4 sm:px-5 py-3 sm:py-4 font-semibold text-zinc-900 dark:text-zinc-100"
                  >
                    {t(locale, `seo.table.r${n}.name`)}
                  </th>
                  <td className="px-4 sm:px-5 py-3 sm:py-4 text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {t(locale, `seo.table.r${n}.bad`)}
                  </td>
                  <td className="px-4 sm:px-5 py-3 sm:py-4 text-zinc-700 dark:text-zinc-300 leading-relaxed bg-accent-soft/20">
                    {t(locale, `seo.table.r${n}.good`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Преимущества для профи */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-8 sm:mb-10 max-w-3xl">
          {t(locale, "seo.cards.title")}
        </h2>
        <div className="grid gap-4 sm:gap-5 md:grid-cols-3 w-full max-w-4xl">
          {CARDS.map((n) => (
            <article
              key={n}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6"
            >
              <h3 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {t(locale, `seo.cards.${n}.title`)}
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {t(locale, `seo.cards.${n}.text`)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Отзывы */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-8 sm:mb-10">
          {t(locale, "seo.reviews.title")}
        </h2>
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 w-full max-w-3xl">
          {REVIEWS.map((n) => (
            <figure
              key={n}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 flex flex-col"
            >
              <blockquote className="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                {t(locale, `seo.review${n}.text`)}
              </blockquote>
              <figcaption className="mt-4 text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                — {t(locale, `seo.review${n}.author`)}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ: видимый блок и FAQPage-разметка из одного источника */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <Faq items={faq} title={t(locale, "seo.faq.title")} />
      </section>

      {/* CTA */}
      <ClusterCta
        title={t(locale, "seo.cta.title")}
        text={t(locale, "seo.cta.text")}
        button={t(locale, "seo.cta.button")}
        demoId="seo-demo"
      />

      <footer className="mt-auto py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <a
            href={localePath(locale, "/")}
            className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            {t(locale, "seo.backHome")}
          </a>
          <a
            href={localePath(locale, "/students")}
            className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            {t(locale, "footer.students")}
          </a>
        </div>
      </footer>
    </>
  )
}
