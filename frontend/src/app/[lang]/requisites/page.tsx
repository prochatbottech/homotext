import type { Metadata } from "next"
import { REQUISITES } from "@/lib/requisites"
import { buildMetadata } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, t, type Locale } from "@/lib/i18n"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return buildMetadata(
    locale,
    "/requisites",
    t(locale, "meta.requisites.title"),
    t(locale, "meta.requisites.description"),
    { localized: false }
  )
}

export default function RequisitesPage() {
  return (
    <div className="flex flex-col min-h-screen">

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex-1">
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-ink mb-2">
          Реквизиты
        </h1>
        <p className="text-sm text-muted mb-8">
          Исполнитель услуг сервиса {REQUISITES.service}
        </p>

        <dl className="divide-y divide-line border border-line rounded-none bg-surface overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-muted">Статус</dt>
            <dd className="text-sm text-ink">{REQUISITES.status}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-muted">ФИО</dt>
            <dd className="text-sm text-ink">{REQUISITES.owner}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-muted">ИНН</dt>
            <dd className="text-sm font-mono text-ink">{REQUISITES.inn}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-muted">ОГРНИП</dt>
            <dd className="text-sm font-mono text-ink">{REQUISITES.ogrnip}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-muted">Адрес</dt>
            <dd className="text-sm text-ink">{REQUISITES.address}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-muted">Email</dt>
            <dd className="text-sm text-ink">
              <a
                href={`mailto:${REQUISITES.email}`}
                className="text-clay-text hover:underline"
              >
                {REQUISITES.email}
              </a>
            </dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-muted">Сайт</dt>
            <dd className="text-sm text-ink">{REQUISITES.site}</dd>
          </div>
        </dl>
      </main>

      <footer className="py-6 px-4 text-center text-[11px] text-muted">
        <a href="/oferta" className="hover:text-ink transition-colors">
          Публичная оферта
        </a>
      </footer>
    </div>
  )
}
