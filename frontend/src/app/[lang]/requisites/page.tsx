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
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          Реквизиты
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
          Исполнитель услуг сервиса {REQUISITES.service}
        </p>

        <dl className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-100 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-zinc-500 dark:text-zinc-400">Статус</dt>
            <dd className="text-sm text-zinc-900 dark:text-zinc-100">{REQUISITES.status}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-zinc-500 dark:text-zinc-400">ФИО</dt>
            <dd className="text-sm text-zinc-900 dark:text-zinc-100">{REQUISITES.owner}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-zinc-500 dark:text-zinc-400">ИНН</dt>
            <dd className="text-sm font-mono text-zinc-900 dark:text-zinc-100">{REQUISITES.inn}</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-zinc-500 dark:text-zinc-400">Email</dt>
            <dd className="text-sm text-zinc-900 dark:text-zinc-100">
              <a
                href={`mailto:${REQUISITES.email}`}
                className="text-accent hover:underline"
              >
                {REQUISITES.email}
              </a>
            </dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-5 py-4">
            <dt className="w-44 shrink-0 text-sm text-zinc-500 dark:text-zinc-400">Сайт</dt>
            <dd className="text-sm text-zinc-900 dark:text-zinc-100">{REQUISITES.site}</dd>
          </div>
        </dl>
      </main>

      <footer className="py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <a href="/oferta" className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
          Публичная оферта
        </a>
      </footer>
    </div>
  )
}
