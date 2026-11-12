"use client"

import { useEffect, useState } from "react"
import { createPayment, fetchSubscriptionStatus } from "@/lib/api"
import { useI18n } from "@/components/LocaleProvider"
import { SpinnerIcon } from "@/components/icons"

export type PaymentPack = {
  id: string
  name: string
  tokens: number
  price: number
  basePrice?: number
  recurring?: boolean
  /** Валюта отображения и списания: ₽ на русской ветке, $ за рубежом. */
  currency: "RUB" | "USD"
}

const PENDING_KEY = "homotext_pending_payment"

export default function PaymentModal({
  pack,
  onClose,
}: {
  pack: PaymentPack | null
  onClose: () => void
}) {
  const { locale, t, n, money } = useI18n()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  // Накладка блокирует фон: страница под модалкой не прокручивается.
  useEffect(() => {
    if (!pack) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [pack])

  if (!pack) return null

  const pay = async () => {
    setBusy(true)
    setError("")
    try {
      // Запоминаем баланс до оплаты, чтобы страница возврата поняла,
      // что токены действительно зачислены. Сбой хранилища не должен
      // мешать оплате.
      const status = await fetchSubscriptionStatus().catch(() => null)
      try {
        sessionStorage.setItem(
          PENDING_KEY,
          JSON.stringify({
            pack: pack.id,
            tokens: pack.tokens,
            balance_before: status?.tokens_balance ?? null,
            ts: Date.now(),
          })
        )
      } catch {}

      const url = await createPayment(pack.id, pack.currency, locale)
      window.location.href = url
    } catch (e) {
      setError(e instanceof Error ? e.message : t("pay.createFailed"))
      setBusy(false)
    }
  }

  const discounted =
    pack.basePrice !== undefined && pack.basePrice !== pack.price

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-title"
    >
      <div className="w-full max-w-md rounded-none border border-line bg-surface p-6 space-y-5">
        <div className="space-y-1">
          <h2
            id="payment-title"
            className="text-lg font-serif font-semibold text-ink"
          >
            {t("pay.title")}
          </h2>
          <p className="text-xs text-muted">
            {t("pay.subtitle")}
          </p>
        </div>

        <div className="rounded-none border border-line divide-y divide-line">
          <div className="flex items-center justify-between px-4 py-3 gap-3">
            <span className="text-sm text-ink-soft">
              {pack.name}
            </span>
            <span className="text-sm font-semibold text-ink shrink-0">
              {discounted && (
                <span className="text-muted line-through font-normal mr-2">
                  {money(pack.basePrice as number)}
                </span>
              )}
              {money(pack.price)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 gap-3">
            <span className="text-sm text-ink-soft">
              {t("pay.tokens")}
            </span>
            <span className="text-sm font-semibold text-ink">
              {n(pack.tokens)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 gap-3">
            <span className="text-sm text-ink-soft">
              {t("pay.method")}
            </span>
            <span className="text-sm text-ink">
              {t("pay.methodValue")}
            </span>
          </div>
        </div>

        <p className="text-xs text-muted leading-relaxed">
          {pack.recurring ? t("pay.recurringNote") : t("pay.onceNote")}{" "}
          {t("pay.tokenRate")}
        </p>

        {error && (
          <div className="p-3 rounded-none bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-2">
          <button
            onClick={onClose}
            disabled={busy}
            className="w-full sm:flex-1 py-3 rounded-none border border-line text-ink-soft font-semibold text-sm hover:bg-ink/5 transition-colors disabled:opacity-50 min-h-[48px]"
          >
            {t("pay.cancel")}
          </button>
          <button
            onClick={pay}
            disabled={busy}
            className="w-full sm:flex-[2] py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors disabled:opacity-50 min-h-[48px] flex items-center justify-center gap-2"
          >
            {busy ? (
              <>
                <SpinnerIcon className="animate-spin h-4 w-4 shrink-0" />
                {t("pay.creating")}
              </>
            ) : (
              t("pay.goToPay", { price: money(pack.price) })
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
