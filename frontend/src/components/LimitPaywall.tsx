"use client"

import { useEffect, useState } from "react"
import PaymentModal, { type PaymentPack } from "@/components/PaymentModal"
import { currencyFor, useI18n } from "@/components/LocaleProvider"
import { extraPacks, proPack } from "@/lib/pricing"
import { trackEvent } from "@/lib/analytics"

/**
 * Paywall при исчерпании бесплатных попыток (decoy-эффект):
 * разовый пакет 50 000 токенов / 290 ₽ (приманка) vs PRO 490 ₽/мес.
 * Открывает существующий PaymentModal — оплата картой/СБП, без Stars.
 */
export default function LimitPaywall({ onClose }: { onClose: () => void }) {
  const { locale, t, n, money } = useI18n()
  const [pack, setPack] = useState<PaymentPack | null>(null)
  const currency = currencyFor(locale)
  const pro = proPack(locale)
  const once = extraPacks(locale).find((p) => p.id === "pack_s")!

  useEffect(() => {
    trackEvent("paywall_viewed")
  }, [])

  return (
    <>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-ink/60 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="paywall-title"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md rounded-none border border-line bg-surface p-6 space-y-5 text-left"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <h3 id="paywall-title" className="text-lg font-serif font-semibold text-ink">
              {t("paywall.title")}
            </h3>
            <button
              onClick={onClose}
              aria-label={t("header.close")}
              className="shrink-0 w-8 h-8 rounded-none text-muted hover:text-ink text-sm font-bold"
            >
              ✕
            </button>
          </div>

          <p className="text-sm text-ink-soft leading-relaxed">{t("paywall.stop")}</p>

          <ul className="text-sm text-ink-soft space-y-1.5">
            <li className="flex gap-2">
              <span className="text-emerald-500 shrink-0">✓</span>
              <span>{t("paywall.value1")}</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500 shrink-0">✓</span>
              <span>{t("paywall.value2")}</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500 shrink-0">✓</span>
              <span>{t("paywall.value3")}</span>
            </li>
          </ul>

          <div className="space-y-3">
            <button
              onClick={() =>
                setPack({
                  id: once.id,
                  name: t(once.nameKey),
                  tokens: once.tokens,
                  price: once.price,
                  recurring: false,
                  currency,
                })
              }
              className="w-full flex flex-col gap-0.5 rounded-none border border-line bg-surface px-4 py-3 text-left hover:bg-ink/5 transition-colors min-h-[56px]"
            >
              <span className="font-semibold text-ink">
                📦 {n(once.tokens)} {t("paywall.tokens")} — {money(once.price)}
              </span>
              <span className="text-xs text-muted">{t("paywall.once")}</span>
            </button>

            <button
              onClick={() =>
                setPack({
                  id: pro.id,
                  name: t(pro.nameKey),
                  tokens: pro.tokens,
                  price: pro.price,
                  recurring: pro.recurring,
                  currency,
                })
              }
              className="w-full flex flex-col gap-0.5 rounded-none border border-clay-border bg-clay-soft/40 px-4 py-3 text-left hover:bg-clay-soft transition-colors min-h-[56px]"
            >
              <span className="font-semibold text-ink">
                🚀 PRO — {money(pro.price)}/{t("pricing.period")}{" "}
                <span className="font-mono text-xs text-clay-text">· {t("paywall.best")}</span>
              </span>
              <span className="text-xs text-ink-soft">✓ {t("paywall.allTools")}</span>
              <span className="text-xs text-ink-soft">✓ {t("paywall.timeSaved")}</span>
              <span className="text-xs text-muted">
                {n(pro.tokens)} {t("paywall.tokens")}
              </span>
            </button>
          </div>

          <p className="text-[11px] text-muted">{t("paywall.note")}</p>
        </div>
      </div>

      <PaymentModal key={pack?.id ?? "none"} pack={pack} onClose={() => setPack(null)} />
    </>
  )
}
