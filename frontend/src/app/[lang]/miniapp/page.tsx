"use client"

import { useEffect, useState } from "react"
import HumanizeDemo from "@/components/HumanizeDemo"
import Pricing from "@/components/Pricing"
import {
  getToken,
  setToken,
  clearToken,
  me,
  login,
  miniAppAuth,
  miniAppLink,
  miniAppRegister,
  type User,
} from "@/lib/auth"

type TgWebApp = {
  initData: string
  initDataUnsafe: {
    user?: { id: number; first_name?: string; username?: string }
  }
  colorScheme: "light" | "dark"
  themeParams: Record<string, string>
  ready(): void
  expand(): void
  close(): void
}

function tg(): TgWebApp | null {
  if (typeof window === "undefined") return null
  return (window as unknown as { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp ?? null
}

type Screen = "loading" | "auth" | "app"

export default function MiniAppPage() {
  const [screen, setScreen] = useState<Screen>("loading")
  const [inTelegram, setInTelegram] = useState(false)
  const [tgUser, setTgUser] = useState<TgWebApp["initDataUnsafe"]["user"] | null>(null)
  const [initData, setInitData] = useState("")
  const [user, setUser] = useState<User | null>(null)
  const [tab, setTab] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [bgColor, setBgColor] = useState<string | undefined>()

  useEffect(() => {
    const w = tg()
    if (w && w.initData) {
      boot(w)
      return
    }
    // SDK нет (или пустой initData) — подтягиваем скрипт. В обычном браузере
    // initData так и останется пустым: авто-вход по Telegram недоступен, но
    // экран входа всё равно показываем — пользователь войдёт по email+паролю.
    const s = document.createElement("script")
    s.src = "https://telegram.org/js/telegram-web-app.js"
    s.async = true
    s.onload = () => {
      const w2 = tg()
      if (w2 && w2.initData) boot(w2)
      else setScreen("auth")
    }
    s.onerror = () => setScreen("auth")
    document.body.appendChild(s)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function boot(w: TgWebApp) {
    try {
      w.ready()
      w.expand()
      document.documentElement.classList.toggle("dark", w.colorScheme === "dark")
      setBgColor(w.themeParams?.secondary_bg_color || w.themeParams?.bg_color)
    } catch {}
    setInitData(w.initData)
    setTgUser(w.initDataUnsafe?.user ?? null)
    setInTelegram(true)

    // уже есть сессия (localStorage мог сохраниться в WebView)
    if (getToken()) {
      me()
        .then((u) => {
          setUser(u)
          setScreen("app")
        })
        .catch(() => {
          clearToken()
          setScreen("auth")
        })
    } else {
      setScreen("auth")
    }
  }

  async function run(fn: () => Promise<{ token: string; user: User }>) {
    setBusy(true)
    setError("")
    try {
      const r = await fn()
      setToken(r.token)
      setUser(r.user)
      setScreen("app")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка")
    } finally {
      setBusy(false)
    }
  }

  if (screen === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        Загрузка…
      </div>
    )
  }

  const hasInitData = Boolean(initData)

  if (screen === "auth") {
    return (
      <div
        className="flex min-h-screen flex-col items-center px-4 py-8"
        style={bgColor ? { backgroundColor: bgColor } : undefined}
      >
        <div className="w-full max-w-sm">
          <div className="mb-6 text-center">
            <h1 className="text-xl font-serif font-semibold tracking-tight text-ink">
              HomoText
            </h1>
            <p className="mt-1 text-xs text-muted">
              {!hasInitData
                ? "Войди в аккаунт HomoText — тот же, что на сайте: лимиты и токены будут общими."
                : tgUser?.first_name
                  ? `Привет, ${tgUser.first_name}! Свяжи аккаунты — баланс будет общим.`
                  : "Свяжи аккаунт сайта с ботом — баланс будет общим."}
            </p>
          </div>

          {hasInitData && (
            <button
              onClick={() => run(() => miniAppAuth(initData))}
              disabled={busy}
              className="mb-5 w-full rounded-b-md rounded-t-none bg-ink py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-hover disabled:opacity-50"
            >
              {busy ? "Вхожу…" : `Продолжить как ${tgUser?.first_name || tgUser?.username || "пользователь Telegram"}`}
            </button>
          )}

          <div className="rounded-none border border-line bg-surface p-4">
            {hasInitData && (
              <div className="mb-4 grid grid-cols-2 gap-1 rounded-none border border-line p-1">
                {(["login", "register"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTab(t)
                      setError("")
                    }}
                    className={`rounded-none py-1.5 text-xs font-semibold transition-colors ${
                      tab === t
                        ? "bg-ink text-paper"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {t === "login" ? "Вход" : "Регистрация"}
                  </button>
                ))}
              </div>
            )}

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email"
              autoComplete="email"
              className="mb-3 w-full rounded-none border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-clay-border"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="пароль"
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              className="mb-3 w-full rounded-none border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-clay-border"
            />

            {error && (
              <p className="mb-3 rounded-none bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <button
              onClick={() => {
                if (!hasInitData) {
                  run(() => login(email, password))
                  return
                }
                if (tab === "login") run(() => miniAppLink(initData, email, password))
                else run(() => miniAppRegister(initData, email, password))
              }}
              disabled={busy || !email || !password}
              className="w-full rounded-b-md rounded-t-none bg-ink py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-hover disabled:opacity-50"
            >
              {busy
                ? "…"
                : !hasInitData
                  ? "Войти"
                  : tab === "login"
                    ? "Связать аккаунт"
                    : "Создать и связать"}
            </button>

            {hasInitData && tab === "register" && (
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                Аккаунт создаётся сразу. Позже подтверди email — код придёт письмом.
              </p>
            )}
            {!hasInitData && (
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                Нет аккаунта? Зарегистрируйся на{" "}
                <a
                  href="https://homotext.ru"
                  className="font-semibold text-clay-text hover:underline"
                >
                  homotext.ru
                </a>{" "}
                и входи сюда тем же email.
              </p>
            )}
          </div>

          {!hasInitData && (
            <p className="mt-5 text-center text-[11px] leading-relaxed text-muted">
              Авто-вход по Telegram работает только внутри Telegram: открой приложение из бота{" "}
              <a
                href="https://t.me/homotext_ai_bot"
                className="font-semibold text-clay-text hover:underline"
              >
                @homotext_ai_bot
              </a>{" "}
              (кнопка «📱 Приложение»).
            </p>
          )}
        </div>
      </div>
    )
  }

  // screen === "app" — полноценный сайт внутри мини-аппа
  return (
    <div
      className="flex min-h-screen flex-col"
      style={bgColor ? { backgroundColor: bgColor } : undefined}
    >
      {user && (
        <div className="flex items-center justify-between px-4 pt-4">
          <span className="text-xs text-muted">
            {user.email || `tg:${user.telegram_id}`}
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
