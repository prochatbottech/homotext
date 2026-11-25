"use client"

import Examples from "@/components/Examples"
import Faq from "@/components/Faq"
import HumanizeDemo from "@/components/HumanizeDemo"
import Pricing from "@/components/Pricing"
import SocialLinks from "@/components/SocialLinks"
import { Branded, useI18n } from "@/components/LocaleProvider"
import { proPack } from "@/lib/pricing"
import { getCompetitor, footerAlternativeSlugs } from "@/lib/alternatives"

/**
 * Лендинг вынесен в компонент, чтобы его рендерили обе ветки маршрутов:
 * `app/page.tsx` (русская, на корне) и `app/[lang]/page.tsx` (en/es/pt).
 */
export default function Landing() {
  const { locale, t, href, money } = useI18n()
  const pro = proPack(locale)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-none bg-clay-soft text-clay-text text-[11px] sm:text-xs font-mono font-semibold tracking-wide uppercase mb-6 sm:mb-8">
          {t("landing.badge")}
        </div>

        <h1 className="max-w-4xl text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-semibold tracking-tight text-ink leading-[1.08] sm:leading-[1.05]">
          {t("landing.h1")}
        </h1>

        <p className="mt-3 sm:mt-4 max-w-xl text-base sm:text-xl font-semibold text-ink-soft leading-snug">
          {t("landing.title1")} {t("landing.title2")}{" "}
          <Branded text={t("landing.title3")} />
        </p>

        <p className="mt-3 sm:mt-4 max-w-lg sm:max-w-xl text-sm sm:text-lg text-ink-soft leading-relaxed">
          {t("landing.subtitle")}
        </p>
      </header>

      {/* Examples */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-20 sm:pb-28">
        <Examples />
      </section>

      {/* Demo */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-24 sm:pb-32">
        <HumanizeDemo />
      </section>

      {/* Pricing */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-24 sm:pb-32">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink text-center mb-8 sm:mb-10">
          {t("landing.pricingLine1")}
          <br />
          <span className="text-clay">
            {t("landing.pricingPrice", { price: money(pro.price) })}
          </span>
          {t("landing.pricingTail")}
        </h2>
        <p className="mt-3 max-w-lg text-xs sm:text-sm text-muted text-center leading-relaxed">
          {t("landing.tokenNote")}
        </p>
        <div className="mt-8 sm:mt-10 w-full">
          <Pricing />
        </div>
      </section>

      {/* FAQ */}
      <section className="flex flex-col items-center px-4 sm:px-6 pb-24 sm:pb-32">
        <Faq />
      </section>

      {/* Footer */}
      <footer className="mt-auto py-6 sm:py-8 px-4 text-center text-[11px] sm:text-xs text-muted leading-relaxed">
        <span className="block sm:inline">HomoText</span>
        <span className="hidden sm:inline"> &middot; </span>
        <span className="block sm:inline">{t("footer.engine")}</span>
        <div className="mt-3 flex items-center justify-center gap-4 flex-wrap">
          <a
            href={href("/students")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.students")}
          </a>
          <a
            href={href("/seo-copywriting")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.seo")}
          </a>
          <a
            href={href("/chatgpt-bypass")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.bypass")}
          </a>
          <a
            href={href("/ai-detector")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.detector")}
          </a>
          <a
            href={href("/partner")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.partners")}
            {locale !== "ru" && (
              <span className="ml-1 font-mono text-[10px] uppercase tracking-wide text-clay-text">
                {t("partner.soon")}
              </span>
            )}
          </a>
          <a
            href={href("/requisites")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.requisites")}
          </a>
          <a
            href={href("/oferta")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.oferta")}
          </a>
          <a
            href={href("/privacy")}
            className="hover:text-ink transition-colors"
          >
            {t("footer.privacy")}
          </a>
          <a
            href={href("/support")}
            className="hover:text-ink transition-colors"
          >
            {t("support.title")}
          </a>
          <a
            href={href("/blog")}
            className="hover:text-ink transition-colors"
          >
            {t("blog.title")}
          </a>
        </div>

        <div className="mt-3 flex items-center justify-center gap-x-4 gap-y-2 flex-wrap">
          <a
            href={href("/alternatives")}
            className="font-semibold hover:text-ink transition-colors"
          >
            {t("footer.alternatives")}
          </a>
          {footerAlternativeSlugs(locale).map((slug) => {
            const c = getCompetitor(slug)
            return c ? (
              <a
                key={slug}
                href={href(`/alternatives/${slug}`)}
                className="hover:text-ink transition-colors"
              >
                {c.name}
              </a>
            ) : null
          })}
        </div>

        <SocialLinks />
      </footer>
    </div>
  )
}
