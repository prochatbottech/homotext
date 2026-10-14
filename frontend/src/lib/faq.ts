import { type Locale, t } from "@/lib/i18n"

/**
 * FAQ держится в одном месте: и видимый блок, и разметка FAQPage берут строки
 * отсюда, поэтому ответы в сниппете всегда совпадают с тем, что на странице
 * (это требование Schema.org — не размечать скрытый или иной текст).
 */
export const FAQ_KEYS = [1, 2, 3, 4, 5] as const

export type FaqItem = { question: string; answer: string }

export function faqItems(locale: Locale): FaqItem[] {
  return FAQ_KEYS.map((n) => ({
    question: t(locale, `faq.${n}.q`),
    answer: t(locale, `faq.${n}.a`),
  }))
}
