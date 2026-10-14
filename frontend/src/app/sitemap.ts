import type { MetadataRoute } from "next"
import { SITE_URL, publicPath } from "@/lib/seo"
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n"

export const dynamic = "force-static"

// Контентные страницы (оферта, политика, реквизиты, партнёрка) существуют
// только на русском — в карту попадает лишь русская версия. Главная — на всех
// языках, потому что она действительно переведена.
const CONTENT_ONLY_RU = ["/privacy", "/oferta", "/requisites", "/partner"]

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  const entries: MetadataRoute.Sitemap = []

  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}${publicPath(locale, "/")}`,
      lastModified,
    })
  }
  for (const path of CONTENT_ONLY_RU) {
    entries.push({
      url: `${SITE_URL}${publicPath(DEFAULT_LOCALE, path)}`,
      lastModified,
    })
  }

  return entries
}
