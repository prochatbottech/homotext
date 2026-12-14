"use client"

import { useCallback, useEffect, useState } from "react"
import { getToken } from "@/lib/auth"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ""

type AdminUser = {
  id: string
  email: string | null
  username: string | null
  first_name: string | null
  telegram_id: string | null
  is_admin: boolean
  referred_by: string | null
  referred_by_email: string | null
  referral_code: string | null
  created_at: string
  referrals_l1: number
  referrals_l2: number
  tokens_balance: number
  /** Сколько раз пользователь запускал обработку. */
  uses_count: number
  /** Сколько токенов израсходовано за всё время (по таблице usage). */
  tokens_spent: number
  /** Статус подписки на бота: 'active' | 'blocked' | null (неизвестно). */
  bot_status: string | null
  /** Последний заход в приложение (UTC). */
  last_seen: string | null
  /** Последнее обращение к боту (UTC). */
  last_bot_seen: string | null
  /** Источник органической атрибуции (src_* из /start). */
  ref_source: string | null
  /** Тариф: 'pro' | 'free'. */
  sub_status: string
  /** Дата окончания подписки (UTC) или null. */
  sub_expires_at: string | null
}

type Referral = {
  id: string
  email: string | null
  username: string | null
  first_name: string | null
  telegram_id: string | null
  created_at: string
  tokens_balance: number
}

type AffiliateRow = {
  id: string
  email: string | null
  username: string | null
  first_name: string | null
  referral_code: string | null
  l1: number
  l2: number
  earned: number
  unpaid: number
}

