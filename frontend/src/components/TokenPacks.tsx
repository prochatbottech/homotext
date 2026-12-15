"use client"

import { useEffect, useState } from "react"
import { getToken, me } from "@/lib/auth"
import { trackEvent, GA_EVENT_PAY } from "@/lib/analytics"
import { fetchSubscriptionStatus } from "@/lib/api"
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
  // Доппакеты продаются только при активной подписке Pro.
  const [subActive, setSubActive] = useState<boolean | null>(null)

  const packs = extraPacks(locale)
  const currency = currencyFor(locale)

  useEffect(() => {
    if (!getToken()) {
      setSubActive(false)
      return
    }
    me()
      .then((u) => setReferred(u.referred))
      .catch(() => {})
    fetchSubscriptionStatus()
      .then((s) => setSubActive(Boolean(s.active)))
      .catch(() => setSubActive(false))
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
      currency,
    })
  }

  // Доппакеты доступны только при активной подписке Pro.
  if (subActive === false) {
    return (
      <p className="text-center text-xs text-muted leading-relaxed">
        {t("pricing.packsNeedPro")}
      </p>
    )
  }
  if (subActive === null) return null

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
            className="p-4 rounded-none border border-line bg-surface text-center hover:border-clay-border transition-colors"
          >
            <div className="font-serif font-semibold text-ink">
              {referred && (
                <span className="text-muted line-through text-xs mr-1">
                  {money(pack.price)}
                </span>
              )}
              {money(priceFor(pack.price))}
            </div>
            <div className="text-xs text-muted mt-0.5">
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
