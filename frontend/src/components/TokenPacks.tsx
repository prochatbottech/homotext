"use client"

import { useEffect, useState } from "react"
import { getToken, me } from "@/lib/auth"
import { trackEvent, GA_EVENT_PAY } from "@/lib/analytics"
import { currencyFor, useI18n } from "@/components/LocaleProvider"
import PaymentModal, { type PaymentPack } from "@/components/PaymentModal"
import { extraPacks } from "@/lib/pricing"

/**
 * Выбор пакета токенов: сетка цен + форма оплаты поверх.
 * Используется и в тарифах на лендинге, и в модалке «Докупить токены».
 */
export default function TokenPacks({ onError }: { onError?: (message: string) => void }) {
  const { locale, t, n, money } = useI18n()
  const [payPack, setPayPack] = useState<PaymentPack | null>(null)
  const [referred, setReferred] = useState(false)

  const packs = extraPacks(locale)
  const currency = currencyFor(locale)

  useEffect(() => {
    if (!getToken()) return
    me()
      .then((u) => setReferred(u.referred))
      .catch(() => {})
  }, [])

  const priceFor = (price: number) => (referred ? Math.round(price * 0.8) : price)

  const openPay = (packId: string) => {
    // Событие GA4: клик по кнопке оплаты в тарифах (пакет токенов).
    trackEvent(GA_EVENT_PAY, { pack: packId, auth: getToken() ? "1" : "0" })
    if (!getToken()) {
      onError?.(t("pricing.loginToPay"))
      return
    }
    const pack = packs.find((p) => p.id === packId)
    if (!pack) return
    setPayPack({
      id: pack.id,
      name: t(pack.nameKey),
      tokens: pack.tokens,
      price: priceFor(pack.price),
      basePrice: referred ? pack.price : undefined,
      recurring: false,
      currency,
    })
  }

  return (
    <>
      {referred && (
        <p className="text-center text-xs text-emerald-600 mb-3">
          {t("pricing.refDiscount")}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {packs.map((pack) => (
          <button
            key={pack.id}
            onClick={() => openPay(pack.id)}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-center hover:border-accent-border transition-colors"
          >
            <div className="font-bold text-zinc-900 dark:text-zinc-100">
              {referred && (
                <span className="text-zinc-400 dark:text-zinc-500 line-through text-xs mr-1">
                  {money(pack.price)}
                </span>
              )}
              {money(priceFor(pack.price))}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {t("pricing.tokens", { n: n(pack.tokens) })}
            </div>
          </button>
        ))}
      </div>

      <PaymentModal
        key={payPack?.id ?? "none"}
        pack={payPack}
        onClose={() => setPayPack(null)}
      />
    </>
  )
}
