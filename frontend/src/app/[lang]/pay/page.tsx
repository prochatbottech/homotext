"use client"

import { useCallback, useEffect, useState } from "react"
import { fetchSubscriptionStatus, type SubscriptionStatus } from "@/lib/api"
import { getToken } from "@/lib/auth"
import { trackEvent } from "@/lib/analytics"
import { currencyFor, useI18n, useLocaleRedirect } from "@/components/LocaleProvider"
import { CheckIcon, SpinnerIcon } from "@/components/icons"

const PENDING_KEY = "homotext_pending_payment"
// Уведомление Robokassa приходит асинхронно — на замерах доходило до ~50 секунд,
// поэтому окно опроса заметно шире, чем «пара секунд».
const MAX_ATTEMPTS = 12
const INTERVAL_MS = 5000

type Pending = {
  pack?: string
  tokens?: number
  balance_before?: number | null
  ts?: number
}

type Phase = "waiting" | "done" | "timeout" | "guest"

function readPending(): Pending | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY)
    return raw ? (JSON.parse(raw) as Pending) : null
  } catch {
    return null
  }
}

export default function PayPage() {
  const { t, n, href, locale } = useI18n()
  useLocaleRedirect()
  const [phase, setPhase] = useState<Phase>("waiting")
  const [pending, setPending] = useState<Pending | null>(null)
  const [status, setStatus] = useState<SubscriptionStatus | null>(null)

  const run = useCallback(async () => {
    const p = readPending()
    setPending(p)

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
          trackEvent("paywall_converted", {
            pack: p?.pack ?? "pro",
            locale,
            currency: currencyFor(locale),
          })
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

  const credited =
    status && pending?.balance_before != null
      ? status.tokens_balance - pending.balance_before
      : null

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="mb-6 text-xl font-serif font-semibold text-ink">
        HomoText
      </h1>

      {phase === "waiting" && (
        <div className="flex flex-col items-center gap-3">
          <SpinnerIcon className="h-6 w-6 animate-spin text-clay" />
          <p className="text-sm font-semibold text-ink">
            {t("pay.processing")}
          </p>
          <p className="max-w-sm text-xs text-muted leading-relaxed">
            {t("pay.processingHint")}
          </p>
        </div>
      )}

      {phase === "done" && (
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-none bg-clay-soft text-clay-text">
            <CheckIcon className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-ink">
            {t("pay.done")}
          </p>
          {credited !== null && credited > 0 && (
            <p className="text-xs text-muted">
              {t("pay.credited", { n: n(credited) })}
            </p>
          )}
          {status && (
            <p className="text-xs text-muted">
              {t("pay.currentBalance", { n: n(status.tokens_balance) })}
            </p>
          )}
        </div>
      )}

      {phase === "timeout" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-ink">
            {t("pay.pending")}
          </p>
          <p className="max-w-sm text-xs text-muted leading-relaxed">
            {t("pay.pendingHint")}
          </p>
          <button
            onClick={run}
            className="px-4 py-2.5 rounded-none border border-clay-border text-clay-text text-sm font-semibold hover:bg-clay-soft transition-colors min-h-[44px]"
          >
            {t("pay.refresh")}
          </button>
        </div>
      )}

      {phase === "guest" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-ink">
            {t("pay.guest")}
          </p>
          <p className="max-w-sm text-xs text-muted leading-relaxed">
            {t("pay.guestHint")}
          </p>
        </div>
      )}

      <a
        href={href("/")}
        className="mt-8 text-sm text-muted hover:text-ink"
      >
        {t("pay.backHome")}
      </a>
    </div>
  )
}
