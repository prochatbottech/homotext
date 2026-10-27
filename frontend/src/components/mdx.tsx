import type { ComponentPropsWithoutRef, ReactNode } from "react"
import ArticleCta from "@/components/ArticleCta"

/**
 * Маппинг HTML-тегов MDX на Tailwind-компоненты. Без плагина `prose` — ручные
 * классы дают полный контроль и корректную тёмную тему. Компонент `ArticleCta`
 * подключается здесь, чтобы вызывать `<ArticleCta />` прямо в `.mdx`.
 */

type AProps = ComponentPropsWithoutRef<"a">
type ImgProps = ComponentPropsWithoutRef<"img">
type TableProps = ComponentPropsWithoutRef<"table">
type CellProps = ComponentPropsWithoutRef<"th">

const h2 = "mt-10 mb-4 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100"
const h3 = "mt-8 mb-3 text-xl font-semibold text-zinc-900 dark:text-zinc-100"
const p = "my-4 leading-relaxed text-zinc-600 dark:text-zinc-400"
const list = "my-4 pl-6 space-y-2 text-zinc-600 dark:text-zinc-400"
const link = "underline decoration-accent/40 underline-offset-2 hover:decoration-accent text-zinc-900 dark:text-zinc-100"

export const mdxComponents = {
  h1: ({ children }: { children?: ReactNode }) => (
    <h1 className="mt-2 mb-6 text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
      {children}
    </h1>
  ),
  h2: ({ children }: { children?: ReactNode }) => <h2 className={h2}>{children}</h2>,
  h3: ({ children }: { children?: ReactNode }) => <h3 className={h3}>{children}</h3>,
  p: ({ children }: { children?: ReactNode }) => <p className={p}>{children}</p>,
  a: ({ href, children, ...rest }: AProps) => (
    <a
      href={href}
      className={link}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      {...rest}
    >
      {children}
    </a>
  ),
  ul: ({ children }: { children?: ReactNode }) => <ul className={list}>{children}</ul>,
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="my-4 pl-6 space-y-2 list-decimal text-zinc-600 dark:text-zinc-400">
      {children}
    </ol>
  ),
  li: ({ children }: { children?: ReactNode }) => <li>{children}</li>,
  blockquote: ({ children }: { children?: ReactNode }) => (
    <blockquote className="my-6 border-l-4 border-accent-border pl-4 italic text-zinc-500 dark:text-zinc-400">
      {children}
    </blockquote>
  ),
  code: ({ children }: { children?: ReactNode }) => (
    <code className="rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 font-mono text-[0.9em] text-zinc-800 dark:text-zinc-200">
      {children}
    </code>
  ),
  pre: ({ children }: { children?: ReactNode }) => (
    <pre className="my-6 overflow-x-auto rounded-xl bg-zinc-900 dark:bg-black p-4 text-sm leading-relaxed text-zinc-100">
      {children}
    </pre>
  ),
  img: ({ alt, ...rest }: ImgProps) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} className="my-6 rounded-xl" {...rest} />
  ),
  hr: () => <hr className="my-8 border-zinc-200 dark:border-zinc-800" />,
  table: ({ children }: TableProps) => (
    <div className="my-6 overflow-x-auto">
      <table className="w-full text-left text-sm text-zinc-600 dark:text-zinc-400">{children}</table>
    </div>
  ),
  th: ({ children }: CellProps) => (
    <th className="border-b border-zinc-200 dark:border-zinc-800 px-3 py-2 font-semibold text-zinc-900 dark:text-zinc-100">
      {children}
    </th>
  ),
  td: ({ children }: { children?: ReactNode }) => (
    <td className="border-b border-zinc-200 dark:border-zinc-800 px-3 py-2">{children}</td>
  ),
  ArticleCta,
}
