import { getTranslations } from "next-intl/server"

export default async function AdminDashboardPage() {
  const t = await getTranslations("Dashboard")
  
  return (
    <div className="flex flex-col gap-4 max-w-5xl mx-auto py-8">
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="text-muted-foreground">
        Welcome to the User Management System. Select a menu item from the sidebar to begin.
      </p>
    </div>
  )
}
