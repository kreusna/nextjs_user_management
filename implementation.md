# Implementation Plan: Multi-tenant User Management System

## Core Technologies
- **Framework:** Next.js 14+ (App Router)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** NextAuth.js (Credentials Provider)
- **Validation:** Zod
- **Styling:** Tailwind CSS with Shadcn UI / Radix UI primitives
- **Localization:** English (en) and Khmer (km)

---

## Phase 1: Environment Setup

1. **Environment Variables (`.env`)**
   Configure the database connection with the specified credentials:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/user_management_db"
   NEXTAUTH_SECRET="your-super-secret-key-change-in-production"
   NEXTAUTH_URL="http://localhost:3000"
   ```

2. **Docker Compose (Optional for Local DB)**
   Create `docker-compose.yml` to spin up the local PostgreSQL database:
   ```yaml
   version: '3.8'
   services:
     postgres:
       image: postgres:15
       environment:
         POSTGRES_USER: user
         POSTGRES_PASSWORD: password
         POSTGRES_DB: user_management_db
       ports:
         - "5432:5432"
       volumes:
         - pgdata:/var/lib/postgresql/data
   volumes:
     pgdata:
   ```

---

## Phase 2: Prisma Schema & Multi-tenancy

1. **Initialize Prisma**
   Run `npx prisma init` to configure the prisma directory and schema.

2. **Define Models (`prisma/schema.prisma`)**
   Ensure direct connection with the provided credentials.
   ```prisma
   generator client {
     provider = "prisma-client-js"
   }

   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }

   enum Role {
     SUPER_ADMIN
     ORG_ADMIN
     USER
   }

   model Organization {
     id        String   @id @default(cuid())
     name      String
     slug      String   @unique
     users     User[]
     createdAt DateTime @default(now())
     updatedAt DateTime @updatedAt
   }

   model User {
     id             String       @id @default(cuid())
     email          String       @unique
     passwordHash   String
     role           Role         @default(USER)
     
     organization   Organization @relation(fields: [organizationId], references: [id])
     organizationId String
     
     createdAt      DateTime     @default(now())
     updatedAt      DateTime     @updatedAt

     @@index([email])
     @@index([organizationId])
   }
   ```

---

## Phase 3: Automated Migration & Seeding Logic

1. **Create Seed Script (`prisma/seed.ts`)**
   Use `bcrypt` or `argon2` to safely hash passwords. 
   The seed script must perform the following actions sequentially:
   - Create a **Global Organization**.
   - Create a primary admin account attached to the Global Organization with:
     - **Email:** `admin`
     - **Password:** `admin12345` (hashed prior to insertion)
     - **Role:** `SUPER_ADMIN`
   - Create **2 Mock Organizations**.
   - Generate **10 Mock Users** with realistic names/emails and roles (`ORG_ADMIN` or `USER`), distributed across the 2 mock organizations.

2. **Configure Seed Execution**
   Update `package.json` to include the seeder:
   ```json
   "prisma": {
     "seed": "npx ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
   }
   ```

3. **Automated Migration**
   Run the migration to initialize the schema and populate the mock data automatically:
   ```bash
   npx prisma migrate dev --name init
   ```

---

## Phase 4: Auth Implementation

1. **NextAuth Configuration (`app/api/auth/[...nextauth]/route.ts`)**
   - Setup NextAuth with the `CredentialsProvider`.
   - In the `authorize` callback:
     - Search the database for the user by email using Prisma.
     - Validate the submitted password against the user's stored `passwordHash` using bcrypt/argon2.
   - Utilize `jwt` and `session` callbacks to inject the user's `id`, `role`, and `organizationId` into the active session for Role-Based Access Control (RBAC).

2. **Input Validation (`lib/validations/auth.ts`)**
   - Use `zod` to enforce strict schema validation for login inputs (e.g., valid email format, min password length) before processing authentication.

---

## Phase 5: Dashboard UI & Access Control

1. **Security Middleware (`middleware.ts`)**
   - Create a robust Next.js middleware to protect specific routes.
   - Restrict the `/admin` route explicitly; verify the session token and ensure the user holds the `SUPER_ADMIN` role.
   - Non-authenticated or insufficiently permissioned users must be redirected to `/login` or a `403 Forbidden` page.

2. **Admin Dashboard UI (`app/[lang]/admin/page.tsx`)**
   - Build the dashboard favoring **Type Setup & Server Components (RSC)** for data fetching.
   - Query the 10 seeded database users directly at the server level via Prisma.
   - Display a highly polished Data Table containing user details (Email, Role, Organization).
   - Base UI interactions on atomic design principles (using Shadcn UI/Radix). Limit client side logic (`'use client'`) strictly to interactive components like dropdowns or row-selects.
   - Maintain filtering, sorting, or pagination states purely in **URL search parameters** to keep the dashboard bookmarkable and performant.

3. **Localization (km & en)**
   - Utilize dynamic route parameter `[lang]` explicitly for i18n routing.
   - Store UI copy inside dictionaries (`en.json`, `km.json`).
   - Specifically translate navigation, table headers (e.g., `"Email" -> "អ៊ីមែល"`), and NextAuth forms to seamlessly transition between English and Khmer based on the URL context.
