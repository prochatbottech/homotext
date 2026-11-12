"use client"

import { useT } from "@/components/LocaleProvider"

const EXAMPLE_KEYS = [1, 2, 3] as const

export default function Examples() {
  const t = useT()

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="text-center mb-8 sm:mb-10">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink">
          {t("examples.title")}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-muted">
          {t("examples.subtitle")}
        </p>
      </div>

      <div className="space-y-4 sm:space-y-5">
        {EXAMPLE_KEYS.map((n) => (
          <figure
            key={n}
            className="rounded-none border border-line bg-surface overflow-hidden"
          >
            <figcaption className="px-4 sm:px-5 py-2.5 border-b border-line font-mono text-[11px] sm:text-xs uppercase tracking-wider text-muted">
              {t(`examples.${n}.label`)}
            </figcaption>
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-line">
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-ink/20 shrink-0" />
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                    {t("examples.aiLabel")}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-ink-soft">
                  {t(`examples.${n}.before`)}
                </p>
              </div>
              <div className="p-4 sm:p-5 bg-clay-soft">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-clay shrink-0" />
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-clay-text">
                    {t("examples.humanLabel")}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-ink">
                  {t(`examples.${n}.after`)}
                </p>
              </div>
            </div>
          </figure>
        ))}
      </div>

      <p className="mt-5 text-center text-[11px] sm:text-xs text-muted leading-relaxed">
        {t("examples.note")}
      </p>
    </div>
  )
}
