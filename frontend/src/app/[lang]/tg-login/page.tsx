"use client"

import { useEffect, useState } from "react"
import { getRef } from "@/lib/affiliate"
import { parseTgAuthResult } from "@/lib/auth"
import { trackEvent } from "@/lib/analytics"
import { useI18n } from "@/components/LocaleProvider"

const BOT_ID = "8951912426"
const ORIGIN = "https://homotext.ru/tg-login"

type ChromeExtensionApi = {
  runtime?: {
    sendMessage: (
      extensionId: string,
      message: unknown,
      callback?: () => void
    ) => void
  }
}

// Страница открывается и как попап сайта, и как окно расширения (?ext=<id>).
// Во втором случае window.opener отсутствует — результат уходит в service worker
// расширения через chrome.runtime.sendMessage (нужен externally_connectable).
function sendToExtension(extId: string, payload: unknown): boolean {
  const api = (globalThis as { chrome?: ChromeExtensionApi }).chrome
  if (!extId || !api?.runtime?.sendMessage) return false
  api.runtime.sendMessage(extId, payload, () => {})
  return true
}

export default function TgLoginPage() {
  const { t, href } = useI18n()
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const m = window.location.hash.match(/tgAuthResult=([^&]+)/)
    if (m) {
      window.location.hash = ""
      const tgUser = parseTgAuthResult(m[1])
      if (!tgUser) {
        setError(t("tg.badData"))
        return
      }
      loginWithTg(tgUser)
      return
    }

    // Открыто попапом из модалки входа — сразу уходим на oauth.telegram.org,
    // чтобы пользователю не пришлось нажимать кнопку ещё раз.
    const isPopup = new URLSearchParams(window.location.search).get("popup") === "1"
    if (isPopup && window.opener) {
      window.location.replace(oauth)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function loginWithTg(tgUser: Record<string, unknown>) {
    setStatus(t("tg.signingIn"))
    try {
      const res = await fetch("/api/telegram-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auth_data: tgUser, ref: getRef() || undefined }),
      })
      if (!res.ok) {
        const e = await res.json().catch(() => ({}))
        throw new Error(e.detail || t("tg.error"))
      }
      const data = await res.json()
      trackEvent("login_telegram", { provider: "telegram" })

      // Окно расширения: оконного opener нет, отдаём результат в service worker.
      const extId = new URLSearchParams(window.location.search).get("ext") || ""
      if (
        sendToExtension(extId, {
          type: "tgAuth",
          token: data.token,
          user: data.user,
        })
      ) {
        setStatus(t("tg.doneClose"))
        setTimeout(() => window.close(), 1200)
        return
      }

      // Попап сайта: отдаём токен родительскому окну и закрываемся — вкладка
      // пользователя при этом не перезагружается и не теряет состояние.
      if (window.opener) {
        window.opener.postMessage(
          { type: "homotext-auth", token: data.token, user: data.user },
          window.location.origin
        )
        window.close()
        return
      }

      localStorage.setItem("homotext_token", data.token)
      setStatus(t("tg.done"))
      setTimeout(() => (window.location.href = "/"), 800)
    } catch (e) {
      setStatus("")
      setError(e instanceof Error ? e.message : t("tg.error"))
    }
  }

  const oauth = `https://oauth.telegram.org/auth?bot_id=${BOT_ID}&origin=${encodeURIComponent(ORIGIN)}&request_access=write&embed=0`

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16 text-center">
      <h1 className="text-xl font-serif font-semibold text-ink mb-1">
        HomoText
      </h1>
      <p className="text-sm text-muted mb-6">
        {t("tg.title")}
      </p>

      <a
        href={oauth}
        className="w-full max-w-xs px-6 py-3 rounded-none bg-[#1c93e3] text-white font-semibold text-sm text-center hover:bg-[#1a83c9] transition-colors"
      >
        {t("tg.button")}
      </a>

      {status && <p className="mt-4 text-sm text-emerald-600">{status}</p>}
      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
      <a
        href={href("/")}
        className="mt-6 text-sm text-muted hover:text-ink"
      >
        {t("auth.backHome")}
      </a>
    </div>
  )
}
