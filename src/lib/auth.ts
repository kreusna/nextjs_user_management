/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { SignJWT, jwtVerify } from "jose";

const prisma = new PrismaClient();

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing credentials");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { department: true },
        });

        if (!user) {
          throw new Error("Invalid credentials");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isPasswordValid) {
          throw new Error("Invalid credentials");
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          departmentId: user.departmentId,
        } as any;
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days matching your token expiry
  },
  jwt: {
    // This custom function runs when NextAuth generates a new token string
    async encode({ secret, token }) {
      try {
        // 'token' here contains whatever object your callbacks.jwt returned
        const cryptoKey = new TextEncoder().encode(secret as string);

        const now = Math.floor(Date.now() / 1000);
        const thirtyDays = 30 * 24 * 60 * 60;
        const iatValue: number = token?.iat ? Number(token.iat) : now;
        const expValue: number = token?.exp
          ? Number(token.exp)
          : now + thirtyDays;

        const tokenPayload = {
          ...token,
          iat: iatValue,
          exp: expValue,
        };

        const customToken = await new SignJWT({ ...tokenPayload })
          .setProtectedHeader({ alg: "HS256" })
          .setIssuedAt()
          .setExpirationTime("30d") // Set your custom expiry window
          .sign(cryptoKey);

        return customToken;
      } catch (error) {
        throw new Error("Failed to encode custom JWT");
      }
    },

    // This custom function runs every time NextAuth reads a cookie to verify a session
    async decode({ secret, token }) {
      if (!token) return null;

      try {
        const cryptoKey = new TextEncoder().encode(secret as string);
        const { payload } = await jwtVerify(token, cryptoKey, {
          algorithms: ["HS256"],
        });

        return payload as any; // Returns the verified payload to NextAuth
      } catch (error) {
        // If expired or signature invalid, return null to invalidate session
        return null;
      }
    },
  },

  callbacks: {
    async jwt({ token, user }: { token: any; user: any }) {
      console.log(token);
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.departmentId = user.departmentId;
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token && session.user) {
        session.user.role = token.role;
        session.user.departmentId = token.departmentId;
        session.user.id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
