"use client"

import HumanizeDemo from "@/components/HumanizeDemo"

/**
 * Демо-блок для статей блога. Это тот же teaser/gate, что на главной: читатель
 * может прямо внутри статьи вставить текст и увидеть результат. Вызывается из
 * MDX как `<ArticleCta />`.
 */
export default function ArticleCta() {
  return (
    <div className="my-10">
      <HumanizeDemo />
    </div>
  )
}
