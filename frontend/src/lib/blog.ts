import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { LOCALES, type Locale } from "@/lib/i18n"

/**
 * Чтение постов блога из файловой системы. Единственный источник контента:
 * добавил `.mdx` в `content/blog/<locale>/` — пост появился в индексе и в
 * sitemap без правки кода (SSG читает всё на этапе сборки).
 */
const POSTS_DIR = path.join(process.cwd(), "content", "blog")

export type PostMeta = {
  slug: string
  title: string
  description: string
  /** ISO-дата `YYYY-MM-DD` — для сортировки и datePublished. */
  date: string
  category: string
  author: string
  image?: string
}

export type Post = { meta: PostMeta; source: string }

function readPost(filePath: string): Post {
  const raw = fs.readFileSync(filePath, "utf-8")
  const { data, content } = matter(raw)
  return {
    meta: {
      slug: String(data.slug ?? path.basename(filePath, ".mdx")),
      title: String(data.title ?? ""),
      description: String(data.description ?? ""),
      date: String(data.date ?? ""),
      category: String(data.category ?? "post"),
      author: String(data.author ?? "HomoText"),
      image: data.image ? String(data.image) : undefined,
    },
    source: content,
  }
}

export function getPosts(locale: Locale): PostMeta[] {
  const dir = path.join(POSTS_DIR, locale)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => readPost(path.join(dir, f)).meta)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function getPost(locale: Locale, slug: string): Post | null {
  const file = path.join(POSTS_DIR, locale, `${slug}.mdx`)
  if (!fs.existsSync(file)) return null
  return readPost(file)
}

/** Все пары `(lang, slug)` — для generateStaticParams динамического роута. */
export function getAllPostParams(): { lang: Locale; slug: string }[] {
  return LOCALES.flatMap((lang) =>
    getPosts(lang).map((p) => ({ lang, slug: p.slug }))
  )
}
