"use client"

import { useEffect, useState } from "react"
import {
  User,
  getToken,
  setToken,
  clearToken,
  login,
  register,
  verifyEmail,
  resendCode,
  me,
  logout,
} from "@/lib/auth"
import { captureRef, getRef, fetchAffiliate, AffiliateStats } from "@/lib/affiliate"
import { fetchApiKey, createApiKey, deleteApiKey } from "@/lib/api"
import { GoogleIcon, TelegramIcon, YandexIcon } from "@/components/icons"
import { useI18n } from "@/components/LocaleProvider"
import { isInternational } from "@/lib/pricing"
import SubscriptionStatusPanel from "@/components/SubscriptionStatus"
import TokenPacks from "@/components/TokenPacks"

const BOT_USERNAME = "homotext_ai_bot"

type AuthMessage = {
  type?: string
  mode?: "login" | "register" | "link"
  provider?: "yandex" | "google"
  token?: string
  user?: User
  error?: string
  code?: string
}

export default function Account({
  onAuthChange,
}: {
  onAuthChange?: (user: User | null) => void
}) {
  const { t, href, locale } = useI18n()
  // Международные локали: вместо Яндекса показываем Google. RU — Яндекс.
  const international = isInternational(locale)
  const [user, setUser] = useState<User | null>(null)
  const [mode, setMode] = useState<"login" | "register" | "profile">("login")
  const [step, setStep] = useState<"form" | "code">("form")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [msg, setMsg] = useState("")
  const [affiliate, setAffiliate] = useState<AffiliateStats | null>(null)
  const [copied, setCopied] = useState(false)
  const [topUpOpen, setTopUpOpen] = useState(false)
  const [topUpError, setTopUpError] = useState("")
  const [apiKeyPrefix, setApiKeyPrefix] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [apiKeyError, setApiKeyError] = useState("")

  const refresh = () => {
    if (!getToken()) return
    me()
      .then((u) => {
        setUser(u)
        setMode("profile")
      })
      .catch(() => {
        clearToken()
        setUser(null)
      })
  }

  useEffect(() => {
    captureRef()
    refresh()
  }, [])

  useEffect(() => {
    if (!user?.user_id) {
      setApiKeyPrefix(null)
      setApiKey(null)
      return
    }
    fetchApiKey()
      .then((r) => setApiKeyPrefix(r.prefix))
      .catch(() => setApiKeyPrefix(null))
  }, [user?.user_id])

  const handleCreateKey = async () => {
    setApiKeyError("")
    try {
      const r = await createApiKey()
      setApiKey(r.key)
      setApiKeyPrefix(r.prefix)
    } catch (e) {
      setApiKeyError(e instanceof Error ? e.message : "")
    }
  }

  const handleDeleteKey = async () => {
    setApiKeyError("")
    try {
      await deleteApiKey()
      setApiKey(null)
      setApiKeyPrefix(null)
    } catch (e) {
      setApiKeyError(e instanceof Error ? e.message : "")
    }
  }

  // Вход через попап: провайдер (Telegram/Яндекс) возвращает токен сообщением,
  // поэтому модалка и введённый текст остаются на месте — без перезагрузки.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return
      const data = e.data as AuthMessage | null
      if (!data || data.type !== "homotext-auth") return

      // Привязка: свой токен не меняем, только обновляем профиль.
      if (data.mode === "link") {
        if (data.user) {
          setUser(data.user)
          setMode("profile")
          setError("")
          setMsg(
            t(
              data.provider === "google"
                ? "account.googleLinked"
                : "account.yandexLinked"
            )
          )
        } else if (data.error) {
          setError(String(data.error))
        }
        return
      }

      // Яндекс не нашёл аккаунт — уводим на вкладку «Регистрация».
      if (data.code === "no_account") {
        setMode("register")
        setError(String(data.error || t("account.notFound")))
        return
      }

      if (data.token && data.user) {
        setToken(data.token)
        setUser(data.user)
        setMode("profile")
        setStep("form")
        setPassword("")
        setMsg("")
        setError("")
      } else if (data.error) {
        setError(String(data.error))
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  const openAuth = (
    provider: "telegram" | "yandex" | "google",
    authMode: "login" | "register" | "link" = "login"
  ) => {
    const width = 480
    const height = 640
    const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2)
    const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2)
    const url =
      provider === "telegram"
        ? `${href("/tg-login")}?popup=1`
        : // Локаль в пути: иначе nginx отдаёт русскую сборку страницы и в
          // попапе мелькает русский текст на en/es/pt.
          `${href("/auth-callback")}?provider=${provider}&mode=${authMode}`
    const popup = window.open(
      url,
      "homotext_auth",
      `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no`
    )
    if (!popup) {
      setError(t("account.popupBlocked"))
      return
    }
    setError("")
  }

  useEffect(() => {
    onAuthChange?.(user)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  useEffect(() => {
    if (!user) return
    fetchAffiliate()
      .then(setAffiliate)
      .catch(() => {})
  }, [user])

  const submitForm = async () => {
    if (!email.trim() || !password) return
    setBusy(true)
    setError("")
    try {
      if (mode === "login") {
        const res = await login(email.trim(), password)
        setToken(res.token)
        setUser(res.user)
        setPassword("")
        setStep("form")
        setMode("profile")
      } else {
        await register(email.trim(), password, getRef())
        setMsg(t("account.codeSent"))
        setStep("code")
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : t("account.error")
      setError(m)
      if (mode === "login" && m.includes("не подтверждён")) {
        setStep("code")
        setMsg(t("account.enterCode"))
      }
    } finally {
      setBusy(false)
    }
  }

  const submitCode = async () => {
    if (!code.trim()) return
    setBusy(true)
    setError("")
    try {
      const res = await verifyEmail(email.trim(), code.trim())
      setToken(res.token)
      setUser(res.user)
      setPassword("")
      setStep("form")
      setCode("")
      setMsg("")
      setMode("profile")
    } catch (e) {
      setError(e instanceof Error ? e.message : t("account.error"))
    } finally {
      setBusy(false)
    }
  }

  const doResend = async () => {
    setBusy(true)
    setError("")
    try {
      await resendCode(email.trim())
      setMsg(t("account.codeResent"))
    } catch (e) {
      setError(e instanceof Error ? e.message : t("account.error"))
    } finally {
      setBusy(false)
    }
  }

  const doLogout = async () => {
    try {
      await logout()
    } catch {}
    clearToken()
    setUser(null)
    setMsg("")
    setStep("form")
    setMode("login")
  }

  const onAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f || !user) return
    setBusy(true)
    setError("")
    try {
      const fd = new FormData()
      fd.append("file", f)
      const res = await fetch("/api/avatar", {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || t("account.avatarFailed"))
      }
      const data = await res.json()
      setUser({ ...user, avatar_url: data.avatar_url })
    } catch (err) {
      setError(err instanceof Error ? err.message : t("account.error"))
    } finally {
      setBusy(false)
    }
  }

  if (user && mode === "profile") {
    return (
      <div className="w-full max-w-sm mx-auto p-6 rounded-none border border-line bg-surface text-center space-y-4">
        <div className="flex flex-col items-center gap-2">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={t("header.avatarAlt")}
              className="w-16 h-16 rounded-full object-cover border border-line"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-clay-soft flex items-center justify-center text-2xl font-serif text-clay-text">
              {(user.email || user.first_name || "?").charAt(0).toUpperCase()}
            </div>
          )}
          <label className="text-xs text-clay-text hover:text-clay-hover cursor-pointer">
            {busy ? t("account.uploading") : t("account.uploadAvatar")}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={onAvatarChange}
              disabled={busy}
            />
          </label>
        </div>

        <div className="text-ink-soft text-sm">
          <div className="font-semibold text-ink break-all">
            {user.email || user.first_name || t("account.defaultName")}
          </div>
        </div>

        <SubscriptionStatusPanel />

        <button
          onClick={() => {
            setTopUpError("")
            setTopUpOpen(true)
          }}
          className="w-full py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors min-h-[44px]"
        >
          {t("account.topUp")}
        </button>

        {user.telegram_id ? (
          <p className="text-xs text-emerald-600">{t("account.tgLinked")}</p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-muted">
              {t("account.tgPrompt", { bot: BOT_USERNAME })}
            </p>
            <a
              href={href("/tg-link")}
              className="block w-full py-3 rounded-none border border-sky-300 dark:border-sky-700 text-sky-600 dark:text-sky-400 font-semibold text-sm hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
            >
              {t("account.tgLink")}
            </a>
          </div>
        )}

        {international ? (
          user.google_id ? (
            <p className="text-xs text-emerald-600">{t("account.googleLinked")}</p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-muted">
                {t("account.googlePrompt")}
              </p>
              <button
                onClick={() => openAuth("google", "link")}
                className="w-full py-3 px-3 rounded-none border border-line bg-surface text-ink font-semibold text-sm hover:bg-ink/5 transition-colors min-h-[44px] flex items-center justify-center gap-2"
              >
                <GoogleIcon className="w-5 h-5 shrink-0" />
                {t("account.googleLink")}
              </button>
            </div>
          )
        ) : user.yandex_id ? (
          <p className="text-xs text-emerald-600">{t("account.yandexLinked")}</p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-muted">
              {t("account.yandexPrompt")}
            </p>
            <button
              onClick={() => openAuth("yandex", "link")}
              className="w-full py-3 px-3 rounded-none border border-line bg-surface text-ink font-semibold text-sm hover:bg-ink/5 transition-colors min-h-[44px] flex items-center justify-center gap-2"
            >
              <YandexIcon className="w-5 h-5 shrink-0" />
              {t("account.yandexLink")}
            </button>
          </div>
        )}

        <div className="text-left space-y-2 border-t border-line pt-3">
          <p className="text-xs font-semibold text-ink">{t("account.apiKey.title")}</p>
          <p className="text-xs text-muted">{t("account.apiKey.hint")}</p>
          {apiKey ? (
            <>
              <p className="text-xs font-mono break-all bg-surface border border-line p-2">
                {apiKey}
              </p>
              <p className="text-xs text-muted">{t("account.apiKey.shownOnce")}</p>
            </>
          ) : apiKeyPrefix ? (
            <p className="text-xs font-mono text-ink-soft">{apiKeyPrefix}…</p>
          ) : (
            <p className="text-xs text-muted">{t("account.apiKey.none")}</p>
          )}
          {apiKeyError && <p className="text-xs text-red-600">{apiKeyError}</p>}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={handleCreateKey}
              className="px-3 py-2 rounded-none border border-line bg-surface text-ink font-semibold text-xs hover:bg-ink/5 transition-colors min-h-[40px]"
            >
              {apiKeyPrefix ? t("account.apiKey.rotate") : t("account.apiKey.create")}
            </button>
            {apiKeyPrefix && !apiKey && (
              <button
                onClick={handleDeleteKey}
                className="px-3 py-2 rounded-none border border-red-200 text-red-600 font-semibold text-xs hover:bg-red-50 transition-colors min-h-[40px]"
              >
                {t("account.apiKey.delete")}
              </button>
            )}
          </div>
        </div>

        {affiliate && (
          <div className="text-left space-y-2 border-t border-line pt-3">
            <p className="text-xs font-semibold text-ink">
              {t("account.affiliate")}
              {international && (
                <span className="ml-2 font-mono text-[10px] uppercase tracking-wide text-clay-text">
                  {t("partner.soon")}
                </span>
              )}
            </p>
            {international ? (
              <p className="text-[11px] text-muted leading-relaxed">
                {t("partner.soonText")}
              </p>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={affiliate.referral_link}
                    className="flex-1 px-2 py-1.5 rounded-none border border-line bg-surface text-[11px] text-muted truncate"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(affiliate.referral_link)
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1500)
                    }}
                    className="shrink-0 px-2.5 py-1.5 rounded-none bg-ink/5 text-xs text-ink-soft hover:bg-ink/10 transition-colors"
                  >
                    {copied ? "✓" : t("account.copy")}
                  </button>
                </div>
                <div className="text-[11px] text-muted space-y-0.5">
                  <div>
                    {t("account.referrals", {
                      l1: affiliate.referrals_l1,
                      l2: affiliate.referrals_l2,
                    })}
                  </div>
                  <div>
                    {t("account.earned", {
                      earned: affiliate.earned_total,
                      unpaid: affiliate.balance_unpaid,
                    })}
                  </div>
                </div>
                <p className="text-[10px] text-muted leading-relaxed">
                  {t("account.affiliateNote")}
                </p>
                <a
                  href={href("/partner")}
                  className="block text-xs font-semibold text-clay-text hover:text-clay-hover"
                >
                  {t("account.openPartner")}
                </a>
              </>
            )}
          </div>
        )}

        {msg && <p className="text-xs text-emerald-600">{msg}</p>}
        {error && <p className="text-xs text-red-500">{error}</p>}

        {/* Докупка токенов: выбор пакета и форма оплаты поверх аккаунта */}
        {topUpOpen && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/60 p-4"
            onClick={() => setTopUpOpen(false)}
          >
            <div
              className="w-full max-w-md my-8 rounded-none border border-line bg-surface p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-serif font-semibold text-ink">
                  {t("account.topUpTitle")}
                </h2>
                <button
                  onClick={() => setTopUpOpen(false)}
                  aria-label={t("header.close")}
                  className="w-8 h-8 rounded-none text-muted hover:text-ink text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <TokenPacks onError={setTopUpError} />

              {topUpError && (
                <p className="text-xs text-red-500 text-center">{topUpError}</p>
              )}
            </div>
          </div>
        )}

        <button
          onClick={doLogout}
          className="text-xs text-muted hover:text-ink transition-colors"
        >
          {t("account.logout")}
        </button>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm mx-auto p-6 rounded-none border border-line bg-surface space-y-4">
      <div className="flex rounded-none border border-line p-1">
        {(user
          ? (["profile", "login", "register"] as const)
          : (["login", "register"] as const)
        ).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m)
              setStep("form")
              setError("")
            }}
            className={`flex-1 py-2 rounded-none text-sm font-semibold transition-colors ${
              mode === m
                ? "bg-ink text-paper"
                : "text-muted hover:text-ink"
            }`}
          >
            {m === "login"
              ? t("account.tab.login")
              : m === "register"
                ? t("account.tab.register")
                : t("account.tab.profile")}
          </button>
        ))}
      </div>

      {step === "form" ? (
        <>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("account.emailPlaceholder")}
            className="w-full px-4 py-2.5 rounded-none border border-line bg-surface text-sm text-ink focus:outline-none focus:border-clay-border"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitForm()}
            placeholder={t("account.passwordPlaceholder")}
            className="w-full px-4 py-2.5 rounded-none border border-line bg-surface text-sm text-ink focus:outline-none focus:border-clay-border"
          />

          {error && <p className="text-xs text-red-500">{error}</p>}

          <button
            onClick={submitForm}
            disabled={busy || !email.trim() || !password}
            className="w-full py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors disabled:opacity-40 min-h-[44px]"
          >
            {busy
              ? "..."
              : mode === "login"
                ? t("account.signIn")
                : t("account.signUp")}
          </button>

          <div className="flex items-center gap-3 text-muted">
            <div className="flex-1 h-px bg-line" />
            <span className="text-[11px]">{t("account.or")}</span>
            <div className="flex-1 h-px bg-line" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={() => openAuth("telegram")}
              className="w-full py-3 px-3 rounded-none border border-line bg-surface text-ink font-semibold text-sm hover:bg-ink/5 transition-colors min-h-[44px] flex items-center justify-center gap-2"
            >
              <TelegramIcon className="w-5 h-5 shrink-0" />
              Telegram
            </button>
            <button
              onClick={() =>
                openAuth(
                  international ? "google" : "yandex",
                  mode === "register" ? "register" : "login"
                )
              }
              className="w-full py-3 px-3 rounded-none border border-line bg-surface text-ink font-semibold text-sm hover:bg-ink/5 transition-colors min-h-[44px] flex items-center justify-center gap-2"
            >
              {international ? (
                <GoogleIcon className="w-5 h-5 shrink-0" />
              ) : (
                <YandexIcon className="w-5 h-5 shrink-0" />
              )}
              {international ? t("account.google") : t("account.yandex")}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-xs text-muted text-center">
            {t("account.codePrompt", { email })}
          </p>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            onKeyDown={(e) => e.key === "Enter" && submitCode()}
            placeholder="••••••"
            inputMode="numeric"
            className="w-full px-4 py-3 rounded-none border border-line bg-surface text-center text-lg tracking-[0.4em] font-bold text-ink focus:outline-none focus:border-clay-border"
          />

          {msg && <p className="text-xs text-emerald-600 text-center">{msg}</p>}
          {error && <p className="text-xs text-red-500 text-center">{error}</p>}

          <button
            onClick={submitCode}
            disabled={busy || code.length !== 6}
            className="w-full py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors disabled:opacity-40 min-h-[44px]"
          >
            {busy ? "..." : t("account.confirm")}
          </button>

          <button
            onClick={doResend}
            disabled={busy}
            className="w-full text-xs text-muted hover:text-ink transition-colors"
          >
            {t("account.resend")}
          </button>
        </>
      )}
    </div>
  )
}
