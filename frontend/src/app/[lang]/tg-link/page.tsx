"use client"

import { useEffect, useState } from "react"
import { useI18n } from "@/components/LocaleProvider"

const BOT_ID = "8951912426"
const ORIGIN = "https://homotext.ru/tg-link"

export default function TgLinkPage() {
  const { t, href } = useI18n()
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const m = window.location.hash.match(/tgAuthResult=([^&]+)/)
    if (!m) return
    window.location.hash = ""
    let tgUser: Record<string, unknown>
    try {
      tgUser = JSON.parse(decodeURIComponent(m[1]))
    } catch {
      setError(t("tg.badData"))
      return
    }
    linkWithTg(tgUser)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function linkWithTg(tgUser: Record<string, unknown>) {
    setStatus(t("tg.linking"))
    const token = localStorage.getItem("homotext_token") || ""
    try {
      const res = await fetch("/api/link-telegram", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ auth_data: tgUser }),
      })
      if (!res.ok) {
        const e = await res.json().catch(() => ({}))
        throw new Error(e.detail || t("tg.linkFailed"))
      }
      setStatus(t("tg.linked"))
      setTimeout(() => (window.location.href = href("/")), 800)
    } catch (e) {
      setStatus("")
      setError(e instanceof Error ? e.message : t("tg.error"))
    }
  }

  const oauth = `https://oauth.telegram.org/auth?bot_id=${BOT_ID}&origin=${encodeURIComponent(ORIGIN)}&request_access=write&embed=0`

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16 text-center">
      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">
        HomoText
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
        {t("tg.linkTitle")}
      </p>

      <a
        href={oauth}
        className="w-full max-w-xs px-6 py-3 rounded-xl bg-[#1c93e3] text-white font-semibold text-sm text-center hover:bg-[#1a83c9] transition-colors"
      >
        {t("account.tgLink")}
      </a>

      {status && <p className="mt-4 text-sm text-emerald-600">{status}</p>}
      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
      <a
        href={href("/")}
        className="mt-6 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        {t("auth.backHome")}
      </a>
    </div>
  )
}
