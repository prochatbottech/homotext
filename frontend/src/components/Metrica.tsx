"use client"

import { useEffect } from "react"
import {
  CONSENT_EVENT,
  METRICA_ENABLED,
  YM_COUNTER_ID,
  YM_INIT_OPTIONS,
  readConsentChoice,
} from "@/lib/analytics"

type YmQueue = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number }

/**
 * Счётчик Яндекс.Метрики.
 *
 * Грузится ТОЛЬКО после согласия на cookie. У Метрики нет режима согласия, как
 * у GA4 (Consent Mode), поэтому единственный способ не писать её cookie до
 * нажатия «Принять» — не подключать тег вообще. Согласие приходит двумя путями:
 * сохранённый выбор читается сразу при монтировании, а новое решение — по
 * событию CONSENT_EVENT из баннера.
 *
 * Реализация повторяет официальный сниппет: сначала создаётся очередь `ym`,
 * затем подключается tag.js (он забирает очередь и подменяет функцию), после
 * чего вызывается `init`. Так init не теряется, если tag.js ещё грузится.
 */
function loadCounter() {
  const w = window as unknown as { ym?: YmQueue }
  if (typeof w.ym === "function") return

  const queue: YmQueue = (...args) => {
    queue.a = queue.a || []
    queue.a.push(args)
  }
  queue.l = Date.now()
  w.ym = queue

  const tag = document.createElement("script")
  tag.async = true
  tag.src = `https://mc.yandex.ru/metrika/tag.js?id=${YM_COUNTER_ID}`
  document.head.appendChild(tag)

  queue(Number(YM_COUNTER_ID), "init", YM_INIT_OPTIONS)
}

export default function Metrica() {
  useEffect(() => {
    if (!METRICA_ENABLED || !YM_COUNTER_ID) return

    const onConsent = () => {
      if (readConsentChoice() === "accepted") loadCounter()
    }

    if (readConsentChoice() === "accepted") loadCounter()
    window.addEventListener(CONSENT_EVENT, onConsent)
    return () => window.removeEventListener(CONSENT_EVENT, onConsent)
  }, [])

  return null
}
