import type { Metadata } from "next"
import AccountTopUp from "@/components/AccountTopUp"
import { buildMetadata } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, t, type Locale } from "@/lib/i18n"

/**
 * Личный кабинет (/account). Сюда расширение уводит пользователя, когда у него
 * закончились токены и бесплатные попытки: в попапе предложений о покупке нет.
 *
 * Страница закрыта от индексации (noindex) и в sitemap не попадает: кроме
 * баланса там ничего полезного для поиска, а содержимое зависит от сессии.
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
    "/account",
    t(locale, "meta.account.title"),
    t(locale, "meta.account.description"),
    { noindex: true }
  )
}

export default function AccountPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <AccountTopUp />
      </main>
    </div>
  )
}
