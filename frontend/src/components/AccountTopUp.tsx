"use client"

import { useEffect, useState } from "react"
import TokenPacks from "@/components/TokenPacks"
import { useI18n } from "@/components/LocaleProvider"
import { getToken, me, setToken, type User } from "@/lib/auth"
import { fetchSubscriptionStatus, type SubscriptionStatus } from "@/lib/api"

/**
 * Личный кабинет: баланс, остаток бесплатных попыток и докупка пакетов.
 *
 * Сюда приводит расширение, когда у пользователя закончились и токены, и
 * бесплатные попытки (попап сам ничего продавать не должен). Токен может
 * прийти во фрагменте адреса (`#token=…`) — сохраняем его и сразу убираем из
 * строки браузера: фрагмент не уходит на сервер и не оседает в истории.
 */
export default function AccountTopUp() {
  const { t, n, href } = useI18n()
  const [authed, setAuthed] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<SubscriptionStatus | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    const match = /[#&]token=([^&]+)/.exec(window.location.hash)
    if (match) {
      setToken(decodeURIComponent(match[1]))
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      )
    }
    if (!getToken()) return
    setAuthed(true)
    Promise.all([me(), fetchSubscriptionStatus()])
      .then(([nextUser, nextStatus]) => {
        setUser(nextUser)
        setStatus(nextStatus)
      })
      .catch(() => setError(t("topup.error")))
  }, [t])

  if (!authed) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400">
          {t("topup.needLogin")}
        </p>
        <a
          href={href("/")}
          className="inline-block mt-6 px-6 py-3 rounded-xl bg-accent text-white font-bold text-sm hover:bg-accent-hover transition-colors min-h-[48px]"
        >
          {t("topup.login")}
        </a>
      </div>
    )
  }

  const balance = user?.tokens_balance ?? status?.tokens_balance ?? 0

  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
      <h1 className="text-2xl sm:text-3xl font-bold text-center text-zinc-900 dark:text-zinc-100">
        {t("topup.title")}
      </h1>

      {error && (
        <p className="mt-4 text-center text-sm text-red-500">{error}</p>
      )}

      <div className="mt-8 p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center">
        <p className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          {t("topup.balance", { n: n(balance) })}
        </p>
        {status && (
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {t("topup.free", { n: n(status.free_remaining) })}
          </p>
        )}
      </div>

      <h2 className="mt-10 mb-4 text-center text-lg font-bold text-zinc-900 dark:text-zinc-100">
        {t("topup.packs")}
      </h2>
      <TokenPacks onError={setError} />

      <div className="mt-10 text-center">
        <a
          href={href("/")}
          className="text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        >
          {t("topup.back")}
        </a>
      </div>
    </div>
  )
}
