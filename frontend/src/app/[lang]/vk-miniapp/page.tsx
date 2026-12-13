"use client"

import { useEffect, useState } from "react"
import HumanizeDemo from "@/components/HumanizeDemo"
import Pricing from "@/components/Pricing"
import { getToken, setToken, clearToken, me, vkMiniAppAuth, type User } from "@/lib/auth"

type Screen = "loading" | "outside" | "app"

type VkBridge = {
  send: (method: string, params?: Record<string, unknown>) => Promise<unknown>
}

function vkBridge(): VkBridge | null {
  if (typeof window === "undefined") return null
  return (window as unknown as { vkBridge?: VkBridge }).vkBridge ?? null
}

function loadVkBridge(): Promise<void> {
  if (vkBridge()) return Promise.resolve()
  return new Promise((resolve) => {
    const s = document.createElement("script")
    s.src = "https://unpkg.com/@vkontakte/vk-bridge/dist/browser.min.js"
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => resolve()
    document.body.appendChild(s)
  })
}

export default function VkMiniAppPage() {
  const [screen, setScreen] = useState<Screen>("loading")
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    ;(async () => {
      await loadVkBridge()
      try {
        await vkBridge()?.send("VKWebAppInit")
      } catch {}

      // Launch-параметры VK приходят в query-строке: vk_app_id/vk_user_id/vk_ts/sign.
      const qs = window.location.search
      if (!qs.includes("vk_user_id=") || !qs.includes("sign=")) {
        setScreen("outside")
        return
      }

      // Уже есть сессия (localStorage мог сохраниться в WebView).
      if (getToken()) {
        try {
          const u = await me()
          setUser(u)
          setScreen("app")
          return
        } catch {
          clearToken()
        }
      }

      try {
        const r = await vkMiniAppAuth(qs)
        setToken(r.token)
        setUser(r.user)
        setScreen("app")
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка входа")
        setScreen("outside")
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (screen === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        Загрузка…
      </div>
    )
  }

  if (screen === "outside") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="text-xl font-serif font-semibold text-ink">HomoText</h1>
        <p className="mt-2 max-w-sm text-sm text-muted">
          Откройте приложение внутри ВКонтакте — авто-вход работает только там.
        </p>
        {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      {user && (
        <div className="flex items-center justify-between px-4 pt-4">
          <span className="text-xs text-muted">
            {user.email || `vk:${user.vk_id}`}
          </span>
          <span className="rounded-none bg-clay-soft px-3 py-1 text-xs font-semibold text-clay-text">
            {user.tokens_balance.toLocaleString("ru-RU")} токенов
          </span>
        </div>
      )}
      <section className="flex flex-col items-center px-4 py-10">
        <HumanizeDemo />
      </section>
      <section className="flex flex-col items-center px-4 pb-16">
        <Pricing />
      </section>
    </div>
  )
}
