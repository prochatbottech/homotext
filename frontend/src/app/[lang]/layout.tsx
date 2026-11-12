import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Script from "next/script"
import { Inter, Source_Serif_4, JetBrains_Mono } from "next/font/google"
import Header from "@/components/Header"
import CookieBanner from "@/components/CookieBanner"
import { LocaleProvider } from "@/components/LocaleProvider"
import { DEFAULT_LOCALE, LOCALES, isLocale, t } from "@/lib/i18n"
import Metrica from "@/components/Metrica"
import { GA_CONSENT_DEFAULTS, GA_MEASUREMENT_ID } from "@/lib/analytics"
import "../globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
})

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "cyrillic"],
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
})

/**
 * Корневой layout живёт ВНУТРИ динамического сегмента — это единственный способ
 * задать правильный `<html lang>`: корневой layout не получает параметры маршрута,
 * а layout под `[lang]` получает `lang` как root-параметр.
 *
 * Русская локаль генерируется в `out/ru/`, наружу на `/` её отдаёт nginx.
 */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

/**
 * Заголовок и описание — на языке страницы, иначе в выдаче будет русский текст.
 * Статический `export const metadata` здесь недопустим: Next запрещает держать
 * его вместе с `generateMetadata` в одном файле.
 *
 * `verification.google` — подтверждение владения в Google Search Console:
 * рендерится как `<meta name="google-site-verification" …>` на всех страницах.
 * Токен публичный (он и так лежит в HTML), поэтому хранится в коде.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return {
    title: t(locale, "meta.title"),
    description: t(locale, "meta.description"),
    verification: {
      google: "-VglXl3SoOCuj2myIMF0T7oVO-vS0snZC-Ndkjn-T7g",
    },
  }
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  // Неизвестный сегмент (например /de) должен давать 404, а не русскую страницу.
  if (!isLocale(lang)) notFound()

  return (
    <html
      lang={lang}
      className={`${inter.variable} ${sourceSerif.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper">
        {/* Consent Mode v2: по умолчанию всё запрещено. Должно выполниться
            РАНЬШЕ gtag('config'), иначе Google успеет поставить cookie, поэтому
            стратегия beforeInteractive — инлайн-скрипт уходит в <head> ещё до
            гидратации, а баннер применяет выбор пользователя позже. В режиме
            advanced пинги без cookie продолжают уходить: конверсии не теряются. */}
        <Script id="ga4-consent-default" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', ${JSON.stringify(GA_CONSENT_DEFAULTS)});`}
        </Script>
        {/* GA4. strategy="afterInteractive" — скрипт грузится после гидратации,
            основной поток и LCP он не держит; сам gtag.js ещё и async. */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
        </Script>
        {/* Яндекс.Метрика (счётчик 113723337). Подключается клиентским
            компонентом и ТОЛЬКО после согласия на cookie: у Метрики нет режима
            согласия, поэтому до «Принять» её тег вообще не грузится, а noscript-
            пиксель мы не ставим — он стрелял бы без согласия. */}
        <Metrica />
        <LocaleProvider locale={lang}>
          <Header />
          {children}
          <CookieBanner />
        </LocaleProvider>
      </body>
    </html>
  )
}
