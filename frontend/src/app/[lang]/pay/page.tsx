"use client"

import { useCallback, useEffect, useState } from "react"
import { fetchSubscriptionStatus, type SubscriptionStatus } from "@/lib/api"
import { getToken } from "@/lib/auth"
import { useI18n } from "@/components/LocaleProvider"
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n"
import { CheckIcon, SpinnerIcon } from "@/components/icons"

const PENDING_KEY = "homotext_pending_payment"
const MAX_ATTEMPTS = 6
const INTERVAL_MS = 2500

type Pending = {
  pack?: string
  tokens?: number
  balance_before?: number | null
  ts?: number
}

type Phase = "waiting" | "done" | "timeout" | "guest" | "failed"

function readPending(): Pending | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY)
    return raw ? (JSON.parse(raw) as Pending) : null
  } catch {
    return null
  }
}

export default function PayPage() {
  const { locale, t, n, href } = useI18n()
  const [phase, setPhase] = useState<Phase>("waiting")
  const [pending, setPending] = useState<Pending | null>(null)
  const [status, setStatus] = useState<SubscriptionStatus | null>(null)

  const run = useCallback(async () => {
    const p = readPending()
    setPending(p)

    // Сюда уводит Fail URL из кабинета (Robokassa: ?status=fail) — оплата
    // отменена или не прошла, токенов не будет. Опрашивать баланс бессмысленно.
    if (new URLSearchParams(window.location.search).get("status") === "fail") {
      setPhase("failed")
      return
    }

    if (!getToken()) {
      setPhase("guest")
      return
    }

    setPhase("waiting")
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      try {
        const st = await fetchSubscriptionStatus()
        setStatus(st)

        // Токены считаются зачисленными, если баланс вырос относительно
        // зафиксированного до оплаты (webhook обрабатывает платёж асинхронно).
        const credited =
          p?.balance_before != null
            ? st.tokens_balance > p.balance_before
            : st.status === "pro" && st.tokens_balance > 0

        if (credited) {
          try {
            sessionStorage.removeItem(PENDING_KEY)
          } catch {}
          setPhase("done")
          return
        }
      } catch {
        // Сеть или протухшая сессия — просто пробуем ещё раз.
      }
      await new Promise((r) => setTimeout(r, INTERVAL_MS))
    }
    setPhase("timeout")
  }, [])

  useEffect(() => {
    run()
  }, [run])

  // Robokassa возвращает всех на Success URL из кабинета — это русский /pay.
  // Если посетитель выбрал другой язык, уводим его на свою ветку.
  useEffect(() => {
    if (locale !== DEFAULT_LOCALE) return
    const match = document.cookie.match(/(?:^|;\s*)lang=([a-z]{2})/)
    const lang = match?.[1] ?? ""
    if (isLocale(lang) && lang !== DEFAULT_LOCALE) {
      // query сохраняем: на нём держится разметка success/fail
      window.location.replace(`/${lang}/pay${window.location.search}`)
    }
  }, [locale])

  const credited =
    status && pending?.balance_before != null
      ? status.tokens_balance - pending.balance_before
      : null

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="mb-6 text-xl font-bold text-zinc-900 dark:text-zinc-100">
        HomoText
      </h1>

      {phase === "waiting" && (
        <div className="flex flex-col items-center gap-3">
          <SpinnerIcon className="h-6 w-6 animate-spin text-accent" />
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("pay.processing")}
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t("pay.processingHint")}
          </p>
        </div>
      )}

      {phase === "done" && (
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent-text">
            <CheckIcon className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("pay.done")}
          </p>
          {credited !== null && credited > 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t("pay.credited", { n: n(credited) })}
            </p>
          )}
          {status && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t("pay.currentBalance", { n: n(status.tokens_balance) })}
            </p>
          )}
        </div>
      )}

      {phase === "timeout" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("pay.pending")}
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t("pay.pendingHint")}
          </p>
          <button
            onClick={run}
            className="px-4 py-2.5 rounded-xl border-2 border-accent-border text-accent-text text-sm font-semibold hover:bg-accent-soft transition-colors min-h-[44px]"
          >
            {t("pay.refresh")}
          </button>
        </div>
      )}

      {phase === "guest" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("pay.guest")}
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t("pay.guestHint")}
          </p>
        </div>
      )}

      {phase === "failed" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("pay.failed")}
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t("pay.failedHint")}
          </p>
        </div>
      )}

      <a
        href={href("/")}
        className="mt-8 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        {t("pay.backHome")}
      </a>
    </div>
  )
}
