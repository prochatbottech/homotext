"use client"

import { useEffect, useState } from "react"
import HumanizeDemo from "@/components/HumanizeDemo"
import Pricing from "@/components/Pricing"
import { getToken, setToken, clearToken, me, vkMiniAppAuth, vkLinkAccount, type User } from "@/lib/auth"

type Screen = "loading" | "outside" | "error" | "app"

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
  const [launch, setLaunch] = useState("")
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkEmail, setLinkEmail] = useState("")
  const [linkPassword, setLinkPassword] = useState("")
  const [linkBusy, setLinkBusy] = useState(false)
  const [linkError, setLinkError] = useState("")

  useEffect(() => {
    ;(async () => {
      await loadVkBridge()
      try {
        await vkBridge()?.send("VKWebAppInit")
      } catch {}

      // Launch-параметры VK приходят в query-строке: vk_app_id/vk_user_id/vk_ts/sign.
      const qs = window.location.search
      setLaunch(qs)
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
        setScreen("error")
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function submitLink(e: React.FormEvent) {
    e.preventDefault()
    setLinkBusy(true)
    setLinkError("")
    try {
      const r = await vkLinkAccount(launch, linkEmail.trim(), linkPassword)
      setToken(r.token)
      // HumanizeDemo читает токен при монтировании — перезагружаем страницу,
      // чтобы демо сразу работало уже от аккаунта сайта (с подпиской).
      window.location.reload()
      return
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : "Не удалось войти")
    } finally {
      setLinkBusy(false)
    }
  }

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
      </div>
    )
  }

  if (screen === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="text-xl font-serif font-semibold text-ink">HomoText</h1>
        <p className="mt-2 max-w-sm text-sm text-muted">Не удалось выполнить вход через ВКонтакте.</p>
        <p className="mt-3 max-w-sm text-xs text-red-600">{error}</p>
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

      {/* VK-вход создаёт отдельный аккаунт по vk_id. Если человек уже платит
          на сайте — даём войти в него и привязать VK к нему. */}
      {user && !user.email && (
        <div className="mx-auto mt-4 w-full max-w-md px-4">
          {!linkOpen ? (
            <button
              onClick={() => setLinkOpen(true)}
              className="w-full min-h-[44px] rounded-none border border-line bg-surface py-2.5 text-xs font-semibold text-ink transition-colors hover:border-clay-border"
            >
              Уже есть аккаунт HomoText? Войти в него
            </button>
          ) : (
            <form
              onSubmit={submitLink}
              className="space-y-2 rounded-none border border-line bg-surface p-3"
            >
              <p className="text-xs text-muted">
                Войдите в аккаунт сайта — доступ Pro и баланс подтянутся, VK привяжется к нему.
              </p>
              <input
                type="email"
                required
                value={linkEmail}
                onChange={(e) => setLinkEmail(e.target.value)}
                placeholder="Email"
                autoComplete="email"
                className="w-full rounded-none border border-line bg-surface px-3 py-2.5 text-sm text-ink-soft transition-colors focus:border-clay-border focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={linkPassword}
                onChange={(e) => setLinkPassword(e.target.value)}
                placeholder="Пароль"
                autoComplete="current-password"
                className="w-full rounded-none border border-line bg-surface px-3 py-2.5 text-sm text-ink-soft transition-colors focus:border-clay-border focus:outline-none"
              />
              <button
                type="submit"
                disabled={linkBusy}
                className="w-full min-h-[44px] rounded-none bg-ink py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-hover disabled:opacity-40"
              >
                {linkBusy ? "Входим…" : "Войти и привязать VK"}
              </button>
              {linkError && <p className="text-xs text-red-600">{linkError}</p>}
            </form>
          )}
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
