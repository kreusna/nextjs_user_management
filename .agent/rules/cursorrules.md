---
trigger: always_on
---

# Admin Dashboard Rules: Next.js + Tailwind CSS

## Core Principles

- **Type Safety:** Every component, hook, and API response must have a TypeScript interface. No `any`.
- **Atomic Design:** Break UI into `atoms`, `molecules`, and `organisms`.
- **Performance:** Use Next.js Server Components (RSC) by default. Use 'use client' only when interactivity is required.

## Technical Standards

- **Framework:** Next.js (App Router).
- **Styling:** Tailwind CSS using the `cn()` utility (clsx + tailwind-merge) for dynamic classes.
- **Icons:** Use `Lucide-react`.
- **Components:** Use Radix UI primitives or Shadcn/UI patterns for accessibility.
- **State Management:** Use URL params for table filtering/pagination to keep the UI bookmarkable.

## Code Style

- Use functional components and arrow functions.
- Favor composition over large, complex props.
- Implement "Loading" and "Error" boundaries for every main dashboard route.