function authHeaders(): Record<string, string> {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function formatTokens(value: number): string {
  return value.toLocaleString("ru-RU")
}

/**
 * created_at пишется SQLite как CURRENT_TIMESTAMP — это UTC без пометки зоны.
 * Помечаем её явно и показываем по Москве, иначе время «уезжает» на 3 часа.
 */
function formatRegistered(value: string): string {
  if (!value) return "—"
  const iso = value.includes("T") ? value : value.replace(" ", "T")
  const date = new Date(iso.endsWith("Z") ? iso : `${iso}Z`)
  if (Number.isNaN(date.getTime())) return value
  const text = date.toLocaleString("ru-RU", {
    timeZone: "Europe/Moscow",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
  return `${text} МСК`
}

/** Дата без времени (для срока подписки). */
function formatDate(value: string | null): string {
  if (!value) return "—"
  const iso = value.includes("T") ? value : value.replace(" ", "T")
  const date = new Date(iso.endsWith("Z") ? iso : `${iso}Z`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("ru-RU", {
    timeZone: "Europe/Moscow",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

/** Активна ли подписка на сейчас (та же логика, что в бэкенде). */
function subActive(u: AdminUser): boolean {
  if (u.sub_status !== "pro" || !u.sub_expires_at) return false
  const iso = u.sub_expires_at.includes("T")
    ? u.sub_expires_at
    : u.sub_expires_at.replace(" ", "T")
  const date = new Date(iso.endsWith("Z") ? iso : `${iso}Z`)
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now()
}

export default function AdminPanel() {
  const [status, setStatus] = useState<"loading" | "ok" | "forbidden" | "error">("loading")
  const [users, setUsers] = useState<AdminUser[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [referrals, setReferrals] = useState<Record<string, Referral[]>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [tab, setTab] = useState<"users" | "affiliate">("users")
  const [affiliates, setAffiliates] = useState<AffiliateRow[]>([])
  const [affiliateBusy, setAffiliateBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    setStatus("loading")
    try {
      const res = await fetch(`${API_BASE}/api/admin/users`, { headers: authHeaders() })
      if (res.status === 403 || res.status === 401) {
        setStatus("forbidden")
        return
      }
      if (!res.ok) throw new Error("Ошибка загрузки")
      setUsers(await res.json())
      setStatus("ok")
    } catch {
      setStatus("error")
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleAdmin = async (u: AdminUser) => {
    setBusy(u.id)
    setError("")
    try {
      const res = await fetch(`${API_BASE}/api/admin/users/set-admin`, {
        method: "POST",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: u.id, is_admin: !u.is_admin }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || "Ошибка")
      }
      setUsers((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, is_admin: !u.is_admin } : x))
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка")
    } finally {
      setBusy(null)
    }
  }

  const grantPro = async (u: AdminUser) => {
    const answer = window.prompt(
      `Сколько дней Pro выдать для ${u.email || u.id}?`,
      "30"
    )
    if (answer === null) return
    const days = Number(answer.trim())
    if (!Number.isInteger(days) || days < 1 || days > 365) {
      setError("Срок должен быть целым числом от 1 до 365 дней")
      return
    }
    setBusy(u.id)
    setError("")
    try {
      const res = await fetch(`${API_BASE}/api/admin/grant-pro`, {
        method: "POST",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: u.id, days }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || "Ошибка выдачи Pro")
      }
      const data = await res.json()
      setUsers((prev) =>
        prev.map((x) =>
          x.id === u.id
            ? {
                ...x,
                sub_status: data.sub_status,
                sub_expires_at: data.sub_expires_at,
                tokens_balance: data.tokens_balance,
              }
            : x
        )
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка")
    } finally {
      setBusy(null)
    }
  }

  const toggleReferrals = async (u: AdminUser) => {
    if (expanded === u.id) {
      setExpanded(null)
      return
    }
    setExpanded(u.id)
    if (referrals[u.id]) return
    try {
      const res = await fetch(`${API_BASE}/api/admin/users/${u.id}/referrals`, {
        headers: authHeaders(),
      })
      if (res.ok) {
        const data = await res.json()
        setReferrals((prev) => ({ ...prev, [u.id]: data }))
      }
    } catch {}
  }

  const loadAffiliates = useCallback(async () => {
    setError("")
    try {
      const res = await fetch(`${API_BASE}/api/admin/affiliate`, { headers: authHeaders() })
      if (!res.ok) throw new Error("Ошибка загрузки партнёрки")
      setAffiliates(await res.json())
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка")
    }
  }, [])

  useEffect(() => {
    if (tab === "affiliate") loadAffiliates()
  }, [tab, loadAffiliates])

  const markPaid = async (a: AffiliateRow) => {
    setAffiliateBusy(a.id)
    setError("")
    try {
      const res = await fetch(`${API_BASE}/api/admin/affiliate/payout`, {
        method: "POST",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: a.id }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || "Ошибка")
      }
      setAffiliates((prev) =>
        prev.map((x) => (x.id === a.id ? { ...x, unpaid: 0 } : x))
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка")
    } finally {
      setAffiliateBusy(null)
    }
  }

  if (status === "loading") {
    return <p className="text-center py-16 text-muted">Загрузка…</p>
  }

  if (status === "forbidden") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-serif font-semibold text-ink mb-2">
          Нет доступа
        </h1>
        <p className="text-muted">
          Эта страница доступна только администраторам.
        </p>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-muted">
        Не удалось загрузить данные.
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-ink">
          Админ-панель
        </h1>
        <button
          onClick={load}
          className="text-sm text-clay-text hover:text-clay-hover"
        >
          Обновить
        </button>
      </header>

      <div className="flex gap-2 border-b border-line">
        <button
          onClick={() => setTab("users")}
          className={`px-3 py-2 rounded-none text-sm font-semibold transition-colors border-b-2 -mb-px ${
            tab === "users"
              ? "border-clay text-clay-text"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          Пользователи
        </button>
        <button
          onClick={() => setTab("affiliate")}
          className={`px-3 py-2 rounded-none text-sm font-semibold transition-colors border-b-2 -mb-px ${
            tab === "affiliate"
              ? "border-clay text-clay-text"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          Партнёрская программа
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {tab === "users" && (
        <>
          <p className="text-sm text-muted">
            Всего пользователей: {users.length}
          </p>

      {/* Компактный список: 3 строки на клиента вместо широкой таблицы.
          Колонки «Почта/Telegram/визиты/расход» не влезали по ширине —
          на узком экране появлялась горизонтальная прокрутка. */}
      <div className="rounded-none border border-line bg-surface divide-y divide-line">
        {users.map((u) => (
          <div key={u.id} className="px-3 py-2.5 sm:px-4 hover:bg-ink/5">
            {/* Строка 1: кто + тариф + баланс + действия */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <button
                onClick={() => toggleReferrals(u)}
                className="text-left text-sm font-medium text-ink hover:text-clay-text transition-colors"
              >
                {u.email || "—"}
              </button>
              {subActive(u) ? (
                <span className="rounded-none bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                  Pro до {formatDate(u.sub_expires_at)}
                </span>
              ) : u.sub_status === "pro" && u.sub_expires_at ? (
                <span className="text-xs font-semibold text-red-600">
                  Pro истёк {formatDate(u.sub_expires_at)}
                </span>
              ) : (
                <span className="text-xs text-muted">Free</span>
              )}
              <span className="text-xs text-ink-soft">
                {formatTokens(u.tokens_balance)} ток.
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  onClick={() => grantPro(u)}
                  disabled={busy === u.id}
                  className="px-2 py-1 rounded-none bg-clay-soft text-xs font-semibold text-clay-text transition-colors hover:bg-clay/20 disabled:opacity-40"
                >
                  {busy === u.id ? "…" : "Выдать Pro"}
                </button>
                <button
                  onClick={() => toggleAdmin(u)}
                  disabled={busy === u.id}
                  className={`px-2 py-1 rounded-none text-xs font-semibold transition-colors disabled:opacity-40 ${
                    u.is_admin
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-ink/5 text-ink-soft hover:bg-ink/10"
                  }`}
                >
                  {busy === u.id ? "…" : u.is_admin ? "Админ ✓" : "Сделать админом"}
                </button>
              </div>
            </div>

            {/* Строка 2: telegram/бот + атрибуция */}
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-muted">
              <span>
                {u.telegram_id
                  ? u.username
                    ? `@${u.username}`
                    : `tg id ${u.telegram_id}`
                  : "без Telegram"}
              </span>
              {u.first_name && <span>· {u.first_name}</span>}
              {u.telegram_id && u.bot_status === "blocked" && (
                <span className="text-red-600">· отписался</span>
              )}
              {u.telegram_id && u.bot_status === "active" && (
                <span className="text-emerald-600">· подписан</span>
              )}
              <span>
                ·{" "}
                {u.referred_by_email
                  ? `приглашён: ${u.referred_by_email}`
                  : "органический"}
              </span>
              {u.referral_code && <span>· ref: {u.referral_code}</span>}
              {u.ref_source && <span>· src: {u.ref_source}</span>}
            </div>

            {/* Строка 3: метрики */}
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-soft">
              <span>рег. {formatRegistered(u.created_at)}</span>
              {u.last_seen && <span>· визит {formatRegistered(u.last_seen)}</span>}
              {u.last_bot_seen && <span>· бот {formatRegistered(u.last_bot_seen)}</span>}
              <span>· исп. {formatTokens(u.uses_count)}</span>
              <span>· израсх. {formatTokens(u.tokens_spent)}</span>
              <span>
                · рефералы {u.referrals_l1}{" "}
                <span className="text-muted">(+{u.referrals_l2})</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {expanded && referrals[expanded] && (
        <div className="rounded-none border border-line bg-surface p-4">
          <h2 className="font-semibold text-ink mb-3">
            Рефералы ({referrals[expanded].length})
          </h2>
          {referrals[expanded].length === 0 ? (
            <p className="text-sm text-muted">Пока нет рефералов.</p>
          ) : (
            <ul className="space-y-2">
              {referrals[expanded].map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between text-sm text-ink-soft"
                >
                  <span>
                    {r.email || r.first_name || r.username || `tg:${r.telegram_id}`}
                  </span>
                  <span className="text-xs text-muted">
                    {r.tokens_balance.toLocaleString("ru-RU")} токенов
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
        </>
      )}

      {tab === "affiliate" && (
        <div className="rounded-none border border-line overflow-x-auto bg-surface">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted border-b border-line">
              <tr>
                <th className="px-4 py-3 font-medium">Партнёр</th>
                <th className="px-4 py-3 font-medium">Ref-код</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Привёл</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Заработано</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">К выплате</th>
                <th className="px-4 py-3 font-medium">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {affiliates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-muted">
                    Пока нет партнёров.
                  </td>
                </tr>
              ) : (
                affiliates.map((a) => (
                  <tr key={a.id} className="hover:bg-ink/5">
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {a.email || a.first_name || a.username || "—"}
                      </div>
                      {a.username && a.username !== a.email && (
                        <div className="text-xs text-muted">@{a.username}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-soft font-mono text-xs">
                      {a.referral_code || "—"}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {a.l1} <span className="text-muted">(+{a.l2})</span>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {formatTokens(a.earned)} ₽
                    </td>
                    <td className="px-4 py-3 text-ink-soft font-semibold">
                      {formatTokens(a.unpaid)} ₽
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => markPaid(a)}
                        disabled={a.unpaid === 0 || affiliateBusy === a.id}
                        className="px-3 py-1 rounded-none text-xs font-semibold bg-emerald-100 text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {affiliateBusy === a.id ? "…" : "Выплачено"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
