import type { Metadata } from "next"
import { REQUISITES } from "@/lib/requisites"
import { buildMetadata } from "@/lib/seo"
import { DEFAULT_LOCALE, isLocale, t, type Locale } from "@/lib/i18n"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return buildMetadata(
    locale,
    "/oferta",
    t(locale, "meta.oferta.title"),
    t(locale, "meta.oferta.description"),
    { localized: false }
  )
}

export default function OfertaPage() {
  return (
    <div className="flex flex-col min-h-screen">

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          Публичная оферта
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
          на оказание услуг сервиса {REQUISITES.service}
        </p>

        <div className="prose prose-sm prose-zinc max-w-none space-y-6 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              1. Общие положения
            </h2>
            <p>
              1.1. Настоящий документ является официальным предложением
              (публичной офертой) исполнителя — {REQUISITES.owner} (ИНН{" "}
              {REQUISITES.inn}), далее «Исполнитель», заключить договор на
              оказание услуг сервиса {REQUISITES.service} на изложенных ниже
              условиях.
            </p>
            <p>
              1.2. Оферта адресована любому дееспособному физическому лицу,
              далее «Заказчик», и публикуется на сайте {REQUISITES.site}.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              2. Предмет договора
            </h2>
            <p>
              2.1. Исполнитель предоставляет Заказчику доступ к сервису
              очеловечивания (гуманизации) текстов с помощью алгоритмов
              искусственного интеллекта.
            </p>
            <p>
              2.2. Услуга предоставляется в объёме выбранного Заказчиком тарифа
              (бесплатные попытки и платный доступ с балансом токенов).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              3. Стоимость и порядок оплаты
            </h2>
            <p>
              3.1. Платный доступ предоставляется по подписке: 490 ₽/мес,
              включает 100 000 токенов. Неиспользованные токены накапливаются
              и не сгорают. При исчерпании токенов Заказчик вправе приобрести
              дополнительные пакеты токенов. Подписка списывается ежемесячно
              до момента отмены Заказчиком. Оплата осуществляется через сервис
              приёма платежей ЮKassa.
            </p>
            <p>
              3.2. Заказчик вправе отменить подписку в любой момент. Отмена
              вступает в силу с текущего расчётного периода. Оставшиеся токены
              сохраняются на балансе.
            </p>
            <p>
              3.2. Оплата считается произведённой с момента поступления
              денежных средств на счёт Исполнителя.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              4. Акцепт оферты
            </h2>
            <p>
              4.1. Совершение Заказчиком оплаты является полным и безоговорочным
              акцептом настоящей оферты (п. 3 ст. 438 ГК РФ).
            </p>
            <p>
              4.2. С момента акцепта договор считается заключённым, а услуга —
              подлежащей оказанию.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              5. Права и обязанности сторон
            </h2>
            <p>
              5.1. Исполнитель обязуется предоставить доступ к сервису в
              соответствии с выбранным тарифом и поддерживать его
              работоспособность.
            </p>
            <p>
              5.2. Заказчик обязуется не использовать сервис для
              противоправных целей, не нарушать работу сервиса и не пытаться
              получить несанкционированный доступ.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              6. Ответственность и отказ от гарантий
            </h2>
            <p>
              6.1. Сервис предоставляется «как есть». Исполнитель не гарантирует
              определённый результат гуманизации текста и не несёт
              ответственности за содержание текстов, обработанных Заказчиком.
            </p>
            <p>
              6.2. Совокупная ответственность Исполнителя ограничена суммой,
              фактически уплаченной Заказчиком за услугу.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              7. Возврат средств
            </h2>
            <p>
              7.1. Возврат подписки возможен в течение 14 дней с момента оплаты
              при условии, что платный доступ фактически не использовался.
              Возврат дополнительных пакетов токенов — в течение 14 дней при
              неиспользованных токенах.
            </p>
            <p>
              7.2. Для возврата Заказчик направляет обращение на{" "}
              <a href={`mailto:${REQUISITES.email}`} className="text-accent hover:underline">
                {REQUISITES.email}
              </a>
              , указав реквизиты платежа.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              8. Реквизиты Исполнителя
            </h2>
            <p>
              {REQUISITES.owner}, {REQUISITES.status}, ИНН {REQUISITES.inn}.
            </p>
            <p>
              Email:{" "}
              <a href={`mailto:${REQUISITES.email}`} className="text-accent hover:underline">
                {REQUISITES.email}
              </a>
              . Сайт: {REQUISITES.site}.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <a href="/requisites" className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
          Реквизиты
        </a>
      </footer>
    </div>
  )
}
