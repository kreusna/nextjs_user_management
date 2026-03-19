import { getTranslations } from "next-intl/server"
import { PrismaClient } from "@prisma/client"
import { format } from "date-fns"
import { toZonedTime } from "date-fns-tz"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const prisma = new PrismaClient()

// Helper to format UTC to Phnom Penh local time
function formatToPhnomPenh(date: Date, formatStr: string = "PPP p") {
  const timeZone = "Asia/Phnom_Penh"
  const zonedDate = toZonedTime(date, timeZone)
  return format(zonedDate, formatStr)
}

export default async function AttendanceLogPage() {
  const t = await getTranslations("Attendance")
  const tCommon = await getTranslations("Common")

  const logs = await prisma.attendance.findMany({
    include: { user: true },
    orderBy: { checkIn: "desc" },
    take: 50, // Display the latest 50 logs for demo
  })

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-8">
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tCommon("email")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead>{t("check_in")}</TableHead>
              <TableHead>{t("check_out")}</TableHead>
              <TableHead>{t("total_hours")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log: any) => (
              <TableRow key={log.id}>
                <TableCell className="font-medium">{log.user.email}</TableCell>
                <TableCell>{formatToPhnomPenh(log.date, "PP")}</TableCell>
                <TableCell>{formatToPhnomPenh(log.checkIn, "h:mm a")}</TableCell>
                <TableCell>
                  {log.checkOut ? formatToPhnomPenh(log.checkOut, "h:mm a") : "-"}
                </TableCell>
                <TableCell>
                  {log.totalHours ? `${log.totalHours.toFixed(2)}h` : "-"}
                </TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No attendance records found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
