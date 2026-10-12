import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Geist, Geist_Mono } from "next/font/google"
import Header from "@/components/Header"
import CookieBanner from "@/components/CookieBanner"
import { LocaleProvider } from "@/components/LocaleProvider"
import { DEFAULT_LOCALE, LOCALES, isLocale, t } from "@/lib/i18n"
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
        <LocaleProvider locale={lang}>
          <Header />
          {children}
          <CookieBanner />
        </LocaleProvider>
      </body>
    </html>
  )
}
