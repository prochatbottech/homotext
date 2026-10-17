import type { Metadata } from "next"
import PartnerDashboard from "@/components/PartnerDashboard"
import { buildMetadata } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, localePath, t, type Locale } from "@/lib/i18n"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return buildMetadata(
    locale,
    "/partner",
    t(locale, "meta.partner.title"),
    t(locale, "meta.partner.description"),
    { localized: false }
  )
}

export default async function PartnerPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <PartnerDashboard />
      </main>
      <footer className="py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <a
          href={localePath(locale, "/")}
          className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        >
          {t(locale, "partner.backHome")}
        </a>
      </footer>
    </div>
  )
}
