import type { Metadata } from "next"
import Link from "next/link"
import { getPosts } from "@/lib/blog"
import { buildMetadata } from "@/lib/seo"
import {
  DEFAULT_LOCALE,
  INTL_TAG,
  isLocale,
  localePath,
  t,
  type Locale,
} from "@/lib/i18n"

/**
 * Индекс блога. Серверный компонент: посты читаются из файловой системы на
 * этапе сборки, сетка карточек попадает в статический HTML.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return buildMetadata(
    locale,
    "/blog",
    t(locale, "meta.blog.title"),
    t(locale, "meta.blog.description")
  )
}

function formatDate(locale: Locale, iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat(INTL_TAG[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d)
}

export default async function BlogIndex({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const posts = getPosts(locale)

  return (
    <>
      <header className="flex flex-col items-center px-4 sm:px-6 pt-12 sm:pt-16 pb-10 sm:pb-12 text-center">
        <h1 className="text-3xl sm:text-5xl font-serif font-semibold tracking-tight text-ink">
          {t(locale, "blog.title")}
        </h1>
        <p className="mt-4 max-w-2xl text-sm sm:text-base text-ink-soft leading-relaxed">
          {t(locale, "blog.subtitle")}
        </p>
      </header>

      <section className="flex flex-col items-center px-4 sm:px-6 pb-16 sm:pb-20">
        {posts.length === 0 ? (
          <p className="text-sm text-muted">
            {t(locale, "blog.empty")}
          </p>
        ) : (
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 w-full max-w-5xl">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={localePath(locale, `/blog/${post.slug}`)}
                className="rounded-none border border-line bg-surface p-5 sm:p-6 hover:border-clay-border transition-colors flex flex-col"
              >
                <time className="text-xs text-muted">
                  {formatDate(locale, post.date)}
                </time>
                <h2 className="mt-2 text-base sm:text-lg font-semibold leading-snug text-ink">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {post.description}
                </p>
                <span className="mt-4 text-sm font-semibold text-clay-text">
                  {t(locale, "blog.readMore")} →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <footer className="mt-auto py-6 px-4 text-center text-[11px] text-muted">
        <Link
          href={localePath(locale, "/")}
          className="hover:text-ink transition-colors"
        >
          {t(locale, "support.back")}
        </Link>
      </footer>
    </>
  )
}
