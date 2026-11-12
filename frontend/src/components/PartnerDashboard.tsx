"use client"

import { useEffect, useState } from "react"
import { getToken } from "@/lib/auth"
import { fetchAffiliate, AffiliateStats } from "@/lib/affiliate"
import { useI18n } from "@/components/LocaleProvider"

export default function PartnerDashboard() {
  const { locale, t, href } = useI18n()
  // Партнёрка открыта только в RU. Для иностранных локалей — «Скоро»:
  // нужно решить, как выплачивать вознаграждение за рубеж.
  const enabled = locale === "ru"
  const [loggedIn, setLoggedIn] = useState(false)
  const [affiliate, setAffiliate] = useState<AffiliateStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }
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
  }, [enabled])

  const copy = () => {
    if (!affiliate) return
    navigator.clipboard.writeText(affiliate.referral_link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!enabled) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-none bg-clay-soft text-clay-text font-mono text-xs font-semibold uppercase tracking-wide">
          {t("partner.soon")}
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-ink">
          {t("partner.title")}
        </h1>
        <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
          {t("partner.soonText")}
        </p>
        <a
          href={href("/")}
          className="inline-block px-6 py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors"
        >
          {t("partner.backHome")}
        </a>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-muted">
        Загрузка…
      </div>
    )
  }

  if (!loggedIn) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-ink mb-4">
          Партнёрская программа
        </h1>
        <p className="text-muted mb-8">
          Войди в аккаунт, чтобы получить реферальную ссылку и следить за
          заработком.
        </p>
        <a
          href="/"
          className="inline-block px-6 py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors"
        >
          Войти на главной
        </a>
        <div className="mt-10 text-left">
          <PayoutsNotice />
        </div>
      </div>
    )
  }

  if (!affiliate) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-muted">
        Не удалось загрузить данные
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-ink">
          Партнёрская программа
        </h1>
        <p className="text-sm text-muted max-w-lg mx-auto">
          Приводи друзей — получай 20% с их покупок и 10% с покупок их рефералов.
        </p>
      </header>

      {/* Реферальная ссылка */}
      <section className="p-5 sm:p-6 rounded-none border border-clay-border bg-surface space-y-3">
        <label className="text-xs font-semibold text-muted uppercase tracking-wide">
          Твоя реферальная ссылка
        </label>
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={affiliate.referral_link}
            className="flex-1 px-3 py-2.5 rounded-none border border-line bg-surface text-sm text-ink-soft min-w-0"
          />
          <button
            onClick={copy}
            className="shrink-0 px-4 py-2.5 rounded-none bg-ink text-paper text-sm font-semibold hover:bg-ink-hover transition-colors"
          >
            {copied ? "✓ Скопировано" : "Копировать"}
          </button>
        </div>
        <p className="text-xs text-muted">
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
        <h2 className="text-lg font-serif font-semibold text-ink">История начислений</h2>
        {affiliate.history.length === 0 ? (
          <p className="text-sm text-muted">
            Пока нет начислений. Поделись ссылкой, чтобы начать зарабатывать.
          </p>
        ) : (
          <div className="rounded-none border border-line bg-surface overflow-hidden">
            {affiliate.history.map((h, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line last:border-b-0"
              >
                <div className="text-sm text-ink-soft min-w-0">
                  <div className="font-medium truncate">
                    {h.pack_name} · уровень {h.level}
                  </div>
                  <div className="text-xs text-muted">
                    {h.created_at.slice(0, 10)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold text-ink">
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
      <section className="p-5 rounded-none bg-ink/5 border border-line space-y-2 text-sm text-ink-soft">
        <h2 className="font-semibold text-ink">Как это работает</h2>
        <p>1. Поделись своей реферальной ссылкой.</p>
        <p>2. Покупатель по ссылке получает скидку 20% на пакет токенов.</p>
        <p>3. Ты получаешь 20% с его покупок и 10% с покупок тех, кого привёл он.</p>
        <p>4. Вознаграждение копится на балансе и выплачивается вручную.</p>
      </section>

      {/* Выплаты (RU) */}
      <PayoutsNotice />
    </div>
  )
}

/** Условия выплат — показываем и гостю, и партнёру (важно до регистрации). */
function PayoutsNotice() {
  return (
    <section className="p-5 rounded-none border border-clay-border bg-clay-soft/40 space-y-1.5">
      <h2 className="font-semibold text-ink">Выплаты</h2>
      <p className="text-sm text-ink-soft leading-relaxed">
        Вознаграждение выплачивается на реквизиты <b>самозанятого, ИП или ООО</b>.
      </p>
      <p className="text-xs text-muted leading-relaxed">
        Выплаты производятся вручную — напиши на svjatoslav0312@gmail.com, согласуем детали.
      </p>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-none border border-line bg-surface text-center">
      <div className="text-xl font-serif font-semibold text-ink">{value}</div>
      <div className="text-[11px] text-muted mt-1">{label}</div>
    </div>
  )
}
