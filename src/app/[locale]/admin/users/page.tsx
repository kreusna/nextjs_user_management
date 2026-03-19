import { getTranslations } from "next-intl/server"
import { PrismaClient } from "@prisma/client"
import { UserTable } from "./user-table"

const prisma = new PrismaClient()

export default async function UsersDirectoryPage() {
  const t = await getTranslations("Users")
  
  const users = await prisma.user.findMany({
    include: { department: true },
    orderBy: { createdAt: "desc" },
  })

  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
  })

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-8">
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>

      <UserTable users={users} departments={departments} />
    </div>
  )
}
