// Идентификатор клиента (веб). Хранится в localStorage, используется как user_id.
export function getClientId(): string {
  if (typeof window === "undefined") return ""
  let id = window.localStorage.getItem("homotext_client_id")
  if (!id) {
    id = crypto.randomUUID()
    window.localStorage.setItem("homotext_client_id", id)
  }
  return id
}
