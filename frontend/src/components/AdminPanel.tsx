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

      <div className="rounded-none border border-line overflow-x-auto bg-surface">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted border-b border-line">
            <tr>
              <th className="px-4 py-3 font-medium">Почта</th>
              <th className="px-4 py-3 font-medium">Telegram</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Бот</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Регистрация</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Посл. визит</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Использований</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Израсходовано</th>
              <th className="px-4 py-3 font-medium">Остаток</th>
              <th className="px-4 py-3 font-medium">Рефералы</th>
              <th className="px-4 py-3 font-medium">Админ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-ink/5">
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleReferrals(u)}
                    className="text-left hover:text-clay-text transition-colors"
                  >
                    <div className="font-medium text-ink">
                      {u.email || "—"}
                    </div>
                    <div className="text-xs text-muted">
                      {u.referred_by_email
                        ? `приглашён: ${u.referred_by_email}`
                        : "органический"}
                      {u.referral_code ? ` · ref: ${u.referral_code}` : ""}
                      {u.ref_source ? ` · src: ${u.ref_source}` : ""}
                    </div>
                  </button>
                </td>
                <td className="px-4 py-3 text-ink-soft">
                  {u.telegram_id ? (
                    <>
                      <div>{u.username ? `@${u.username}` : `id ${u.telegram_id}`}</div>
                      {u.first_name && (
                        <div className="text-xs text-muted">
                          {u.first_name}
                        </div>
                      )}
                    </>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {!u.telegram_id ? (
                    <span className="text-muted">—</span>
                  ) : u.bot_status === "blocked" ? (
                    <span className="text-red-600">Отписался</span>
                  ) : u.bot_status === "active" ? (
                    <span className="text-emerald-600">Подписан</span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-ink-soft">
                  {formatRegistered(u.created_at)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-ink-soft">
                  {u.last_seen ? (
                    formatRegistered(u.last_seen)
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                  {u.last_bot_seen && (
                    <div className="text-xs text-muted">
                      бот: {formatRegistered(u.last_bot_seen)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-ink-soft">
                  {formatTokens(u.uses_count)}
                </td>
                <td className="px-4 py-3 text-ink-soft">
                  {formatTokens(u.tokens_spent)}
                </td>
                <td className="px-4 py-3 text-ink-soft">
                  {formatTokens(u.tokens_balance)}
                </td>
                <td className="px-4 py-3 text-ink-soft">
                  {u.referrals_l1} <span className="text-muted">(+{u.referrals_l2})</span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleAdmin(u)}
                    disabled={busy === u.id}
                    className={`px-3 py-1 rounded-none text-xs font-semibold transition-colors disabled:opacity-40 ${
                      u.is_admin
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-ink/5 text-ink-soft hover:bg-ink/10"
                    }`}
                  >
                    {busy === u.id ? "…" : u.is_admin ? "Админ ✓" : "Сделать админом"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
