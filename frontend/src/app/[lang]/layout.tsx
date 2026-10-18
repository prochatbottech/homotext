import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Script from "next/script"
import { Geist, Geist_Mono } from "next/font/google"
import Header from "@/components/Header"
import CookieBanner from "@/components/CookieBanner"
import { LocaleProvider } from "@/components/LocaleProvider"
import { DEFAULT_LOCALE, LOCALES, isLocale, t } from "@/lib/i18n"
import {
  GA_CONSENT_DEFAULTS,
  GA_MEASUREMENT_ID,
  METRICA_ENABLED,
  YM_COUNTER_ID,
  YM_INIT_OPTIONS,
} from "@/lib/analytics"
import "../globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 dark:bg-zinc-950">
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
        {/* Яндекс.Метрика — ЗАМОРОЖЕНА (серверы Яндекса недоступны). Код не
            удалён: включение — METRICA_ENABLED = true в lib/analytics.ts плюс
            NEXT_PUBLIC_YM_COUNTER_ID на сборке. webvisor включён в опциях. */}
        {METRICA_ENABLED && YM_COUNTER_ID && (
          <>
            <Script id="yandex-metrika" strategy="beforeInteractive">
              {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${YM_COUNTER_ID},"init",${JSON.stringify(
                YM_INIT_OPTIONS
              )});`}
            </Script>
            <noscript>
              <div>
                <img
                  src={`https://mc.yandex.ru/watch/${YM_COUNTER_ID}`}
                  style={{ position: "absolute", left: "-9999px" }}
                  alt=""
                />
              </div>
            </noscript>
          </>
        )}
        <LocaleProvider locale={lang}>
          <Header />
          {children}
          <CookieBanner />
        </LocaleProvider>
      </body>
    </html>
  )
}
