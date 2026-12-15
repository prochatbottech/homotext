"use client"

import { useEffect, useRef, useState } from "react"
import {
  fetchSubscriptionStatus,
  humanizePreview,
  revealPreview,
  runTool,
  TOOL_IDS,
  HUMANIZE_STYLES,
  DISCIPLINES,
  ACADEMIC_STYLE_KEYS,
  type HumanizeResponse,
  type ToolId,
} from "@/lib/api"
import { getToken } from "@/lib/auth"
import { trackEvent, GA_EVENT_HUMANIZE } from "@/lib/analytics"
import Markdown from "@/components/Markdown"
import LimitPaywall from "@/components/LimitPaywall"
import { useI18n } from "@/components/LocaleProvider"
import {
  BoldIcon,
  CheckIcon,
  CopyIcon,
  H2Icon,
  H3Icon,
  HumanizeIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  QuoteIcon,
  SpinnerIcon,
} from "@/components/icons"

const STATE_KEY = "homotext_demo_state"
// Анонимный teaser ограничен бесплатным лимитом знаков — значение обязано
// совпадать с FREE_TEXT_LIMIT в lib/config.py.
const ANON_TEXT_LIMIT = 1000

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Подсветка замен/исправлений прямо в готовом тексте. Термины — это НОВЫЕ
 * слова (то, чем заменили), потому что старых в выводе уже нет.
 */
