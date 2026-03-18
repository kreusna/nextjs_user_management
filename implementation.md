# Implementation Plan: User Management & Attendance System

## System Overview
A comprehensive multi-tenant User Management & Attendance System built with Next.js 14+ (App Router) and PostgreSQL. The system features department management, user CRUD operations, an attendance tracker (check-in/out), and full EN/KM localization.

---

## 1. Database Connection & Environment

### ORM
- **Prisma** (PostgreSQL)

### Environment Variables
Configure the `.env` file with the following variables:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/user_management_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your_secure_random_string"
```

### Migration
To initialize the database schema, run the following command. The agent must execute this command after generating the schema:
```bash
npx prisma migrate dev --name init_system
```

---

## 2. Core Feature Requirements

### Department Management
- Users must be assigned to a specific **Department** (e.g., IT, HR, Marketing).

### User CRUD
- Full Admin capabilities: Create, Read, Update, and Delete user profiles.

### Attendance System
- Log `check_in` and `check_out` timestamps.
- Track calendar dates and calculate `total_hours_worked` per active session.
- **Validation**: Prevent double check-ins if a session is already active (i.e., missing a check-out).

### Multi-language Support
- All UI labels, hints, and error messages must be available in **English (en)** and **Khmer (km)**.

---

## 3. Data Seeding (Crucial)

Generate a `prisma/seed.ts` file that executes the following database seed sequence:

1. **Create 3 Departments**: `Administration`, `Engineering`, and `Sales`.
2. **Primary Admin Account**:
   - **Email**: `admin@example.com`
   - **Password**: `admin12345` (Must be hashed via `bcrypt` before insertion)
   - **Role**: `ADMIN`
   - **Department**: `Administration`
3. **Mock Data Generation**:
   - Generate 15 dummy users distributed across different departments.
   - Attach 5 mock attendance records to each user (ensure check-in and check-out logic is physically realistic and correctly scoped).

---

## 4. Implementation Phases for the Agent

### Phase 1: Prisma Schema
- Define `User`, `Department`, and `Attendance` models with correct 1-to-N relationships.
- Ensure all lookup fields and timestamps are accurately mapped.

### Phase 2: Auth Layer
- Implement `NextAuth.js` using the **Credentials Provider** for the admin login.
- Ensure the login session correctly persists user roles and handles unauthorized redirects.

### Phase 3: Admin Dashboard
- Implement a **User Directory** view with dynamic filters for Departments.
- Implement an **Attendance Log** view displaying historical check-in/out times.

### Phase 4: User Actions
- Create secure API routes or Server Actions for `handleCheckIn` and `handleCheckOut`.
- Ensure server-side validation against concurrent active sessions.

### Phase 5: Localization
- Setup `next-intl` (or a custom dictionary approach) for dynamic EN/KM switching.
- Ensure middleware correctly interprets the `[lang]` parameter in the URL.

---

## 5. Specific Agent Instructions

### Time Logic
- **Storage**: Ensure dates and timestamps are stored natively in UTC in PostgreSQL.
- **Display**: Convert and display times strictly in the user's local timezone (specifically `Asia/Phnom_Penh`). Never display UTC directly to the dashboard user.

### UI Layout & Typography
- **Framework**: Use Tailwind CSS combined with Shadcn UI components.
- **Typography (Khmer)**: Use the **'Kantumruy Pro'** font for Khmer localization. 
- **Important Style Rule**: Enforce a `1.5+` line-height (`leading-relaxed` or custom metric) on Khmer text elements to guarantee readability and avoid vertical clipping, which is common with Khmer scripts.

### Validation
- All forms, inputs, and API payloads must be strictly validated using **Zod**. Every API route must implement strict error-handling.
