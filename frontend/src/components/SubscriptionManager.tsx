"use client"

import { useEffect, useState } from "react"
import { getToken } from "@/lib/auth"
import { useI18n } from "@/components/LocaleProvider"
import { INTL_TAG } from "@/lib/i18n"

const API = process.env.NEXT_PUBLIC_API_URL || ""

interface SubStatus {
  status: string
  tokens_balance: number
  expires_at: string | null
  has_card: boolean
}

export default function SubscriptionManager() {
  const { locale, t, n } = useI18n()
  const [sub, setSub] = useState<SubStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [unsubscribing, setUnsubscribing] = useState(false)
  const [message, setMessage] = useState("")

  const fetchStatus = async () => {
    const token = getToken()
    if (!token) {
      setLoading(false)
      return
    }
    try {
      const res = await fetch(`${API}/api/subscription-status`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setSub(await res.json())
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const handleUnsubscribe = async () => {
    if (!confirm(t("sub.confirm"))) return
    setUnsubscribing(true)
    setMessage("")
    const token = getToken()
    try {
      const res = await fetch(`${API}/api/unsubscribe`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok) {
        setMessage(t("sub.cancelled"))
        fetchStatus()
      } else {
        setMessage(data.detail || t("sub.cancelFailed"))
      }
    } catch {
      setMessage(t("sub.cancelFailed"))
    } finally {
      setUnsubscribing(false)
    }
  }

  if (loading) return null
  if (!sub) return null

  const isPro = sub.status === "pro"
  const expiresDate = sub.expires_at
    ? new Date(sub.expires_at).toLocaleDateString(INTL_TAG[locale])
    : null

  return (
    <div className="w-full max-w-md mx-auto p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 space-y-4">
      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {t("sub.title")}
      </h3>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-500">{t("sub.status")}</span>
          <span className={isPro ? "text-emerald-600 font-semibold" : "text-zinc-400"}>
            {isPro ? t("sub.statusPro") : t("sub.statusFree")}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{t("sub.tokens")}</span>
          <span className="text-zinc-900 dark:text-zinc-100 font-medium">
            {n(sub.tokens_balance)}
          </span>
        </div>
        {expiresDate && (
          <div className="flex justify-between">
            <span className="text-zinc-500">{t("sub.expires")}</span>
            <span className="text-zinc-900 dark:text-zinc-100">{expiresDate}</span>
          </div>
        )}
        {sub.has_card && (
          <div className="flex justify-between">
            <span className="text-zinc-500">{t("sub.card")}</span>
            <span className="text-emerald-600">{t("sub.cardLinked")}</span>
          </div>
        )}
      </div>

      {isPro && (
        <button
          onClick={handleUnsubscribe}
          disabled={unsubscribing}
          className="w-full py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          {unsubscribing ? t("sub.unsubscribing") : t("sub.unsubscribe")}
        </button>
      )}

      {message && (
        <p className="text-xs text-center text-zinc-500">{message}</p>
      )}
    </div>
  )
}
