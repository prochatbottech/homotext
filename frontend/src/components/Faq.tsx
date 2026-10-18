"use client"

import { faqItems, type FaqItem } from "@/lib/faq"
import { useI18n } from "@/components/LocaleProvider"

/**
 * Видимый FAQ. Текст берётся из того же источника, что и разметка FAQPage
 * (lib/faq.ts), поэтому сниппет не разойдётся с содержимым страницы.
 *
 * `items`/`title` позволяют отрендерить FAQ другой страницы (кластер «Студенты»)
 * из её собственного списка — с той же вёрсткой, без копирования разметки.
 */
export default function Faq({ items, title }: { items?: FaqItem[]; title?: string } = {}) {
  const { locale, t } = useI18n()
  const list = items ?? faqItems(locale)

  return (
    <section className="w-full max-w-3xl mx-auto" aria-labelledby="faq-heading">
      <h2
        id="faq-heading"
        className="text-center text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-8 sm:mb-10"
      >
        {title ?? t("faq.title")}
      </h2>
      <div className="space-y-5 sm:space-y-6">
        {list.map((item) => (
          <article
            key={item.question}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {item.question}
            </h3>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {item.answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
