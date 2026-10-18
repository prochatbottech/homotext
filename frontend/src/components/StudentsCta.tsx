"use client"

import { useI18n } from "@/components/LocaleProvider"
import { getToken } from "@/lib/auth"

/**
 * CTA кластерной страницы. Гостю открываем модалку входа (это один клик до
 * результата), а уже вошедшему прокручиваем к демо-блоку: модалка ему ничего
 * не даст, а задача — сразу под рукой.
 */
export default function StudentsCta() {
  const { t } = useI18n()

  return (
    <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28 text-center">
      <div className="w-full max-w-2xl rounded-3xl border border-accent-border bg-accent-soft/40 px-5 sm:px-10 py-10 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          {t("students.cta.title")}
        </h2>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {t("students.cta.text")}
        </p>
        <button
          onClick={() => {
            if (getToken()) {
              document
                .getElementById("students-demo")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
              return
            }
            window.dispatchEvent(new Event("homotext:open-auth"))
          }}
          className="mt-6 px-6 py-3 rounded-xl bg-accent text-white font-bold text-sm sm:text-base hover:bg-accent-hover transition-colors min-h-[48px]"
        >
          {t("students.cta.button")}
        </button>
      </div>
    </section>
  )
}
