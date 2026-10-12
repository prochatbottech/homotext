import type { Metadata } from "next"
import AdminPanel from "@/components/AdminPanel"

export const metadata: Metadata = {
  title: "Админ-панель — HomoText",
  description: "Админ-панель HomoText",
}

export default function AdminPage() {
  return <AdminPanel />
}
