import type { Metadata } from "next"
import ClusterCta from "@/components/ClusterCta"
import Faq from "@/components/Faq"
import HumanizeDemo from "@/components/HumanizeDemo"
import { studentsFaqItems } from "@/lib/faq"
import { buildMetadata, faqJsonLd } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, localePath, t, type Locale } from "@/lib/i18n"

/**
 * Кластерная страница «Студенты» (/students). Отдельный лендинг под запросы
 * «обойти антиплагиат / антидетектор ИИ в курсовой»: у него свой H1, свои
 * метатеги и своя разметка FAQPage, поэтому он не конкурирует с главной.
 *
 * Страница серверная — весь текст попадает в статический HTML, поисковику не
 * нужно исполнять JS. Клиентские только демо-блок и кнопка CTA.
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
    "/students",
    t(locale, "meta.students.title"),
    t(locale, "meta.students.description")
  )
}

/** Карточки блока «Решение» — нумерованные ключи словаря. */
const SOLUTION_CARDS = [1, 2, 3, 4] as const
/** Отзывы — тоже пары ключей (текст + подпись). */
const REVIEWS = [1, 2] as const

export default async function StudentsPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const faq = studentsFaqItems(locale)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(locale, "/students", faq)),
        }}
      />

      {/* Hero */}
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16 text-center">
        <h1 className="max-w-4xl text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 leading-[1.1]">
          {t(locale, "students.h1")}
        </h1>
        <p className="mt-4 sm:mt-5 max-w-2xl text-sm sm:text-lg text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {t(locale, "students.subtitle")}
        </p>
      </header>

      {/* Демо (teaser/gate из Спринта 2) — своя подсказка в поле ввода */}
      <section
        id="students-demo"
        className="flex flex-col items-center px-4 sm:px-6 pb-24 sm:pb-32 scroll-mt-4"
      >
        <HumanizeDemo placeholder={t(locale, "students.demoPlaceholder")} />
      </section>

      {/* Почему старые методы не работают */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-6 sm:mb-8">
          {t(locale, "students.pain.title")}
        </h2>
        <p className="max-w-3xl text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed text-center">
          {t(locale, "students.pain.text")}
        </p>
        <p className="mt-5 sm:mt-6 max-w-3xl text-sm sm:text-base font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed text-center">
          {t(locale, "students.pain.conclusion")}
        </p>
      </section>

      {/* Решение: карточки преимуществ */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-8 sm:mb-10 max-w-3xl">
          {t(locale, "students.solution.title")}
        </h2>
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 w-full max-w-3xl">
          {SOLUTION_CARDS.map((n) => (
            <article
              key={n}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6"
            >
              <h3 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {t(locale, `students.solution.${n}.title`)}
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {t(locale, `students.solution.${n}.text`)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Отзывы */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 text-center mb-8 sm:mb-10">
          {t(locale, "students.reviews.title")}
        </h2>
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 w-full max-w-3xl">
          {REVIEWS.map((n) => (
            <figure
              key={n}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 flex flex-col"
            >
              <blockquote className="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                {t(locale, `students.review${n}.text`)}
              </blockquote>
              <figcaption className="mt-4 text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                — {t(locale, `students.review${n}.author`)}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ: видимый блок и FAQPage-разметка из одного источника */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <Faq items={faq} title={t(locale, "students.faq.title")} />
      </section>

      {/* CTA */}
      <ClusterCta
        title={t(locale, "students.cta.title")}
        text={t(locale, "students.cta.text")}
        button={t(locale, "students.cta.button")}
        demoId="students-demo"
      />

      <footer className="mt-auto py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <a
            href={localePath(locale, "/")}
            className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            {t(locale, "students.backHome")}
          </a>
          <a
            href={localePath(locale, "/seo-copywriting")}
            className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            {t(locale, "footer.seo")}
          </a>
        </div>
      </footer>
    </>
  )
}
