"use client"

import { useTranslations, useLocale } from "next-intl"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Users, Calendar, LayoutDashboard } from "lucide-react"
import { cn } from "@/lib/utils"

export function Sidebar() {
  const t = useTranslations("Dashboard")
  const pathname = usePathname()
  const locale = useLocale()

  const links = [
    { href: `/admin`, label: t("title"), icon: LayoutDashboard, exact: true },
    { href: `/admin/users`, label: t("users"), icon: Users },
    { href: `/admin/attendance`, label: t("attendance"), icon: Calendar },
  ]

  const isActive = (href: string, exact?: boolean) => {
    // pathname includes the locale: '/en/admin' or '/km/admin'
    const cleanPath = pathname.replace(`/${locale}`, "") || "/"
    const cleanHref = href.replace(`/${locale}`, "")
    if (exact) {
      return cleanPath === cleanHref
    }
    return cleanPath.startsWith(cleanHref)
  }

  return (
    <aside className="hidden w-64 flex-col border-r bg-white md:flex">
      <div className="flex h-14 items-center border-b px-6">
        <span className="font-semibold">{t("title")}</span>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const Icon = link.icon
          const active = isActive(link.href, link.exact)
          return (
            <Link
              key={link.href}
              href={`/${locale}${link.href}`}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active 
                  ? "bg-gray-100 text-gray-900" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
