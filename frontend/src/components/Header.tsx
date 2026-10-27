"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import Account from "@/components/Account"
import { MoonIcon, SunIcon } from "@/components/icons"
import { useI18n } from "@/components/LocaleProvider"
import { User, getToken, me } from "@/lib/auth"
import { LOCALES, LOCALE_LABEL, localePath, setLocaleCookie } from "@/lib/i18n"

export default function Header() {
  const { locale, t, href } = useI18n()
  const pathname = usePathname() || "/"
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    let saved: string | null = null
    try {
      saved = localStorage.getItem("homotext_theme")
    } catch {}
    const isDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)
    setDark(isDark)
    document.documentElement.classList.toggle("dark", isDark)

    if (getToken()) {
      me()
        .then(setUser)
        .catch(() => {})
    }
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    try {
      localStorage.setItem("homotext_theme", next ? "dark" : "light")
    } catch {}
  }

  const onAuthChange = useCallback((u: User | null) => setUser(u), [])

  // Модалку входа открывают и другие блоки — например, демо, когда для
  // очеловечивания нужен аккаунт.
  useEffect(() => {
    const open = () => setOpen(true)
    window.addEventListener("homotext:open-auth", open)
    return () => window.removeEventListener("homotext:open-auth", open)
  }, [])

  // Сообщаем блокам (демо), что статус входа изменился.
  useEffect(() => {
    window.dispatchEvent(new Event("homotext:auth-changed"))
  }, [user])

  // Служебные окна (OAuth-попап, привязка, Telegram-логин) — без шапки сайта:
  // попап транзиентный, а возврат от OAuth приходит на путь без языкового
  // префикса, и шапка успевала мелькнуть русской на en/es/pt.
  const bare = pathname.replace(/^\/(ru|en|es|pt)(?=\/|$)/, "")
  if (bare === "/auth-callback" || bare === "/tg-login" || bare === "/tg-link") {
    return null
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a
            href={href("/")}
            className="font-extrabold text-zinc-900 dark:text-zinc-100 text-lg tracking-tight"
          >
            HomoText
          </a>

          <nav className="flex items-center gap-1.5 sm:gap-3">
            <a
              href={href("/blog")}
              className="hidden sm:inline text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
            >
              {t("header.blog")}
            </a>
            <a
              href={href("/partner")}
              className="hidden sm:inline text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
            >
              {t("header.partners")}
            </a>

            {user?.is_admin && (
              <a
                href={href("/admin")}
                className="hidden sm:inline text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
              >
                {t("header.admin")}
              </a>
            )}

            {/* Переключатель языка. Обычные ссылки: состояние — сам URL,
                поэтому нет мигания и не нужен JS для навигации.
                Клик дополнительно пишет cookie, по которой nginx больше
                не будет редиректить этого посетителя. */}
            <div
              role="group"
              aria-label={t("header.language")}
              className="flex items-center rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5"
            >
              {LOCALES.map((code) => {
                const active = code === locale
                return (
                  <a
                    key={code}
                    href={localePath(code, pathname)}
                    onClick={() => setLocaleCookie(code)}
                    aria-current={active ? "true" : undefined}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold uppercase transition-colors ${
                      active
                        ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm"
                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                    }`}
                  >
                    {LOCALE_LABEL[code]}
                  </a>
                )
              })}
            </div>

            <button
              onClick={toggleTheme}
              aria-label={t("header.themeToggle")}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
            >
              {dark ? (
                <SunIcon className="w-5 h-5" />
              ) : (
                <MoonIcon className="w-5 h-5" />
              )}
            </button>

            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={t("header.avatarAlt")}
                className="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
              />
            ) : null}

            <button
              onClick={() => setOpen(true)}
              className="px-3 sm:px-4 py-2 rounded-lg bg-accent text-white text-sm font-bold hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              {user ? t("header.account") : t("header.login")}
            </button>
          </nav>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-sm mt-16 sm:mt-24"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              aria-label={t("header.close")}
              className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-white dark:bg-zinc-800 shadow text-zinc-500 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100 text-sm font-bold"
            >
              ✕
            </button>
            <Account onAuthChange={onAuthChange} />
          </div>
        </div>
      )}
    </>
  )
}
