"use client"

import { useT } from "@/components/LocaleProvider"

const EXAMPLE_KEYS = [1, 2, 3] as const

export default function Examples() {
  const t = useT()

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="text-center mb-8 sm:mb-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          {t("examples.title")}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-zinc-500 dark:text-zinc-400">
          {t("examples.subtitle")}
        </p>
      </div>

      <div className="space-y-4 sm:space-y-5">
        {EXAMPLE_KEYS.map((n) => (
          <figure
            key={n}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
          >
            <figcaption className="px-4 sm:px-5 py-2.5 border-b border-zinc-100 dark:border-zinc-800 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              {t(`examples.${n}.label`)}
            </figcaption>
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-100 dark:divide-zinc-800">
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-zinc-300 shrink-0" />
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    {t("examples.aiLabel")}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {t(`examples.${n}.before`)}
                </p>
              </div>
              <div className="p-4 sm:p-5 bg-accent-soft">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-accent-text">
                    {t("examples.humanLabel")}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-900 dark:text-zinc-100">
                  {t(`examples.${n}.after`)}
                </p>
              </div>
            </div>
          </figure>
        ))}
      </div>

      <p className="mt-5 text-center text-[11px] sm:text-xs text-zinc-400 dark:text-zinc-500 leading-relaxed">
        {t("examples.note")}
      </p>
    </div>
  )
}
