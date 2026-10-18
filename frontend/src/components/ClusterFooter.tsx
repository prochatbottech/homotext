/**
 * Футер кластерной страницы: возврат на главную и перелинковка с соседними
 * кластерами. Ссылки приходят пропами — каждая страница сама решает, на кого
 * сослаться, а вёрстка и стили общие (третий кластер = третья копия разметки,
 * поэтому вынесено).
 */
export default function ClusterFooter({
  links,
}: {
  links: { href: string; label: string }[]
}) {
  return (
    <footer className="mt-auto py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
      <div className="flex items-center justify-center gap-4 flex-wrap">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            {link.label}
          </a>
        ))}
      </div>
    </footer>
  )
}
