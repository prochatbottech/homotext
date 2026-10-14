import type { Metadata } from "next"
import AdminPanel from "@/components/AdminPanel"
import { buildMetadata } from "@/lib/seo"
import { DEFAULT_LOCALE } from "@/lib/i18n"

export async function generateMetadata(): Promise<Metadata> {
  // Админка — служебная страница, в поиск не попадает.
  return buildMetadata(
    DEFAULT_LOCALE,
    "/admin",
    "Админ-панель — HomoText",
    "Админ-панель HomoText",
    { noindex: true, localized: false }
  )
}

export default function AdminPage() {
  return <AdminPanel />
}