function HighlightedText({ text, terms }: { text: string; terms: string[] }) {
  const active = terms.filter(Boolean).sort((a, b) => b.length - a.length)
  if (!active.length) return <>{text}</>

  const re = new RegExp(`(${active.map(escapeRegExp).join("|")})`, "gi")
  const lowered = new Set(active.map((t) => t.toLowerCase()))
  return (
    <>
      {text.split(re).map((part, i) =>
        part && lowered.has(part.toLowerCase()) ? (
          <mark key={i} className="rounded-none bg-clay-soft px-1 text-clay-text">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

type StoredState = {
  input: string
  output: string
  style: string
  instruction: string
  tool: string
}

type ToolResponse = HumanizeResponse & {
  tool?: ToolId
  changes?: { from: string; to: string; alternatives?: string[] }[] | null
  score?: number | null
  reasons?: string[] | null
  issues?: { from: string; to: string; reason?: string }[] | null
}

/**
 * Текстовая студия: 7 инструментов в одном интерфейсе с MD-редактором.
 * `humanize` — единственный инструмент с бесплатным тиром (teaser/gate);
 * остальные доступны только авторизованному пользователю с балансом.
 *
 * `placeholder` — подсказка для поля ввода humanize (кластерные страницы
 * подставляют свою).
 */
export default function HumanizeDemo({
  placeholder,
  source = "home",
  initialTool = "humanize",
}: {
  placeholder?: string
  source?: string
  initialTool?: ToolId
} = {}) {
  const { t, n, href } = useI18n()
  const [tool, setTool] = useState<ToolId>(initialTool)
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [style, setStyle] = useState("student")
  const [discipline, setDiscipline] = useState("")
  const [instruction, setInstruction] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [usage, setUsage] = useState("")
  const [elapsed, setElapsed] = useState(0)
  const [view, setView] = useState<"preview" | "raw">("preview")
  const [inputMode, setInputMode] = useState<"edit" | "preview">("edit")
  const [authed, setAuthed] = useState(false)
  const [textLimit, setTextLimit] = useState<number>(ANON_TEXT_LIMIT)
  const [freeLeft, setFreeLeft] = useState<number | null>(null)
  const [freeRequiresLogin, setFreeRequiresLogin] = useState(false)
  // Идёт ли оплаченный период подписки — от этого зависит доступ к платным
  // инструментам (и метка «На тарифе» у тех, у кого подписки нет).
  const [subActive, setSubActive] = useState(false)
  const [teaser, setTeaser] = useState(false)
  const [teaserText, setTeaserText] = useState("")
  const [paywallOpen, setPaywallOpen] = useState(false)
  const [pendingPreviewId, setPendingPreviewId] = useState<string | null>(null)
  const [changes, setChanges] = useState<ToolResponse["changes"]>(null)
  const [score, setScore] = useState<number | null>(null)
  const [reasons, setReasons] = useState<string[] | null>(null)
  const [issues, setIssues] = useState<ToolResponse["issues"]>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const outputRef = useRef<HTMLTextAreaElement>(null)
  const hydrated = useRef(false)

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
      setTextLimit(ANON_TEXT_LIMIT)
      setFreeLeft(null)
      setFreeRequiresLogin(false)
      setSubActive(false)
      return
    }
    fetchSubscriptionStatus()
      .then((s) => {
        setTextLimit(s.text_limit)
        setFreeLeft(s.free_remaining)
        setFreeRequiresLogin(Boolean(s.free_requires_login))
        setSubActive(Boolean(s.pro_access ?? s.active))
      })
      .catch(() => {})
  }, [authed])

  useEffect(() => {
    if (!authed || !pendingPreviewId) return
    let cancelled = false
    revealPreview(pendingPreviewId)
      .then((r) => {
        if (cancelled) return
        setOutput(r.humanized)
        setFreeLeft(r.free_remaining)
        setUsage(buildUsage(r))
        setTeaser(false)
        setPendingPreviewId(null)
        setView("preview")
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : t("demo.error"))
        setTeaser(false)
        setPendingPreviewId(null)
      })
    return () => {
      cancelled = true
    }
  }, [authed, pendingPreviewId])

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STATE_KEY)
      if (!raw) return
      const s = JSON.parse(raw) as Partial<StoredState>
      if (typeof s.input === "string") setInput(s.input)
      if (typeof s.output === "string") setOutput(s.output)
      if (typeof s.style === "string") setStyle(s.style)
      if (typeof s.instruction === "string") setInstruction(s.instruction)
      if (typeof s.tool === "string") setTool(s.tool as ToolId)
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
        JSON.stringify({ input, output, style, instruction, tool })
      )
    } catch {}
  }, [input, output, style, instruction, tool])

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

  const buildUsage = (r: HumanizeResponse): string => {
    const parts: string[] = []
    if (r.tokens_used !== null && r.tokens_used !== undefined) {
      parts.push(t("demo.tokensUsed", { n: n(r.tokens_used) }))
    }
    if (r.tokens_balance !== null && r.tokens_balance !== undefined) {
      parts.push(t("demo.balance", { n: n(r.tokens_balance) }))
    } else if (r.free_remaining !== null && r.free_remaining !== undefined) {
      parts.push(t("demo.freeLeft", { n: n(r.free_remaining) }))
    }
    return parts.join(" · ")
  }

  const minLength = tool === "generate" ? 3 : 10
  const submitLabel = tool === "humanize" ? t("demo.submit") : t(`tools.${tool}Run`)

  const handleSubmit = async () => {
    const text = input.trim()
    if (text.length < minLength) return

    trackEvent(GA_EVENT_HUMANIZE, { mode: authed ? "account" : "guest", tool })
    trackEvent("demo_used", { mode: authed ? "account" : "guest", tool, source })
    setElapsed(0)
    setLoading(true)
    setError("")
    setOutput("")
    setCopied(false)
    setUsage("")
    setView("preview")
    setTeaser(false)
    setTeaserText("")
    setChanges(null)
    setScore(null)
    setReasons(null)
    setIssues(null)

    try {
      if (tool !== "humanize") {
        if (!authed) {
          setError(t("tools.requireAuth"))
          return
        }
        const result = await runTool(tool, {
          text: input,
          style,
          extraInstruction: instruction.trim() || undefined,
          topic: tool === "generate" ? input : undefined,
        })
        setOutput(result.humanized)
        setChanges(result.changes ?? null)
        setScore(result.score ?? null)
        setReasons(result.reasons ?? null)
        setIssues(result.issues ?? null)
        setFreeLeft(result.free_remaining)
        setUsage(buildUsage(result))
      } else if (authed) {
        const result = await runTool("humanize", {
          text: input,
          style,
          extraInstruction: instruction.trim() || undefined,
          discipline: discipline || undefined,
        })
        setOutput(result.humanized)
        setFreeLeft(result.free_remaining)
        setUsage(buildUsage(result))
      } else {
        const { preview_id, snippet } = await humanizePreview(
          input,
          style,
          instruction.trim() || undefined,
          discipline || undefined
        )
        setPendingPreviewId(preview_id)
        setTeaserText(snippet ?? "")
        setTeaser(true)
      }
    } catch (e) {
      if ((e as { status?: number }).status === 402) setPaywallOpen(true)
      setError(e instanceof Error ? e.message : t("demo.error"))
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    // При подсветке копируем чистый текст: иначе <mark> попадёт в буфер.
    if (highlightTerms.length > 0) {
      try {
        await navigator.clipboard.writeText(output)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {}
      return
    }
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

  /** Вставить markdown-обёртку вокруг выделения — в поле ввода или вывода. */
  const insertMd = (target: "input" | "output", prefix: string, suffix = prefix) => {
    const el = target === "input" ? inputRef.current : outputRef.current
    if (!el) return
    const value = target === "input" ? input : output
    const setValue = target === "input" ? setInput : setOutput
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end)
    setValue(value.slice(0, start) + prefix + selected + suffix + value.slice(end))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + prefix.length, end + prefix.length)
    })
  }

  const MD_KEYS = [
    { id: "bold", label: t("editor.bold"), icon: BoldIcon, prefix: "**", suffix: "**" },
    { id: "italic", label: t("editor.italic"), icon: ItalicIcon, prefix: "_", suffix: "_" },
    { id: "h2", label: t("editor.h2"), icon: H2Icon, prefix: "\n## ", suffix: "" },
    { id: "h3", label: t("editor.h3"), icon: H3Icon, prefix: "\n### ", suffix: "" },
    { id: "list", label: t("editor.list"), icon: ListIcon, prefix: "\n- ", suffix: "" },
    { id: "quote", label: t("editor.quote"), icon: QuoteIcon, prefix: "\n> ", suffix: "" },
    { id: "link", label: t("editor.link"), icon: LinkIcon, prefix: "[", suffix: "](https://)" },
  ]

  /** Один и тот же тулбар для редактора ввода и редактора результата. */
  const renderToolbar = (target: "input" | "output") =>
    MD_KEYS.map((k) => (
      <button
        key={k.id}
        onClick={() => insertMd(target, k.prefix, k.suffix)}
        aria-label={k.label}
        title={k.label}
        className="h-7 w-7 flex items-center justify-center rounded-none text-muted hover:bg-ink/5 hover:text-ink transition-colors"
      >
        <k.icon className="w-4 h-4" />
      </button>
    ))

  const isHumanize = tool === "humanize"

  // Что подсвечивать в выводе: новые слова замен (paraphrase) или исправления
  // (grammar). Именно новые — старых слов в переписанном тексте уже нет.
  const highlightTerms =
    tool === "paraphrase"
      ? (changes ?? []).map((c) => c.to)
      : tool === "grammar"
        ? (issues ?? []).map((i) => i.to)
        : []

  /** Клик по варианту синонима: подставить его в текст и обновить замену. */
  const applyAlternative = (index: number, alt: string) => {
    if (!changes) return
    const current = changes[index]?.to
    if (!current) return
    setOutput((text) => text.split(current).join(alt))
    setChanges(changes.map((c, i) => (i === index ? { ...c, to: alt } : c)))
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 sm:space-y-8">
      {/* Переключатель инструментов */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {TOOL_IDS.map((id) => (
          <button
            key={id}
            onClick={() => setTool(id)}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-none border-b-2 text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] min-h-[36px] ${
              tool === id
                ? "border-clay text-ink"
                : "border-transparent text-ink-soft hover:text-ink"
            }`}
            style={{ touchAction: "manipulation" }}
          >
            {t(`tools.${id}`)}
            {id !== "humanize" && !subActive && (
              <span className="font-mono text-[9px] uppercase tracking-wide text-clay-text">
                {t("tools.paidOnly")}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Описание выбранного инструмента */}
      <p className="text-sm text-ink-soft leading-relaxed">
        {t(`tools.${tool}Desc`)}
      </p>

      {/* Платный инструмент без действующей подписки */}
      {!isHumanize && !subActive && (
        <div className="rounded-none border border-clay-border bg-clay-soft/40 p-3 sm:p-4 text-xs sm:text-sm text-ink-soft leading-relaxed">
          {t("tools.subscriptionRequired")}{" "}
          <a
            href={href("/account")}
            className="font-semibold text-clay-text underline hover:no-underline"
          >
            {t("tools.subscribe")}
          </a>
        </div>
      )}

      {/* Ввод + MD-редактор */}
      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-ink/20 shrink-0" />
          <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
            {isHumanize ? t("demo.aiLabel") : t(`tools.${tool}`)}
          </span>
        </div>

        {inputMode === "edit" ? (
          <>
            <div className="flex flex-wrap items-center gap-1 rounded-none border border-b-0 border-line bg-surface px-2 py-1.5">
              {renderToolbar("input")}
              <div className="ml-auto flex items-center gap-1">
                {(["edit", "preview"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setInputMode(m)}
                    className={`h-7 px-2 flex items-center rounded-none font-mono text-[11px] uppercase transition-colors ${
                      inputMode === m
                        ? "bg-clay-soft text-clay-text"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {t(`editor.${m}`)}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                tool === "generate"
                  ? t("tools.topicPlaceholder")
                  : placeholder ?? t("demo.placeholder")
              }
              maxLength={textLimit ?? undefined}
              className="w-full h-36 sm:h-40 p-4 sm:p-5 rounded-none border border-t-0 border-line bg-surface text-ink placeholder:text-muted resize-none focus:outline-none focus:ring-0 focus:border-clay-border text-sm sm:text-base leading-relaxed transition-colors"
            />
          </>
        ) : (
          <div className="rounded-none border border-line bg-surface p-4 sm:p-5 text-sm sm:text-base text-ink min-h-[10rem]">
            {input.trim() ? (
              <Markdown>{input}</Markdown>
            ) : (
              <span className="text-muted">
                {t("demo.placeholder")}
              </span>
            )}
          </div>
        )}

        {textLimit !== null && inputMode === "edit" && (
          <div className="flex items-center justify-between gap-3 text-[11px] text-muted">
            <span>
              {freeRequiresLogin
                ? t("demo.freeRequiresLogin")
                : freeLeft
                  ? t("demo.freeLimitHint", { n: n(textLimit), left: n(freeLeft) })
                  : t("demo.limitHint", { n: n(textLimit) })}
            </span>
            <span className="shrink-0">
              {n(input.length)} / {n(textLimit)}
            </span>
          </div>
        )}
      </div>

      {/* Стиль и инструкция — только для очеловечивания */}
      {isHumanize && (
        <>
          <div className="space-y-2 sm:space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-clay shrink-0" />
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                {t("demo.styleLabel")}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {HUMANIZE_STYLES.map((key) => (
                <button
                  key={key}
                  onClick={() => setStyle(key)}
                  className={`py-2.5 px-2 rounded-none border text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] min-h-[44px] ${
                    style === key
                      ? "border-clay bg-clay-soft text-clay-text"
                      : "border-line bg-surface text-ink-soft hover:border-ink/30 hover:text-ink"
                  }`}
                  style={{ touchAction: "manipulation" }}
                >
                  {t(`demo.style.${key}`)}
                </button>
              ))}
            </div>
          </div>

          {ACADEMIC_STYLE_KEYS.includes(style) && (
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-clay shrink-0" />
                <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                  {t("demo.disciplineLabel")}
                </span>
              </div>
              <select
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                className="w-full py-2.5 px-3 rounded-none border border-line bg-surface text-ink-soft text-sm focus:outline-none focus:border-clay-border transition-colors min-h-[44px]"
              >
                <option value="">{t("demo.disciplineAuto")}</option>
                {DISCIPLINES.map((d) => (
                  <option key={d} value={d}>
                    {t(`discipline.${d}`)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2 sm:space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-clay shrink-0" />
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                {t("demo.instructionLabel")}
              </span>
            </div>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder={t("demo.instructionPlaceholder")}
              maxLength={500}
              className="w-full h-20 p-3 rounded-none border border-line bg-surface text-ink placeholder:text-muted resize-none focus:outline-none focus:border-clay-border text-sm leading-relaxed transition-colors"
            />
          </div>
        </>
      )}

      {/* Кнопка запуска */}
      <button
        onClick={handleSubmit}
        disabled={loading || input.trim().length < minLength || (!isHumanize && !subActive)}
        className="w-full py-3.5 sm:py-4 rounded-b-md rounded-t-none bg-ink text-paper text-base sm:text-lg font-semibold transition-all hover:bg-ink-hover disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98] min-h-[48px]"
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
              <span>{submitLabel}</span>
            </>
          )}
        </span>
      </button>

      {loading && (
        <div className="space-y-2">
          <div className="h-1 w-full overflow-hidden rounded-none bg-ink/10">
            <div
              className="h-full bg-clay transition-all duration-1000 ease-linear"
              style={{ width: `${Math.min(95, (elapsed / 20) * 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-muted">
            <span>{stage}</span>
            <span>{t("demo.elapsed", { n: elapsed })}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 sm:p-4 rounded-none bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
          {error}
        </div>
      )}

      {usage && (
        <p className="text-center text-xs text-muted">{usage}</p>
      )}

      {/* Teaser/gate — только для очеловечивания */}
      {teaser && (
        <div className="space-y-2 sm:space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-clay shrink-0" />
            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-clay-text">
              {t("demo.humanLabel")}
            </span>
          </div>
          {teaserText ? (
            <div className="rounded-none border border-line bg-surface overflow-hidden">
              <div className="p-4 sm:p-5">
                <p className="whitespace-pre-wrap text-ink text-sm sm:text-base leading-relaxed">
                  {teaserText}
                </p>
                <div className="mt-3 space-y-2" aria-hidden>
                  <div className="h-3 w-full bg-ink/10 blur-[3px]" />
                  <div className="h-3 w-11/12 bg-ink/10 blur-[3px]" />
                  <div className="h-3 w-4/5 bg-ink/10 blur-[3px]" />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-none border border-line bg-surface overflow-hidden">
              <div className="p-4 sm:p-5 select-none" aria-hidden>
                <div className="space-y-2 blur-sm opacity-40">
                  <div className="h-3 w-full bg-ink/10" />
                  <div className="h-3 w-11/12 bg-ink/10" />
                  <div className="h-3 w-4/5 bg-ink/10" />
                  <div className="h-3 w-10/12 bg-ink/10" />
                </div>
              </div>
            </div>
          )}
          <div className="flex flex-col items-center gap-3 rounded-none border border-line bg-surface p-4 sm:p-5 text-center">
            <p className="font-serif font-semibold text-ink">
              {t("demo.teaserTitle")}
            </p>
            <p className="text-sm text-ink-soft leading-relaxed max-w-sm">
              {t("demo.teaserHint")}
            </p>
            <button
              onClick={() => window.dispatchEvent(new Event("homotext:open-auth"))}
              className="mt-1 px-6 py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm hover:bg-ink-hover transition-colors min-h-[44px]"
            >
              {t("demo.teaserButton")}
            </button>
          </div>
        </div>
      )}

      {/* Результат detect: шкала + причины */}
      {tool === "detect" && score !== null && (
        <div className="rounded-none border border-line bg-surface p-4 sm:p-5 space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              {t("tools.score")}
            </span>
            <span className="text-2xl font-serif font-semibold text-ink">
              {score}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden bg-ink/10">
            <div
              className="h-full bg-clay transition-all"
              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
            />
          </div>
          {reasons && reasons.length > 0 && (
            <ul className="space-y-1 text-sm text-ink-soft">
              {reasons.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="text-clay">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-muted">
            {t("tools.detectDisclaimer")}
          </p>
        </div>
      )}

      {/* Результат обычных инструментов */}
      {(tool === "detect" ? false : output) && (
        <div className="space-y-2 sm:space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-clay shrink-0" />
            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-clay-text">
              {t("demo.humanLabel")}
            </span>
          </div>

          <div className="rounded-none border border-line bg-surface overflow-hidden">
            <div className="flex items-center gap-1 px-2 py-1.5 border-b border-line">
              {(["preview", "raw"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1.5 rounded-none font-mono text-[11px] sm:text-xs uppercase transition-colors ${
                    view === v
                      ? "bg-clay-soft text-clay-text"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {v === "preview" ? t("demo.preview") : t("demo.raw")}
                </button>
              ))}
              <span className="ml-auto pr-1 text-[10px] text-muted">
                {view === "raw" ? t("demo.hintRaw") : t("demo.hintPreview")}
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <div
                ref={previewRef}
                className={`text-ink text-sm sm:text-base break-words ${
                  view === "preview" ? "" : "hidden"
                }`}
              >
                {highlightTerms.length > 0 ? (
                  <div className="whitespace-pre-wrap leading-relaxed">
                    <HighlightedText text={output} terms={highlightTerms} />
                  </div>
                ) : (
                  <Markdown>{output}</Markdown>
                )}
              </div>
              {view === "raw" && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1 pb-1">
                    {renderToolbar("output")}
                  </div>
                  <textarea
                    ref={outputRef}
                    value={output}
                    onChange={(e) => setOutput(e.target.value)}
                    spellCheck={false}
                    className="w-full h-48 sm:h-56 resize-y bg-transparent font-mono text-xs sm:text-sm text-ink focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Подсветка синонимов (paraphrase) */}
          {tool === "paraphrase" && changes && changes.length > 0 && (
            <div className="space-y-2">
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                {t("tools.changes")}
              </span>
              <div className="flex flex-wrap gap-2">
                {changes.map((c, idx) => (
                  <span
                    key={`${c.from}-${c.to}-${idx}`}
                    className="inline-flex flex-wrap items-center gap-1.5 rounded-none border border-line bg-surface px-2.5 py-1 text-xs text-ink"
                  >
                    <s className="text-muted">{c.from}</s>
                    <span className="text-muted">→</span>
                    <span className="font-semibold text-clay-text">{c.to}</span>
                    {c.alternatives && c.alternatives.length > 0 && (
                      <>
                        <span className="text-muted">
                          · {t("tools.alternatives")}:
                        </span>
                        {c.alternatives.map((alt) => (
                          <button
                            key={alt}
                            onClick={() => applyAlternative(idx, alt)}
                            aria-label={alt}
                            title={alt}
                            className="rounded-none border border-line px-1.5 py-0.5 text-ink-soft hover:border-clay-border hover:text-clay-text transition-colors"
                          >
                            {alt}
                          </button>
                        ))}
                      </>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Исправления грамматики */}
          {tool === "grammar" && issues && issues.length > 0 && (
            <div className="space-y-2">
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                {t("tools.issues")}
              </span>
              <ul className="space-y-1 text-xs text-ink-soft">
                {issues.map((i, idx) => (
                  <li key={idx} className="flex flex-wrap gap-x-2">
                    <s className="text-muted">{i.from}</s>
                    <span className="text-muted">→</span>
                    <span className="font-semibold">{i.to}</span>
                    {i.reason && (
                      <span className="text-muted">— {i.reason}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={handleCopy}
            className="w-full py-3 rounded-none border border-clay-border bg-surface text-clay-text font-semibold text-xs sm:text-sm hover:bg-clay-soft transition-colors active:scale-[0.98] min-h-[44px] flex items-center justify-center gap-2"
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

      {paywallOpen && <LimitPaywall onClose={() => setPaywallOpen(false)} />}
    </div>
  )
}
