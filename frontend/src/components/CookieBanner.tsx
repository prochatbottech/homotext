"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useI18n } from "@/components/LocaleProvider"
import {
  CONSENT_KEY,
  applyConsent,
  readConsentChoice,
  type ConsentChoice,
} from "@/lib/analytics"

/**
 * Баннер согласия. Он не просто скрывается — выбор уходит в Consent Mode v2
 * (`gtag('consent','update')`), поэтому «Отказаться» реально выключает
 * аналитические cookie, а не только запоминается в localStorage.
 */
export default function CookieBanner() {
  const { t, href } = useI18n()
  const pathname = usePathname() || "/"
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    // Вернувшийся пользователь: выбор уже сделан — применяем его сразу, иначе
    // после перезагрузки согласие снова оказалось бы «запрещено» по умолчанию.
    const saved = readConsentChoice()
    if (!saved) return
    applyConsent(saved)
    const raf = requestAnimationFrame(() => setVisible(false))
    return () => cancelAnimationFrame(raf)
  }, [])

  const choose = (value: ConsentChoice) => {
    try {
      localStorage.setItem(CONSENT_KEY, value)
    } catch {}
    applyConsent(value)
    setVisible(false)
  }

  if (!visible) return null

  // В служебных окнах (OAuth-попап и т.п.) баннер не нужен — он ещё и мешал бы
  // локализации: возврат от OAuth приходит на путь без языкового префикса.
  const bare = pathname.replace(/^\/(ru|en|es|pt)(?=\/|$)/, "")
  if (bare === "/auth-callback" || bare === "/tg-login" || bare === "/tg-link") {
    return null
  }

  return (
    <div
      role="region"
      aria-label={t("cookie.aria")}
      className="fixed bottom-0 inset-x-0 z-50 p-3 sm:p-4"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3 bg-surface/95 backdrop-blur border border-line rounded-none px-4 py-3">
        <p className="text-sm text-ink-soft">
          {t("cookie.text")}{" "}
          <a
            href={href("/privacy")}
            className="underline hover:text-ink transition-colors"
          >
            {t("cookie.more")}
          </a>
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => choose("accepted")}
            className="px-4 py-2 rounded-none bg-ink text-paper text-sm font-semibold hover:bg-ink-hover transition-colors"
          >
            {t("cookie.accept")}
          </button>
          <button
            onClick={() => choose("declined")}
            className="px-4 py-2 rounded-none border border-line text-sm font-medium text-ink-soft hover:bg-ink/5 transition-colors"
          >
            {t("cookie.decline")}
          </button>
        </div>
      </div>
    </div>
  )
}
