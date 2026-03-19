"use client"

import { useTranslations, useLocale } from "next-intl"
import { signOut } from "next-auth/react"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut, Globe } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function Header() {
  const t = useTranslations("Common")
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  const handleLanguageSwitch = (newLocale: string) => {
    if (newLocale === locale) return
    const pathWithoutLocale = pathname.replace(`/${locale}`, "")
    router.replace(`/${newLocale}${pathWithoutLocale}`)
  }

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-white px-6 lg:h-[60px]">
      <div className="flex-1" />
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="h-8 w-8 inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950 disabled:pointer-events-none disabled:opacity-50">
            <Globe className="h-4 w-4" />
            <span className="sr-only">Toggle language</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleLanguageSwitch("en")}>
              English {locale === "en" && "✓"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleLanguageSwitch("km")} className="font-kantumruy">
              ភាសាខ្មែរ {locale === "km" && "✓"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/login" })}>
          <LogOut className="mr-2 h-4 w-4" />
          {t("logout")}
        </Button>
      </div>
    </header>
  )
}
