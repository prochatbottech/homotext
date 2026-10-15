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

  if (status === "loading") {
    return <p className="text-center py-16 text-zinc-500">Загрузка…</p>
  }

  if (status === "forbidden") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          Нет доступа
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          Эта страница доступна только администраторам.
        </p>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-zinc-500">
        Не удалось загрузить данные.
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          Админ-панель
        </h1>
        <button
          onClick={load}
          className="text-sm text-accent hover:text-accent-hover"
        >
          Обновить
        </button>
      </header>

      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Всего пользователей: {users.length}
      </p>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 overflow-x-auto bg-white dark:bg-zinc-900">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-700">
            <tr>
              <th className="px-4 py-3 font-medium">Почта</th>
              <th className="px-4 py-3 font-medium">Telegram</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Регистрация</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Использований</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Израсходовано</th>
              <th className="px-4 py-3 font-medium">Остаток</th>
              <th className="px-4 py-3 font-medium">Рефералы</th>
              <th className="px-4 py-3 font-medium">Админ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleReferrals(u)}
                    className="text-left hover:text-accent transition-colors"
                  >
                    <div className="font-medium text-zinc-900 dark:text-zinc-100">
                      {u.email || "—"}
                    </div>
                    <div className="text-xs text-zinc-400 dark:text-zinc-500">
                      {u.referred_by_email
                        ? `приглашён: ${u.referred_by_email}`
                        : "органический"}
                      {u.referral_code ? ` · ref: ${u.referral_code}` : ""}
                    </div>
                  </button>
                </td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                  {u.telegram_id ? (
                    <>
                      <div>{u.username ? `@${u.username}` : `id ${u.telegram_id}`}</div>
                      {u.first_name && (
                        <div className="text-xs text-zinc-400 dark:text-zinc-500">
                          {u.first_name}
                        </div>
                      )}
                    </>
                  ) : (
                    <span className="text-zinc-400 dark:text-zinc-500">—</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-zinc-700 dark:text-zinc-300">
                  {formatRegistered(u.created_at)}
                </td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                  {formatTokens(u.uses_count)}
                </td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                  {formatTokens(u.tokens_spent)}
                </td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                  {formatTokens(u.tokens_balance)}
                </td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                  {u.referrals_l1} <span className="text-zinc-400">(+{u.referrals_l2})</span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleAdmin(u)}
                    disabled={busy === u.id}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 ${
                      u.is_admin
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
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
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-4">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
            Рефералы ({referrals[expanded].length})
          </h2>
          {referrals[expanded].length === 0 ? (
            <p className="text-sm text-zinc-400">Пока нет рефералов.</p>
          ) : (
            <ul className="space-y-2">
              {referrals[expanded].map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between text-sm text-zinc-700 dark:text-zinc-300"
                >
                  <span>
                    {r.email || r.first_name || r.username || `tg:${r.telegram_id}`}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {r.tokens_balance.toLocaleString("ru-RU")} токенов
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
