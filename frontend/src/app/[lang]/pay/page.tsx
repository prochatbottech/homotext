"use client"

import { useCallback, useEffect, useState } from "react"
import { fetchSubscriptionStatus, type SubscriptionStatus } from "@/lib/api"
import { getToken } from "@/lib/auth"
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
      <h1 className="mb-6 text-xl font-bold text-zinc-900 dark:text-zinc-100">
        HomoText
      </h1>

      {phase === "waiting" && (
        <div className="flex flex-col items-center gap-3">
          <SpinnerIcon className="h-6 w-6 animate-spin text-accent" />
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Оплата обрабатывается
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Обычно это занимает несколько секунд. Не закрывайте страницу —
            токены зачислятся автоматически.
          </p>
        </div>
      )}

      {phase === "done" && (
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent-text">
            <CheckIcon className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Оплата прошла, токены зачислены
          </p>
          {credited !== null && credited > 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              +{credited.toLocaleString("ru-RU")} токенов
            </p>
          )}
          {status && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Текущий баланс: {status.tokens_balance.toLocaleString("ru-RU")}
            </p>
          )}
        </div>
      )}

      {phase === "timeout" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Платёж ещё обрабатывается
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Если деньги списались, токены придут в течение пары минут. Можно
            обновить статус или вернуться позже — баланс виден в аккаунте.
          </p>
          <button
            onClick={run}
            className="px-4 py-2.5 rounded-xl border-2 border-accent-border text-accent-text text-sm font-semibold hover:bg-accent-soft transition-colors min-h-[44px]"
          >
            Обновить статус
          </button>
        </div>
      )}

      {phase === "guest" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Войдите, чтобы увидеть баланс
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Если вы уже оплатили, войдите тем же способом, что и раньше —
            токены будут на месте.
          </p>
        </div>
      )}

      <a
        href="/"
        className="mt-8 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        ← Вернуться на главную
      </a>
    </div>
  )
}
