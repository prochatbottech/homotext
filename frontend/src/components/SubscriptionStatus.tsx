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
        ? "text-zinc-400"
        : "text-zinc-900 dark:text-zinc-100 font-medium"
  return (
    <div className="flex justify-between gap-3">
      <span className="text-zinc-500">{label}</span>
      <span className={`text-right ${color}`}>{value}</span>
    </div>
  )
}

export default function SubscriptionStatus() {
  const { locale, t, n } = useI18n()
  const [sub, setSub] = useState<SubStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")

  const load = async () => {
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
  }

  useEffect(() => {
    load()
  }, [])

  const cancel = async () => {
    if (!confirm(t("sub.confirm"))) return
    setBusy(true)
    setMessage("")
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
      })
      const data = await res.json()
      setMessage(res.ok ? t("sub.cancelled") : data.detail || t("sub.cancelFailed"))
      if (res.ok) await load()
    } catch {
      setMessage(t("sub.cancelFailed"))
    } finally {
      setBusy(false)
    }
  }

  if (loading || !sub) return null

  const until = sub.expires_at
    ? new Date(sub.expires_at).toLocaleDateString(INTL_TAG[locale])
    : null
  const statusLabel = sub.active
    ? until
      ? t("sub.activeUntil", { date: until })
      : t("sub.active")
    : sub.expires_at
      ? t("sub.expired")
      : t("sub.none")

  return (
    <div className="w-full max-w-md mx-auto p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 space-y-3 text-left">
      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {t("sub.title")}
      </h3>

      <div className="space-y-2 text-sm">
        <Row
          label={t("sub.status")}
          value={statusLabel}
          tone={sub.active ? "ok" : "muted"}
        />
        {sub.active && until && <Row label={t("sub.expires")} value={until} />}
        {sub.active && (
          <Row label={t("sub.limit")} value={t("sub.limitValue", { n: n(sub.limit) })} />
        )}
        <Row label={t("sub.spent")} value={n(sub.spent)} />
        <Row label={t("sub.remaining")} value={n(sub.tokens_balance)} />
        {sub.active && sub.auto_renew && (
          <Row label={t("sub.renew")} value={t("sub.renewOn")} />
        )}
      </div>

      {sub.active && !sub.auto_renew && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {t("sub.renewOff")}
        </p>
      )}

      {sub.active && sub.auto_renew && (
        <button
          onClick={cancel}
          disabled={busy}
          className="w-full py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          {busy ? t("sub.unsubscribing") : t("sub.unsubscribe")}
        </button>
      )}

      {message && <p className="text-xs text-zinc-500">{message}</p>}
    </div>
  )
}
