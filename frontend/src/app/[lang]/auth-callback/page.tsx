"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { getRef } from "@/lib/affiliate"
import { useI18n } from "@/components/LocaleProvider"
import {
  isLocale,
  localePath,
  t as translate,
  type Locale,
  type TranslationKey,
} from "@/lib/i18n"

const STATE_KEY = "homotext_oauth_state"
const MODE_KEY = "homotext_oauth_mode"
const PROVIDER_KEY = "homotext_oauth_provider"
const LANG_KEY = "homotext_oauth_lang"
/** id расширения Chrome, если вход начат из попапа расширения. */
const EXT_KEY = "homotext_oauth_ext"
const API_BASE = process.env.NEXT_PUBLIC_API_URL || ""

/** id расширения Chrome — 32 символа из диапазона a..p. Чужой id не принимаем. */
const EXT_ID_RE = /^[a-p]{32}$/

type ChromeRuntimeApi = {
  runtime?: {
    sendMessage: (
      extensionId: string,
      message: unknown,
      callback?: (response?: unknown) => void
    ) => void
  }
}

type AuthMode = "login" | "register" | "link"
type Provider = "yandex" | "google"

const MODES: AuthMode[] = ["login", "register", "link"]
const PROVIDERS: Provider[] = ["yandex", "google"]

function parseMode(value: string | null | undefined): AuthMode | null {
  return MODES.includes(value as AuthMode) ? (value as AuthMode) : null
}

function parseProvider(value: string | null | undefined): Provider {
  return PROVIDERS.includes(value as Provider) ? (value as Provider) : "yandex"
}

function parseLocale(value: string | null | undefined): Locale | null {
  return value && isLocale(value) ? value : null
}

/** Статус по режиму и провайдеру (привязка упоминает конкретного провайдера). */
function statusKey(provider: Provider, mode: AuthMode): TranslationKey {
  if (mode === "link") {
    return provider === "google" ? "auth.statusLinkGoogle" : "auth.statusLink"
  }
  return mode === "register" ? "auth.statusRegister" : "auth.statusLogin"
}

