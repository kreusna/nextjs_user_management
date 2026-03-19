"use server"

import { PrismaClient } from "@prisma/client"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const prisma = new PrismaClient()

// Zod validation for user ID
const userIdSchema = z.object({
  userId: z.string().uuid("Invalid user ID")
});

export async function handleCheckIn(userId: string) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !(session.user as any)?.role || (session.user as any).role !== "ADMIN") {
      return { error: "Unauthorized" }
    }

    const parsed = userIdSchema.safeParse({ userId });
    if (!parsed.success) {
      return { error: "Invalid parameters formatting" }
    }

    // Check if there is an active session
    const activeSession = await prisma.attendance.findFirst({
      where: {
        userId,
        checkOut: null,
      }
    })

    if (activeSession) {
      return { error: "User already has an active check-in session" }
    }

    const now = new Date()
    await prisma.attendance.create({
      data: {
        userId,
        checkIn: now,
        date: now,
      }
    })

    revalidatePath("/admin/attendance")
    return { success: true }
  } catch (error) {
    return { error: "Failed to check in" }
  }
}

export async function handleCheckOut(userId: string) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !(session.user as any)?.role || (session.user as any).role !== "ADMIN") {
      return { error: "Unauthorized" }
    }

    const parsed = userIdSchema.safeParse({ userId });
    if (!parsed.success) {
      return { error: "Invalid parameters formatting" }
    }

    const activeSession = await prisma.attendance.findFirst({
      where: {
        userId,
        checkOut: null,
      }
    })

    if (!activeSession) {
      return { error: "No active check-in session found" }
    }

    const now = new Date()
    const checkInTime = activeSession.checkIn.getTime()
    const checkOutTime = now.getTime()
    const totalHours = (checkOutTime - checkInTime) / (1000 * 60 * 60)

    await prisma.attendance.update({
      where: { id: activeSession.id },
      data: {
        checkOut: now,
        totalHours,
      }
    })

    revalidatePath("/admin/attendance")
    return { success: true }
  } catch (error) {
    return { error: "Failed to check out" }
  }
}
