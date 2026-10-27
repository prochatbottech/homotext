import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import { mdxComponents } from "@/components/mdx"
import { getAllPostParams, getPost } from "@/lib/blog"
import { blogJsonLd, buildMetadata } from "@/lib/seo"
import {
  DEFAULT_LOCALE,
  INTL_TAG,
  isLocale,
  localePath,
  t,
  type Locale,
} from "@/lib/i18n"

/**
 * Статья блога. `generateStaticParams` перечисляет все посты по 4 локалям —
 * Next пререндерит каждую страницу на этапе сборки. Тело компилируется из MDX
 * через `next-mdx-remote/rsc` (RSC исполняется при `next build`), без
 * клиентского фетчинга.
 */
export function generateStaticParams() {
  return getAllPostParams()
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}): Promise<Metadata> {
  const { lang, slug } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const post = getPost(locale, slug)
  if (!post) return {}

  // Базовые теги (canonical/hreflang/OG/Twitter) — от buildMetadata,
  // затем статья: type=article, дата публикации и автор.
  const base = buildMetadata(
    locale,
    `/blog/${post.meta.slug}`,
    post.meta.title,
    post.meta.description
  )
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.meta.date,
      authors: [post.meta.author],
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  const { lang, slug } = await params
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  const post = getPost(locale, slug)
  if (!post) notFound()

  const content = await MDXRemote({
    source: post.source,
    components: mdxComponents,
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
  })

  const dateLabel = (() => {
    const d = new Date(post.meta.date)
    if (Number.isNaN(d.getTime())) return post.meta.date
    return new Intl.DateTimeFormat(INTL_TAG[locale], {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d)
  })()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd(locale, post.meta)) }}
      />

      <article className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
        <header className="mb-8 sm:mb-10">
          <time className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500">
            {dateLabel}
          </time>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-100">
            {post.meta.title}
          </h1>
        </header>

        <div>{content}</div>
      </article>

      <footer className="mt-auto py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <Link
          href={localePath(locale, "/blog")}
          className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        >
          {t(locale, "blog.backToBlog")}
        </Link>
      </footer>
    </>
  )
}
