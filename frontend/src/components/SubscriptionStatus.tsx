"use client"

import { useEffect, useState } from "react"
import { fetchSubscriptionStatus, type SubscriptionStatus as SubStatus } from "@/lib/api"
import { getToken } from "@/lib/auth"
import { useI18n } from "@/components/LocaleProvider"
import { INTL_TAG } from "@/lib/i18n"

function Row({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: "ok" | "muted"
}) {
  const color =
    tone === "ok"
      ? "text-emerald-600 font-semibold"
      : tone === "muted"
        ? "text-muted"
        : "text-ink font-medium"
  return (
    <div className="flex justify-between gap-3">
      <span className="text-ink-soft">{label}</span>
      <span className={`text-right ${color}`}>{value}</span>
    </div>
  )
}

export default function SubscriptionStatus() {
  const { locale, t, n } = useI18n()
  const [sub, setSub] = useState<SubStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      if (!getToken()) {
        setLoading(false)
        return
      }
      try {
        setSub(await fetchSubscriptionStatus())
      } catch {
        // Сеть или протухшая сессия — блок просто не показываем.
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading || !sub) return null

  const until = sub.expires_at
    ? new Date(sub.expires_at).toLocaleDateString(INTL_TAG[locale])
    : null
  // Токены могут быть доступны и без активного периода (наследие — покупатели
  // токен-пакетов): «Нет активного доступа» в этом случае было бы неправдой.
  const usable = sub.active || sub.pro_access
  const statusLabel = usable
    ? until
      ? t("sub.activeUntil", { date: until })
      : t("sub.active")
    : sub.expires_at
      ? t("sub.expired")
      : t("sub.none")

  return (
    <div className="w-full max-w-md mx-auto p-5 rounded-none border border-line bg-surface space-y-3 text-left">
      <h3 className="text-base font-serif font-semibold text-ink">
        {t("sub.title")}
      </h3>

      <div className="space-y-2 text-sm">
        <Row
          label={t("sub.status")}
          value={statusLabel}
          tone={usable ? "ok" : "muted"}
        />
        {sub.active && until && <Row label={t("sub.expires")} value={until} />}
        {sub.active && (
          <Row label={t("sub.limit")} value={t("sub.limitValue", { n: n(sub.limit) })} />
        )}
        <Row label={t("sub.spent")} value={n(sub.spent)} />
        <Row label={t("sub.remaining")} value={n(sub.tokens_balance)} />
      </div>
    </div>
  )
}
