import type { MetadataRoute } from "next"
import { getPosts } from "@/lib/blog"
import { SITE_URL, publicPath } from "@/lib/seo"
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n"
import { COMPETITORS } from "@/lib/alternatives"

export const dynamic = "force-static"

// Контентные страницы (оферта, политика, реквизиты, партнёрка) существуют
// только на русском — в карту попадает лишь русская версия. Главная и
// кластерные лендинги переведены на все языки, поэтому идут по всем локалям.
const CONTENT_ONLY_RU = ["/privacy", "/oferta", "/requisites", "/partner"]

/** Переведённые страницы: "/" — главная, дальше — кластеры под запросы. */
const LOCALIZED_PATHS = [
  "/",
  "/students",
  "/seo-copywriting",
  "/chatgpt-bypass",
  "/ai-detector",
  "/ai-humanizer",
  "/undetectable-ai",
  "/support",
  "/blog",
  "/alternatives",
]

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  const entries: MetadataRoute.Sitemap = []

  for (const locale of LOCALES) {
    for (const path of LOCALIZED_PATHS) {
      entries.push({
        url: `${SITE_URL}${publicPath(locale, path)}`,
        lastModified,
      })
    }
    for (const c of COMPETITORS) {
      entries.push({
        url: `${SITE_URL}${publicPath(locale, `/alternatives/${c.slug}`)}`,
        lastModified,
      })
    }
    // Посты блога: lastModified = дата публикации из frontmatter.
    for (const post of getPosts(locale)) {
      entries.push({
        url: `${SITE_URL}${publicPath(locale, `/blog/${post.slug}`)}`,
        lastModified: new Date(post.date),
      })
    }
  }
  for (const path of CONTENT_ONLY_RU) {
    entries.push({
      url: `${SITE_URL}${publicPath(DEFAULT_LOCALE, path)}`,
      lastModified,
    })
  }

  return entries
}
