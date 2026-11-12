"use client"

import { getToken } from "@/lib/auth"

/**
 * CTA кластерного лендинга. Гостю открываем модалку входа (это один клик до
 * результата), а уже вошедшему прокручиваем к демо-блоку: модалка ему ничего
 * не даст, а задача — сразу под рукой.
 *
 * Тексты приходят пропами: у каждого кластера своя формулировка, а вёрстка и
 * поведение общие.
 */
export default function ClusterCta({
  title,
  text,
  button,
  demoId,
}: {
  title: string
  text: string
  button: string
  demoId: string
}) {
  return (
    <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28 text-center">
      <div className="w-full max-w-2xl rounded-none border border-clay-border bg-clay-soft/40 px-5 sm:px-10 py-10 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-serif font-semibold text-ink">
          {title}
        </h2>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base text-ink-soft leading-relaxed">
          {text}
        </p>
        <button
          onClick={() => {
            if (getToken()) {
              document
                .getElementById(demoId)
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
              return
            }
            window.dispatchEvent(new Event("homotext:open-auth"))
          }}
          className="mt-6 px-6 py-3 rounded-b-md rounded-t-none bg-ink text-paper font-semibold text-sm sm:text-base hover:bg-ink-hover transition-colors min-h-[48px]"
        >
          {button}
        </button>
      </div>
    </section>
  )
}
