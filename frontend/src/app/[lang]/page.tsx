import type { Metadata } from "next"
import Landing from "@/components/Landing"
import { buildMetadata, homeJsonLd } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, t, type Locale } from "@/lib/i18n"

/**
 * Русская ветка живёт на корне, поэтому её канонический адрес — "/";
 * en/es/pt — "/en", "/es", "/pt". hreflang строится по всем локалям.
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
    "/",
    t(locale, "meta.title"),
    t(locale, "meta.description")
  )
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE

  return (
    <>
      {/* JSON-LD (SoftwareApplication + FAQPage) — серверный рендер, попадает
          в статический HTML; поисковики читают его и вне <head>. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd(locale)) }}
      />
      <Landing />
    </>
  )
}
