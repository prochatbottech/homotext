"use client"

import { useEffect, useState } from "react"
import { getToken } from "@/lib/auth"
import { fetchAffiliate, AffiliateStats } from "@/lib/affiliate"

export default function PartnerDashboard() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [affiliate, setAffiliate] = useState<AffiliateStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!getToken()) {
      setLoggedIn(false)
      setLoading(false)
      return
    }
    setLoggedIn(true)
    fetchAffiliate()
      .then(setAffiliate)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const copy = () => {
    if (!affiliate) return
    navigator.clipboard.writeText(affiliate.referral_link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">
        Загрузка…
      </div>
    )
  }

  if (!loggedIn) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">
          Партнёрская программа
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mb-8">
          Войди в аккаунт, чтобы получить реферальную ссылку и следить за
          заработком.
        </p>
        <a
          href="/"
          className="inline-block px-6 py-3 rounded-xl bg-accent text-white font-bold text-sm hover:bg-accent-hover transition-colors"
        >
          Войти на главной
        </a>
      </div>
    )
  }

  if (!affiliate) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">
        Не удалось загрузить данные
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          Партнёрская программа
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-lg mx-auto">
          Приводи друзей — получай 20% с их покупок и 10% с покупок их рефералов.
        </p>
      </header>

      {/* Реферальная ссылка */}
      <section className="p-5 sm:p-6 rounded-2xl border-2 border-accent-border bg-white dark:bg-zinc-900 space-y-3">
        <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
          Твоя реферальная ссылка
        </label>
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={affiliate.referral_link}
            className="flex-1 px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-zinc-600 dark:text-zinc-300 min-w-0"
          />
          <button
            onClick={copy}
            className="shrink-0 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-bold hover:bg-accent-hover transition-colors"
          >
            {copied ? "✓ Скопировано" : "Копировать"}
          </button>
        </div>
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Покупатель по твоей ссылке получает скидку −20% на пакет токенов.
        </p>
      </section>

      {/* Статистика */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Рефералы (1 ур.)" value={affiliate.referrals_l1} />
        <Stat label="Рефералы (2 ур.)" value={affiliate.referrals_l2} />
        <Stat label="Заработано" value={`${affiliate.earned_total}₽`} />
        <Stat label="К выплате" value={`${affiliate.balance_unpaid}₽`} />
      </section>

      {/* История начислений */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">История начислений</h2>
        {affiliate.history.length === 0 ? (
          <p className="text-sm text-zinc-400 dark:text-zinc-500">
            Пока нет начислений. Поделись ссылкой, чтобы начать зарабатывать.
          </p>
        ) : (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden">
            {affiliate.history.map((h, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-b-0"
              >
                <div className="text-sm text-zinc-700 dark:text-zinc-200 min-w-0">
                  <div className="font-medium truncate">
                    {h.pack_name} · уровень {h.level}
                  </div>
                  <div className="text-xs text-zinc-400 dark:text-zinc-500">
                    {h.created_at.slice(0, 10)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    +{h.amount_rub}₽
                  </div>
                  <div
                    className={`text-xs ${
                      h.paid ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {h.paid ? "Выплачено" : "Ожидает выплаты"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Как это работает */}
      <section className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
        <h2 className="font-bold text-zinc-900 dark:text-zinc-100">Как это работает</h2>
        <p>1. Поделись своей реферальной ссылкой.</p>
        <p>2. Покупатель по ссылке получает скидку 20% на пакет токенов.</p>
        <p>3. Ты получаешь 20% с его покупок и 10% с покупок тех, кого привёл он.</p>
        <p>4. Выплаты производятся вручную — напиши нам на svjatoslav0312@gmail.com.</p>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-center">
      <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{value}</div>
      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">{label}</div>
    </div>
  )
}
