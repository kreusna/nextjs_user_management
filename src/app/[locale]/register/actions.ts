/* eslint-disable @typescript-eslint/no-unused-vars */
// app/register/actions.ts
"use server";

import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";

const prisma = new PrismaClient();

export async function handleRegister(formData: FormData) {
  const departmentId = formData.get("departmentID") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // 1. Validate inputs server-side
  if (!departmentId || !email || !password) {
    return { error: "All fields are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }

  try {
    // 1. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: "Email is already registered" };
    }

    // 2. Hash the password
    const hashedPassword = await hash(password, 12);

    // 3. Create the user in your database
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: "USER", // Or your default role
        // Optional: link a department if passed
        departmentId: departmentId ? departmentId : null,
      },
    });

    console.log("Registering user:", { email });
  } catch (err) {
    console.log(err);
    return { error: "Something went wrong. Please try again." };
  }

  // 3. Redirect the user upon success
  redirect("/dashboard");
}
