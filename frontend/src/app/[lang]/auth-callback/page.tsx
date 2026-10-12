"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { getRef } from "@/lib/affiliate"
import { useI18n } from "@/components/LocaleProvider"
import type { TranslationKey } from "@/lib/i18n"

const STATE_KEY = "homotext_yandex_state"
const MODE_KEY = "homotext_yandex_mode"
const API_BASE = process.env.NEXT_PUBLIC_API_URL || ""

type YandexMode = "login" | "register" | "link"

const MODES: YandexMode[] = ["login", "register", "link"]

function parseMode(value: string | null | undefined): YandexMode | null {
  return MODES.includes(value as YandexMode) ? (value as YandexMode) : null
}

/** Ключ статуса на каждый режим. Текст берётся из словаря, не из литерала. */
const STATUS_KEY: Record<YandexMode, TranslationKey> = {
  login: "auth.statusLogin",
  register: "auth.statusRegister",
  link: "auth.statusLink",
}

export default function AuthCallbackPage() {
  const { t, href } = useI18n()
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get("code")
    const state = params.get("state") || ""
    // Обратная совместимость: старый флаг link=1.
    const initialMode =
      parseMode(params.get("mode")) ??
      (params.get("link") === "1" ? "link" : "login")

    if (!code) {
      // Старт: режим кодируем первым сегментом state — Яндекс возвращает его
      // дословно, поэтому режим переживает редирект через oauth.yandex.ru.
      const nonce =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID().replace(/-/g, "")
          : `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
      const fullState = `${initialMode}.${nonce}`
      try {
        sessionStorage.setItem(STATE_KEY, fullState)
        sessionStorage.setItem(MODE_KEY, initialMode)
      } catch {}
      window.location.replace(
        `${API_BASE}/api/yandex-auth/start?state=${encodeURIComponent(fullState)}`
      )
      return
    }

    let expected = ""
    try {
      expected = sessionStorage.getItem(STATE_KEY) || ""
    } catch {}

    if (expected && state && expected !== state) {
      const raf = requestAnimationFrame(() => {
        setStatus("")
        setError(t("auth.stateFailed"))
      })
      return () => cancelAnimationFrame(raf)
    }

    // Режим берём из state (если браузер восстановил вкладку — из sessionStorage),
    // и только из белого списка.
    let storedMode: string | null = null
    try {
      storedMode = sessionStorage.getItem(MODE_KEY)
    } catch {}
    const mode = parseMode(state.split(".")[0]) ?? parseMode(storedMode) ?? "login"

    const exchange = async () => {
      setStatus(t(STATUS_KEY[mode]))
      try {
        const token = mode === "link" ? localStorage.getItem("homotext_token") || "" : ""
        if (mode === "link" && !token) {
          throw new Error(t("auth.loginFirst"))
        }
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        }
        if (mode === "link") headers["Authorization"] = `Bearer ${token}`

        const res =
          mode === "link"
            ? await fetch(`${API_BASE}/api/link-yandex`, {
                method: "POST",
                headers,
                body: JSON.stringify({ code }),
              })
            : await fetch(`${API_BASE}/api/yandex-auth`, {
                method: "POST",
                headers,
                body: JSON.stringify({ code, mode, ref: getRef() || undefined }),
              })
        if (!res.ok) {
          const e = await res.json().catch(() => ({}))
          const err = new Error(e.detail || t("auth.yandexFailed"))
          ;(err as Error & { status?: number }).status = res.status
          throw err
        }
        const data = await res.json()
        try {
          sessionStorage.removeItem(STATE_KEY)
          sessionStorage.removeItem(MODE_KEY)
        } catch {}

        // Попап: отдаём результат родительскому окну и закрываемся — вкладка
        // пользователя не перезагружается и не теряет состояние.
        if (window.opener) {
          window.opener.postMessage(
            mode === "link"
              ? // В режиме привязки токен НЕ передаём: родитель сохраняет свой.
                { type: "homotext-auth", mode: "link", user: data }
              : { type: "homotext-auth", mode, token: data.token, user: data.user },
            window.location.origin
          )
          window.close()
          return
        }

        if (mode !== "link") {
          localStorage.setItem("homotext_token", data.token)
        }
        setStatus(t("auth.done"))
        setTimeout(() => window.location.replace("/"), 600)
      } catch (e) {
        const message = e instanceof Error ? e.message : t("auth.error")
        const statusCode = (e as Error & { status?: number }).status
        setStatus("")
        setError(message)
        // Попап не закрываем — показываем ошибку, окно можно закрыть вручную.
        if (window.opener) {
          window.opener.postMessage(
            {
              type: "homotext-auth",
              mode,
              error: message,
              code: statusCode === 404 ? "no_account" : undefined,
            },
            window.location.origin
          )
        }
      }
    }

    exchange()
  }, [])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16 text-center">
      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">
        HomoText
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
        {t("auth.title")}
      </p>

      {status && <p className="text-sm text-accent">{status}</p>}
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      <Link
        href={href("/")}
        className="mt-6 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        {t("auth.backHome")}
      </Link>
    </div>
  )
}
