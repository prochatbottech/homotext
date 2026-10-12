import type { Metadata } from "next"
import PartnerDashboard from "@/components/PartnerDashboard"

export const metadata: Metadata = {
  title: "Партнёрская программа — HomoText",
  description:
    "Приводи друзей и зарабатывай на реферальной программе HomoText: 20% с покупок рефералов и 10% со второго уровня.",
}

export default function PartnerPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <PartnerDashboard />
      </main>
      <footer className="py-6 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        <a href="/" className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
          На главную
        </a>
      </footer>
    </div>
  )
}
