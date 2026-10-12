import Landing from "@/components/Landing"

/**
 * Русская ветка. Живёт на корне, потому что эти адреса уже проиндексированы —
 * см. план: локали en/es/pt вынесены в `app/[lang]/`, русская остаётся здесь.
 */
export default function Home() {
  return <Landing />
}
