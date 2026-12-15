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
  const [isOpen, setIsOpen] = useState(false)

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
      currency,
    })
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-8">
      {/* У действующей подписки вместо предложения о покупке — её статус */}
      {subscribed ? (
        <SubscriptionStatusPanel />
      ) : (
        <div className="p-6 sm:p-8 rounded-none border border-clay-border bg-surface text-center space-y-5">
          <div>
            <span className="inline-block px-3 py-1 rounded-none bg-clay-soft text-clay-text font-mono text-xs font-semibold uppercase tracking-wide">
              {t("pricing.badge")}
            </span>
          </div>

          <div>
            <span className="text-4xl font-serif font-semibold text-ink">
              {money(pro.price)}
            </span>
            <span className="text-muted text-sm ml-1">
              / {t("pricing.period")}
            </span>
          </div>

          <div className="text-ink-soft text-sm font-medium">
            {t("pricing.tokensPerMonth", { n: n(pro.tokens) })}
          </div>

          <p className="text-xs sm:text-sm text-muted">
            {t("pricing.timeSaved")}
          </p>

          <details className="text-left rounded-none border border-line px-3 py-2.5">
            <summary className="cursor-pointer text-xs font-semibold text-ink-soft">
              {t("pricing.whatIsToken")}
            </summary>
            <p className="mt-2 text-xs text-muted leading-relaxed">
              {t("pricing.tokenExplainer", { n: n(pro.tokens) })}
            </p>
          </details>

          <ul className="text-sm text-ink-soft space-y-2 text-left">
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
            className="w-full py-3.5 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-base hover:bg-ink-hover transition-colors min-h-[48px]"
          >
            {t("pricing.subscribe", {
              price: money(pro.price),
              period: t("pricing.period"),
            })}
          </button>
        </div>
      )}

      {/* Доппакеты токенов (только при активном доступе Pro) */}
      <div>
        {subscribed && (
          <p className="text-center text-xs text-muted mb-3">
            {t("pricing.more")}
          </p>
        )}
        <TokenPacks onError={setError} />
      </div>

      {/* B2B: командный тариф (ранний доступ) */}
      <div className="text-center">
        <button
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center px-5 py-3 rounded-none border border-line text-ink font-semibold text-sm hover:bg-ink/5 transition-colors min-h-[44px]"
        >
          {t("pricing.teamButton")}
        </button>
      </div>

      {error && <p className="text-xs text-red-500 text-center">{error}</p>}

      <p className="text-[11px] text-muted leading-relaxed text-center">
        {t("pricing.paymentNote")}
      </p>

      {/* key — чтобы при смене пакета модалка открывалась с чистым состоянием */}
      <PaymentModal
        key={payPack?.id ?? "none"}
        pack={payPack}
        onClose={() => setPayPack(null)}
      />

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-plan-title"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-none border border-line bg-surface p-6 space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="team-plan-title"
                className="text-lg font-serif font-semibold text-ink"
              >
                {t("pricing.teamTitle")}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                aria-label={t("header.close")}
                className="shrink-0 w-8 h-8 rounded-none text-muted hover:text-ink text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-ink-soft leading-relaxed">
              {t("pricing.teamText")}
            </p>
            <a
              href="https://t.me/homotext_support"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center px-5 py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors min-h-[44px]"
            >
              {t("pricing.teamCta")}
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
