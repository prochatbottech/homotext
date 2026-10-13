"use client"

import { useEffect, useRef, useState } from "react"
import { fetchSubscriptionStatus, humanizeText, HUMANIZE_STYLES } from "@/lib/api"
import { getToken } from "@/lib/auth"
import Markdown from "@/components/Markdown"
import { useI18n } from "@/components/LocaleProvider"
import { CheckIcon, CopyIcon, HumanizeIcon, SpinnerIcon } from "@/components/icons"

const STATE_KEY = "homotext_demo_state"

type StoredState = {
  input: string
  output: string
  style: string
  instruction: string
}

export default function HumanizeDemo() {
  const { t, n } = useI18n()
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [style, setStyle] = useState("student")
  const [instruction, setInstruction] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [usage, setUsage] = useState("")
  const [elapsed, setElapsed] = useState(0)
  const [view, setView] = useState<"preview" | "raw">("preview")
  const [authed, setAuthed] = useState(false)
  // Лимит длины зависит от того, бесплатная попытка или уже оплаченная,
  // поэтому его сообщает бэкенд, а не константа во фронтенде.
  const [textLimit, setTextLimit] = useState<number | null>(null)
  const [freeLeft, setFreeLeft] = useState<number | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const hydrated = useRef(false)

  // Очеловечивание доступно только зарегистрированным: 5 бесплатных попыток
  // считаются аккаунту, поэтому демо до входа не работает.
  useEffect(() => {
    const check = () => setAuthed(Boolean(getToken()))
    check()
    window.addEventListener("homotext:auth-changed", check)
    window.addEventListener("focus", check)
    return () => {
      window.removeEventListener("homotext:auth-changed", check)
      window.removeEventListener("focus", check)
    }
  }, [])

  useEffect(() => {
    if (!authed) {
      setTextLimit(null)
      setFreeLeft(null)
      return
    }
    fetchSubscriptionStatus()
      .then((s) => {
        setTextLimit(s.text_limit)
        setFreeLeft(s.free_remaining)
      })
      .catch(() => {})
  }, [authed])

  // Восстанавливаем черновик после полной перезагрузки (возврат из оплаты/входа).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STATE_KEY)
      if (!raw) return
      const s = JSON.parse(raw) as Partial<StoredState>
      if (typeof s.input === "string") setInput(s.input)
      if (typeof s.output === "string") setOutput(s.output)
      if (typeof s.style === "string") setStyle(s.style)
      if (typeof s.instruction === "string") setInstruction(s.instruction)
    } catch {}
  }, [])

  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true
      return
    }
    try {
      sessionStorage.setItem(
        STATE_KEY,
        JSON.stringify({ input, output, style, instruction })
      )
    } catch {}
  }, [input, output, style, instruction])

  // Индикатор времени: показываем, что система работает.
  useEffect(() => {
    if (!loading) return
    const id = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [loading])

  const stage =
    elapsed < 3
      ? t("demo.stage1")
      : elapsed < 8
        ? t("demo.stage2")
        : t("demo.stage3")

  const handleHumanize = async () => {
    if (!input.trim() || input.trim().length < 10) return
    setElapsed(0)
    setLoading(true)
    setError("")
    setOutput("")
    setCopied(false)
    setUsage("")
    setView("preview")

    try {
      const result = await humanizeText(
        input,
        style,
        instruction.trim() || undefined
      )
      setOutput(result.humanized)

      const parts: string[] = []
      if (result.tokens_used !== null && result.tokens_used !== undefined) {
        parts.push(t("demo.tokensUsed", { n: n(result.tokens_used) }))
      }
      if (result.tokens_balance !== null && result.tokens_balance !== undefined) {
        parts.push(t("demo.balance", { n: n(result.tokens_balance) }))
      } else if (
        result.free_remaining !== null &&
        result.free_remaining !== undefined
      ) {
        parts.push(t("demo.freeLeft", { n: n(result.free_remaining) }))
      }
      setUsage(parts.join(" · "))
    } catch (e) {
      setError(e instanceof Error ? e.message : t("demo.error"))
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const html = previewRef.current?.innerHTML ?? ""
    const wrapped = html
      ? `<div style="font-family:inherit;font-size:15px;line-height:1.6">${html}</div>`
      : ""
    try {
      if (html && typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([wrapped], { type: "text/html" }),
            "text/plain": new Blob([output], { type: "text/plain" }),
          }),
        ])
      } else {
        await navigator.clipboard.writeText(output)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      try {
        await navigator.clipboard.writeText(output)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {}
    }
  }

  if (!authed) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-8 text-center space-y-4">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            {t("demo.loginRequired")}
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t("demo.loginHint")}
          </p>
          <button
            onClick={() => window.dispatchEvent(new Event("homotext:open-auth"))}
            className="w-full py-3.5 rounded-2xl bg-accent text-white font-bold text-base hover:bg-accent-hover transition-colors min-h-[48px]"
          >
            {t("demo.loginButton")}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 sm:space-y-8">
      {/* Before — robotic text */}
      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-zinc-300 shrink-0" />
          <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {t("demo.aiLabel")}
          </span>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("demo.placeholder")}
          maxLength={textLimit ?? undefined}
          className="w-full h-36 sm:h-40 p-4 sm:p-5 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 placeholder:text-zinc-300 dark:placeholder:text-zinc-500 resize-none focus:outline-none focus:ring-0 focus:border-accent-border dark:focus:border-accent-border text-sm sm:text-base leading-relaxed transition-colors"
        />
        {textLimit !== null && (
          <div className="flex items-center justify-between gap-3 text-[11px] text-zinc-400 dark:text-zinc-500">
            <span>
              {freeLeft
                ? t("demo.freeLimitHint", { n: n(textLimit), left: n(freeLeft) })
                : t("demo.limitHint", { n: n(textLimit) })}
            </span>
            <span className="shrink-0">
              {n(input.length)} / {n(textLimit)}
            </span>
          </div>
        )}
      </div>

      {/* Style picker */}
      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
          <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {t("demo.styleLabel")}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {HUMANIZE_STYLES.map((key) => (
            <button
              key={key}
              onClick={() => setStyle(key)}
              className={`py-2.5 px-2 rounded-2xl border-2 text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] min-h-[44px] ${
                style === key
                  ? "border-accent bg-accent-soft text-accent-text"
                  : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600"
              }`}
              style={{ touchAction: "manipulation" }}
            >
              {t(`demo.style.${key}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Custom instruction */}
      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
          <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {t("demo.instructionLabel")}
          </span>
        </div>
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder={t("demo.instructionPlaceholder")}
          maxLength={500}
          className="w-full h-20 p-3 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 placeholder:text-zinc-300 dark:placeholder:text-zinc-500 resize-none focus:outline-none focus:border-accent-border dark:focus:border-accent-border text-sm leading-relaxed transition-colors"
        />
      </div>

      {/* Transform button */}
      <button
        onClick={handleHumanize}
        disabled={loading || input.trim().length < 10}
        className="w-full py-3.5 sm:py-4 rounded-2xl bg-accent text-white text-base sm:text-lg font-bold transition-all hover:bg-accent-hover disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98] min-h-[48px]"
        style={{ touchAction: "manipulation" }}
      >
        <span className="flex items-center justify-center gap-2">
          {loading ? (
            <>
              <SpinnerIcon className="animate-spin h-5 w-5 shrink-0" />
              <span>{t("demo.submitting")}</span>
            </>
          ) : (
            <>
              <HumanizeIcon className="h-5 w-5 shrink-0" />
              <span>{t("demo.submit")}</span>
            </>
          )}
        </span>
      </button>

      {/* Status indicator */}
      {loading && (
        <div className="space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-accent transition-all duration-1000 ease-linear"
              style={{ width: `${Math.min(95, (elapsed / 20) * 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-zinc-400 dark:text-zinc-500">
            <span>{stage}</span>
            <span>{t("demo.elapsed", { n: elapsed })}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 sm:p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-xs sm:text-sm font-medium">
          {error}
        </div>
      )}

      {usage && (
        <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">{usage}</p>
      )}

      {/* After — human text */}
      {output && (
        <div className="space-y-2 sm:space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-accent-text">
              {t("demo.humanLabel")}
            </span>
          </div>

          <div className="rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden">
            <div className="flex items-center gap-1 px-2 py-1.5 border-b border-zinc-100 dark:border-zinc-800">
              {(["preview", "raw"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors ${
                    view === v
                      ? "bg-accent-soft text-accent-text"
                      : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
                  }`}
                >
                  {v === "preview" ? t("demo.preview") : t("demo.raw")}
                </button>
              ))}
              <span className="ml-auto pr-1 text-[10px] text-zinc-400 dark:text-zinc-500">
                {view === "raw" ? t("demo.hintRaw") : t("demo.hintPreview")}
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <div
                ref={previewRef}
                className={`text-zinc-900 dark:text-zinc-100 text-sm sm:text-base break-words ${
                  view === "preview" ? "" : "hidden"
                }`}
              >
                <Markdown>{output}</Markdown>
              </div>
              {view === "raw" && (
                <textarea
                  value={output}
                  onChange={(e) => setOutput(e.target.value)}
                  spellCheck={false}
                  className="w-full h-48 sm:h-56 resize-y bg-transparent font-mono text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              )}
            </div>
          </div>

          <button
            onClick={handleCopy}
            className="w-full py-3 rounded-2xl border-2 border-accent-border bg-white dark:bg-zinc-900 text-accent-text font-semibold text-xs sm:text-sm hover:bg-accent-soft transition-colors active:scale-[0.98] min-h-[44px] flex items-center justify-center gap-2"
            style={{ touchAction: "manipulation" }}
          >
            {copied ? (
              <CheckIcon className="w-4 h-4 shrink-0" />
            ) : (
              <CopyIcon className="w-4 h-4 shrink-0" />
            )}
            {copied ? t("demo.copied") : t("demo.copy")}
          </button>
        </div>
      )}
    </div>
  )
}
