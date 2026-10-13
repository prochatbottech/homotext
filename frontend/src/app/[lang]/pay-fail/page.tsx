"use client"

import { useI18n, useLocaleRedirect } from "@/components/LocaleProvider"

/**
 * Страница возврата при отменённой или неуспешной оплате.
 *
 * Отдельный путь (а не query-параметр) нужен потому, что Robokassa требует:
 * «если метод отсылки GET, URL должен быть указан без параметров» — она сама
 * дописывает к адресу свои поля и с `?status=fail` настройку не примет.
 */
export default function PayFailPage() {
  const { t, href } = useI18n()
  useLocaleRedirect()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="mb-6 text-xl font-bold text-zinc-900 dark:text-zinc-100">
        HomoText
      </h1>

      <div className="flex flex-col items-center gap-3">
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {t("pay.failed")}
        </p>
        <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {t("pay.failedHint")}
        </p>
      </div>

      <a
        href={href("/")}
        className="mt-8 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        {t("pay.backHome")}
      </a>
    </div>
  )
}
