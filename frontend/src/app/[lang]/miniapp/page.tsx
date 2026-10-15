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
      <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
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
            <h1 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              HomoText
            </h1>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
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
              className="mb-5 w-full rounded-xl bg-accent py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              {busy ? "Вхожу…" : `Продолжить как ${tgUser?.first_name || tgUser?.username || "пользователь Telegram"}`}
            </button>
          )}

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            {hasInitData && (
              <div className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
                {(["login", "register"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTab(t)
                      setError("")
                    }}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      tab === t
                        ? "bg-white text-zinc-900 shadow dark:bg-zinc-700 dark:text-zinc-100"
                        : "text-zinc-500 dark:text-zinc-400"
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
              className="mb-3 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-accent-border dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="пароль"
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              className="mb-3 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-accent-border dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />

            {error && (
              <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/50 dark:text-red-400">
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
              className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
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
              <p className="mt-3 text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                Аккаунт создаётся сразу. Позже подтверди email — код придёт письмом.
              </p>
            )}
            {!hasInitData && (
              <p className="mt-3 text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                Нет аккаунта? Зарегистрируйся на{" "}
                <a
                  href="https://homotext.ru"
                  className="font-semibold text-accent hover:underline"
                >
                  homotext.ru
                </a>{" "}
                и входи сюда тем же email.
              </p>
            )}
          </div>

          {!hasInitData && (
            <p className="mt-5 text-center text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
              Авто-вход по Telegram работает только внутри Telegram: открой приложение из бота{" "}
              <a
                href="https://t.me/homotext_ai_bot"
                className="font-semibold text-accent hover:underline"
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
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {user.email || `tg:${user.telegram_id}`}
          </span>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent-text">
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