export default function AuthCallbackPage() {
  const { locale: buildLocale } = useI18n()
  // Возврат от Google/Яндекса приходит на redirect_uri без языкового префикса,
  // поэтому nginx отдаёт русскую сборку. Язык старта запоминаем в sessionStorage
  // и используем его для текстов, чтобы на en/es/pt не мелькал русский.
  const [lang, setLang] = useState<Locale>(buildLocale)
  // Тексты показываем только когда язык определён (см. ниже): иначе первый кадр
  // русской сборки на возврате от OAuth мелькал бы русским на en/es/pt.
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [provider, setProvider] = useState<Provider>("yandex")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get("code")
    const state = params.get("state") || ""
    // Обратная совместимость: старый флаг link=1.
    const initialMode =
      parseMode(params.get("mode")) ??
      (params.get("link") === "1" ? "link" : "login")
    const urlProvider = parseProvider(params.get("provider"))

    if (!code) {
      // Старт: режим кодируем первым сегментом state — провайдер возвращает его
      // дословно, поэтому режим переживает редирект через OAuth-сервер.
      const nonce =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID().replace(/-/g, "")
          : `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
      const fullState = `${initialMode}.${nonce}`
      // ?ext=<id> приходит из попапа расширения. В адресе возврата его уже не
      // будет (redirect_uri фиксированный), поэтому запоминаем в sessionStorage.
      const ext = params.get("ext") || ""
      try {
        sessionStorage.setItem(STATE_KEY, fullState)
        sessionStorage.setItem(MODE_KEY, initialMode)
        sessionStorage.setItem(PROVIDER_KEY, urlProvider)
        sessionStorage.setItem(LANG_KEY, buildLocale)
        if (EXT_ID_RE.test(ext)) sessionStorage.setItem(EXT_KEY, ext)
        else sessionStorage.removeItem(EXT_KEY)
      } catch {}
      window.location.replace(
        `${API_BASE}/api/${urlProvider}-auth/start?state=${encodeURIComponent(fullState)}`
      )
      return
    }

    let expected = ""
    let storedMode: string | null = null
    let storedProvider: string | null = null
    let storedLang: string | null = null
    let storedExt: string | null = null
    try {
      expected = sessionStorage.getItem(STATE_KEY) || ""
      storedMode = sessionStorage.getItem(MODE_KEY)
      storedProvider = sessionStorage.getItem(PROVIDER_KEY)
      storedLang = sessionStorage.getItem(LANG_KEY)
      storedExt = sessionStorage.getItem(EXT_KEY)
    } catch {}

    // Язык старта переживает редирект; иначе берём язык сборки этой страницы.
    const activeLang = parseLocale(storedLang) ?? buildLocale
    setLang(activeLang)
    setReady(true)

    if (expected && state && expected !== state) {
      const raf = requestAnimationFrame(() => {
        setStatus("")
        setError(translate(activeLang, "auth.stateFailed"))
      })
      return () => cancelAnimationFrame(raf)
    }

    const activeProvider = parseProvider(storedProvider ?? urlProvider)
    const mode = parseMode(state.split(".")[0]) ?? parseMode(storedMode) ?? "login"
    setProvider(activeProvider)

    const exchange = async () => {
      setStatus(translate(activeLang, statusKey(activeProvider, mode)))
      try {
        const token = mode === "link" ? localStorage.getItem("homotext_token") || "" : ""
        if (mode === "link" && !token) {
          throw new Error(translate(activeLang, "auth.loginFirst"))
        }
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        }
        if (mode === "link") headers["Authorization"] = `Bearer ${token}`

        const res =
          mode === "link"
            ? await fetch(`${API_BASE}/api/link-${activeProvider}`, {
                method: "POST",
                headers,
                body: JSON.stringify({ code }),
              })
            : await fetch(`${API_BASE}/api/${activeProvider}-auth`, {
                method: "POST",
                headers,
                body: JSON.stringify({ code, mode, ref: getRef() || undefined }),
              })
        if (!res.ok) {
          const e = await res.json().catch(() => ({}))
          const err = new Error(
            e.detail ||
              translate(
                activeLang,
                activeProvider === "google" ? "auth.googleFailed" : "auth.yandexFailed"
              )
          ) as Error & { status?: number }
          err.status = res.status
          throw err
        }
        const data = await res.json()
        try {
          sessionStorage.removeItem(STATE_KEY)
          sessionStorage.removeItem(MODE_KEY)
          sessionStorage.removeItem(PROVIDER_KEY)
          sessionStorage.removeItem(LANG_KEY)
          sessionStorage.removeItem(EXT_KEY)
        } catch {}

        // Вход из попапа расширения: отдаём токен в service worker через
        // externally_connectable и остаёмся на странице — окно закроет
        // пользователь (закрывать самим можно, но текст «вернитесь в
        // расширение» ему полезнее).
        const extId = storedExt && EXT_ID_RE.test(storedExt) ? storedExt : ""
        const chromeApi = (globalThis as { chrome?: ChromeRuntimeApi }).chrome
        if (extId && chromeApi?.runtime?.sendMessage) {
          if (mode !== "link") localStorage.setItem("homotext_token", data.token)
          chromeApi.runtime.sendMessage(
            extId,
            { type: "homotext-auth", token: data.token, user: data.user },
            () => {}
          )
          setStatus(translate(activeLang, "auth.extDone"))
          return
        }

        // Попап: отдаём результат родительскому окну и закрываемся — вкладка
        // пользователя не перезагружается и не теряет состояние.
        if (window.opener) {
          window.opener.postMessage(
            mode === "link"
              ? // В режиме привязки токен НЕ передаём: родитель сохраняет свой.
                { type: "homotext-auth", mode: "link", provider: activeProvider, user: data }
              : { type: "homotext-auth", mode, token: data.token, user: data.user },
            window.location.origin
          )
          window.close()
          return
        }

        if (mode !== "link") {
          localStorage.setItem("homotext_token", data.token)
        }
        setStatus(translate(activeLang, "auth.done"))
        setTimeout(() => window.location.replace("/"), 600)
      } catch (e) {
        const message =
          e instanceof Error ? e.message : translate(activeLang, "auth.error")
        const statusCode = (e as Error & { status?: number }).status
        setStatus("")
        setError(message)
        // Попап не закрываем — показываем ошибку, окно можно закрыть вручную.
        if (window.opener) {
          window.opener.postMessage(
            {
              type: "homotext-auth",
              mode,
              provider: activeProvider,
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
        {ready
          ? translate(lang, provider === "google" ? "auth.googleTitle" : "auth.title")
          : "\u00a0"}
      </p>

      {status && <p className="text-sm text-accent">{status}</p>}
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      {ready && (
        <Link
          href={localePath(lang, "/")}
          className="mt-6 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
        >
          {translate(lang, "auth.backHome")}
        </Link>
      )}
    </div>
  )
}
