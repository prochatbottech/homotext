"use client"

import { useI18n } from "@/components/LocaleProvider"
import { TelegramIcon, VkIcon } from "@/components/icons"

/**
 * Соц-кнопки RU-сегмента: Telegram-канал и сообщество ВКонтакте.
 * Для других локалей не показывается (это русскоязычные сообщества).
 */
export default function SocialLinks() {
  const { locale } = useI18n()
  if (locale !== "ru") return null

  return (
    <div className="mt-4 flex items-center justify-center gap-5 flex-wrap text-[11px] sm:text-xs text-muted">
      <a
        href="https://t.me/+O2Xo4CkibZFjYTYy"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 hover:text-ink transition-colors"
      >
        <TelegramIcon className="h-4 w-4" />
        Telegram-канал
      </a>
      <a
        href="https://vk.ru/homotext"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 hover:text-ink transition-colors"
      >
        <VkIcon className="h-4 w-4" />
        ВКонтакте
      </a>
    </div>
  )
}
