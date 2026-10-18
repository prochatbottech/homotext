"use client"

import { useEffect, useState } from "react"
import { getToken } from "@/lib/auth"
import { trackEvent, GA_EVENT_PAY } from "@/lib/analytics"
import { currencyFor, useI18n } from "@/components/LocaleProvider"
import { fetchSubscriptionStatus, type SubscriptionStatus } from "@/lib/api"
import PaymentModal, { type PaymentPack } from "@/components/PaymentModal"
import SubscriptionStatusPanel from "@/components/SubscriptionStatus"
import TokenPacks from "@/components/TokenPacks"
import { proPack } from "@/lib/pricing"

export default function Pricing() {
  const { locale, t, n, money } = useI18n()
  const [payPack, setPayPack] = useState<PaymentPack | null>(null)
  const [error, setError] = useState("")
  const [sub, setSub] = useState<SubscriptionStatus | null>(null)

  const pro = proPack(locale)
  const currency = currencyFor(locale)
  const subscribed = Boolean(sub?.active)

  useEffect(() => {
    if (!getToken()) return
    fetchSubscriptionStatus()
      .then(setSub)
      .catch(() => {})
  }, [])

  const openSubscribe = () => {
    // Событие GA4: клик по кнопке оплаты в тарифах.
    trackEvent(GA_EVENT_PAY, { pack: "pro", auth: getToken() ? "1" : "0" })
    if (!getToken()) {
      setError(t("pricing.loginToPay"))
      return
    }
    setError("")
    setPayPack({
      id: "pro",
      name: t(pro.nameKey),
      tokens: pro.tokens,
      price: pro.price,
      recurring: pro.recurring,
      currency,
    })
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-8">
      {/* У действующей подписки вместо предложения о покупке — её статус */}
      {subscribed ? (
        <SubscriptionStatusPanel />
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl border-2 border-accent-border bg-white dark:bg-zinc-900 text-center space-y-5 shadow-sm">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-accent-soft text-accent-text text-xs font-bold uppercase tracking-wide">
              {t("pricing.badge")}
            </span>
          </div>

          <div>
            <span className="text-4xl font-extrabold text-zinc-900 dark:text-zinc-100">
              {money(pro.price)}
            </span>
            <span className="text-zinc-400 dark:text-zinc-500 text-sm ml-1">
              / {t("pricing.period")}
            </span>
          </div>

          <div className="text-zinc-600 dark:text-zinc-300 text-sm font-medium">
            {t("pricing.tokensPerMonth", { n: n(pro.tokens) })}
          </div>

          <details className="text-left rounded-xl border border-zinc-200 dark:border-zinc-700 px-3 py-2.5">
            <summary className="cursor-pointer text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              {t("pricing.whatIsToken")}
            </summary>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {t("pricing.tokenExplainer", { n: n(pro.tokens) })}
            </p>
          </details>

          <ul className="text-sm text-zinc-600 dark:text-zinc-300 space-y-2 text-left">
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
              <span>{t("pricing.feature1", { n: n(pro.tokens) })}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
              <span>{t("pricing.feature2")}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
              <span>{t("pricing.feature3")}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
              <span>{t("pricing.feature4")}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
              <span>{t("pricing.feature5")}</span>
            </li>
          </ul>

          <button
            onClick={openSubscribe}
            className="w-full py-3.5 rounded-xl bg-accent text-white font-bold text-base hover:bg-accent-hover transition-colors min-h-[48px]"
          >
            {t("pricing.subscribe", {
              price: money(pro.price),
              period: t("pricing.period"),
            })}
          </button>
        </div>
      )}

      {/* Доппакеты токенов */}
      <div>
        <p className="text-center text-xs text-zinc-400 dark:text-zinc-500 mb-3">
          {t("pricing.more")}
        </p>
        <TokenPacks onError={setError} />
      </div>

      {error && <p className="text-xs text-red-500 text-center">{error}</p>}

      <p className="text-[11px] text-zinc-400 dark:text-zinc-500 leading-relaxed text-center">
        {t("pricing.paymentNote")}
      </p>

      {/* key — чтобы при смене пакета модалка открывалась с чистым состоянием */}
      <PaymentModal
        key={payPack?.id ?? "none"}
        pack={payPack}
        onClose={() => setPayPack(null)}
      />
    </div>
  )
}
