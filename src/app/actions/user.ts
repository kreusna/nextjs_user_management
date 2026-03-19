"use server"

import { PrismaClient } from "@prisma/client"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import bcrypt from "bcrypt"

const prisma = new PrismaClient()

const userSchema = z.object({
  email: z.string().email(),
  password: z.string().min(5).optional(),
  role: z.enum(["USER", "ADMIN"]),
  departmentId: z.string().optional().nullable(),
})

export async function createUser(data: z.infer<typeof userSchema>) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== "ADMIN") {
      return { error: "Unauthorized" }
    }

    const { email, password, role, departmentId } = userSchema.parse(data)
    
    if (!password) {
      return { error: "Password is required for new users" }
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        departmentId: departmentId || null,
      },
    })

    revalidatePath("/admin/users")
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "Failed to create user" }
  }
}

export async function updateUser(id: string, data: Partial<z.infer<typeof userSchema>>) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== "ADMIN") {
      return { error: "Unauthorized" }
    }

    const { email, role, departmentId, password } = userSchema.partial().parse(data)

    const updateData: any = {
      email,
      role,
      departmentId: departmentId || null,
    }

    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }

    await prisma.user.update({
      where: { id },
      data: updateData,
    })

    revalidatePath("/admin/users")
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "Failed to update user" }
  }
}

export async function deleteUser(id: string) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any).role !== "ADMIN") {
      return { error: "Unauthorized" }
    }

    await prisma.user.delete({
      where: { id },
    })

    revalidatePath("/admin/users")
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "Failed to delete user" }
  }
}

export async function getDepartments() {
  return await prisma.department.findMany({
    orderBy: { name: "asc" },
  })
}
