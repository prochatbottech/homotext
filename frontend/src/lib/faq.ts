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

/**
 * FAQ кластера «Студенты» (/students). Лежит здесь же, чтобы видимый блок и
 * разметка FAQPage собирались из одного источника — иначе сниппет в поиске
 * начнёт расходиться с тем, что на странице.
 */
export const STUDENTS_FAQ_KEYS = [1, 2, 3] as const

export function studentsFaqItems(locale: Locale): FaqItem[] {
  return STUDENTS_FAQ_KEYS.map((n) => ({
    question: t(locale, `students.faq.${n}.q`),
    answer: t(locale, `students.faq.${n}.a`),
  }))
}

/** FAQ кластера «Копирайтеры и SEO» (/seo-copywriting) — тот же принцип. */
export const SEO_FAQ_KEYS = [1, 2, 3] as const

export function seoFaqItems(locale: Locale): FaqItem[] {
  return SEO_FAQ_KEYS.map((n) => ({
    question: t(locale, `seo.faq.${n}.q`),
    answer: t(locale, `seo.faq.${n}.a`),
  }))
}

/** FAQ кластера «Антидетектор ChatGPT» (/chatgpt-bypass). */
export const BYPASS_FAQ_KEYS = [1, 2, 3] as const

export function bypassFaqItems(locale: Locale): FaqItem[] {
  return BYPASS_FAQ_KEYS.map((n) => ({
    question: t(locale, `bypass.faq.${n}.q`),
    answer: t(locale, `bypass.faq.${n}.a`),
  }))
}

/** FAQ кластера «ИИ-детектор» (/ai-detector). */
export const DETECTOR_FAQ_KEYS = [1, 2, 3] as const

export function detectorFaqItems(locale: Locale): FaqItem[] {
  return DETECTOR_FAQ_KEYS.map((n) => ({
    question: t(locale, `detector.faq.${n}.q`),
    answer: t(locale, `detector.faq.${n}.a`),
  }))
}

/** FAQ кластера «AI-хуманайзер» (/ai-humanizer) — тот же принцип. */
export const HUMANIZER_FAQ_KEYS = [1, 2, 3] as const

export function humanizerFaqItems(locale: Locale): FaqItem[] {
  return HUMANIZER_FAQ_KEYS.map((n) => ({
    question: t(locale, `humanizer.faq.${n}.q`),
    answer: t(locale, `humanizer.faq.${n}.a`),
  }))
}

/** FAQ кластера «Undetectable AI» (/undetectable-ai). */
export const UNDETECTABLE_FAQ_KEYS = [1, 2, 3] as const

export function undetectableFaqItems(locale: Locale): FaqItem[] {
  return UNDETECTABLE_FAQ_KEYS.map((n) => ({
    question: t(locale, `undetectable.faq.${n}.q`),
    answer: t(locale, `undetectable.faq.${n}.a`),
  }))
}
