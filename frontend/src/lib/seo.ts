import type { Metadata } from "next"
import { DEFAULT_LOCALE, LOCALES, t, type Locale } from "@/lib/i18n"
import type { FaqItem } from "@/lib/faq"
import { faqItems } from "@/lib/faq"

export const SITE_URL = "https://homotext.ru"

/** Картинка для соцсетей и мессенджеров: 1200×630, лежит в frontend/public. */
const OG_IMAGE = {
  url: `${SITE_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: "HomoText — AI Text Humanizer",
}

/** Open Graph требует локаль в формате «язык_РЕГИОН». */
const OG_LOCALE: Record<Locale, string> = {
  ru: "ru_RU",
  en: "en_US",
  es: "es_ES",
  pt: "pt_BR",
}

/**
 * Публичный (канонический) путь. Русская локаль живёт на корне, остальные —
 * с префиксом: ru -> "/privacy", en -> "/en/privacy".
 */
export function publicPath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`
  return locale === DEFAULT_LOCALE ? clean || "/" : `/${locale}${clean}`
}

/**
 * Метатеги страницы.
 *
 * `localized: true` (по умолчанию) — страница действительно переведена:
 * ставим canonical + hreflang по всем локалям (главная).
 *
 * `localized: false` — контент существует только на русском (оферта, политика,
 * реквизиты): canonical всегда на русскую версию, а en/es/pt получают noindex,
 * иначе одинаковый русский контент под разными hreflang будет считаться дублем.
 */
export function buildMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  opts?: { noindex?: boolean; localized?: boolean }
): Metadata {
  const localized = opts?.localized !== false
  const canonical = `${SITE_URL}${publicPath(localized ? locale : DEFAULT_LOCALE, path)}`

  const metadata: Metadata = {
    title,
    description,
    alternates: { canonical },
    // Превью в соцсетях и мессенджерах. url берём из canonical, locale — от
    // языка страницы (у русскоязычных noindex-страниц — русская).
    openGraph: {
      type: "website",
      siteName: "HomoText",
      title,
      description,
      url: canonical,
      locale: OG_LOCALE[localized ? locale : DEFAULT_LOCALE],
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  }

  if (localized) {
    const languages: Record<string, string> = {}
    for (const l of LOCALES) {
      languages[l] = `${SITE_URL}${publicPath(l, path)}`
    }
    languages["x-default"] = `${SITE_URL}${publicPath(DEFAULT_LOCALE, path)}`
    metadata.alternates = { canonical, languages }
  } else if (locale !== DEFAULT_LOCALE) {
    metadata.robots = { index: false, follow: false }
  }

  if (opts?.noindex) {
    metadata.robots = { index: false, follow: false }
  }

  return metadata
}

/**
 * JSON-LD главной страницы: приложение (`SoftwareApplication`) и вопросы
 * (`FAQPage`) в одном @graph.
 *
 * Цена в `offers` — 0: это описание бесплатного тарифа (5 попыток), платные
 * тарифы живут в интерфейсе. `aggregateRating` сознательно НЕ ставим — рейтинга
 * у сервиса нет, а выдуманный rating в разметке нарушает правила поисковиков.
 */
export function homeJsonLd(locale: Locale) {
  const url = `${SITE_URL}${publicPath(locale, "/")}`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "HomoText",
        url,
        applicationCategory: "BusinessApplication",
        operatingSystem: t(locale, "seo.operatingSystem"),
        description: t(locale, "meta.description"),
        inLanguage: locale,
        isAccessibleForFree: true,
        provider: {
          "@type": "Organization",
          name: "HomoText",
          url: `${SITE_URL}/`,
        },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: locale === DEFAULT_LOCALE ? "RUB" : "USD",
          description: t(locale, "landing.pricingLine1"),
        },
      },
      {
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: faqItems(locale).map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  }
}

/**
 * JSON-LD кластерной страницы: только FAQPage по её собственным вопросам.
 * `SoftwareApplication` здесь не дублируем — он уже размечен на главной, а
 * вторая сущность на подстранице размывает сигнал.
 */
export function faqJsonLd(locale: Locale, path: string, items: FaqItem[]) {
  const url = `${SITE_URL}${publicPath(locale, path)}`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: locale,
        mainEntity: items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  }
}

/** Минимальная мета поста блога (для разметки и OG). */
export type BlogPostMeta = {
  slug: string
  title: string
  description: string
  date: string
  author: string
  image?: string
}

/**
 * JSON-LD статьи блога: `BlogPosting` + `BreadcrumbList` (Главная → Блог →
 * Статья) в одном `@graph`. Поля берутся из frontmatter, ничего не выдумываем.
 */
export function blogJsonLd(locale: Locale, meta: BlogPostMeta) {
  const url = `${SITE_URL}${publicPath(locale, `/blog/${meta.slug}`)}`
  const image = `${SITE_URL}${meta.image || "/og.png"}`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": url,
        headline: meta.title,
        description: meta.description,
        datePublished: meta.date,
        dateModified: meta.date,
        inLanguage: locale,
        author: { "@type": "Person", name: meta.author },
        publisher: {
          "@type": "Organization",
          name: "HomoText",
          logo: { "@type": "ImageObject", url: `${SITE_URL}/og.png` },
        },
        image,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "HomoText",
            item: `${SITE_URL}${publicPath(locale, "/")}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t(locale, "blog.title"),
            item: `${SITE_URL}${publicPath(locale, "/blog")}`,
          },
          { "@type": "ListItem", position: 3, name: meta.title, item: url },
        ],
      },
    ],
  }
}
