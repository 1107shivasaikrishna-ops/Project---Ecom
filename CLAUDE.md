@AGENTS.md

# Srinivasa Computers — E-Commerce Project Rules

## Stack
- Next.js 16 (App Router), React 19, TypeScript (strict)
- Styling: Tailwind CSS v4
- Database/Auth: Supabase via `@supabase/ssr`
- Payments: Stripe
- Email: Resend
- Validation: zod (validate all API route inputs)
- Tests: Vitest

## Core Commands
- Start dev server: `npm run dev`
- Lint: `npm run lint`
- Production build: `npm run build`
- Tests: `npm run test`

## Architecture & Folder Rules
- Follow Next.js App Router conventions.
- Check `components/` for an existing component before creating a new one.
- Use Server Components by default; add `"use client"` only for state, effects, browser APIs, or event handlers.
- Use TypeScript with proper interfaces/types; never use `any`.
- Before using any Next.js API, check the docs in `node_modules/next/dist/docs/`.

## E-Commerce Safety Guardrails (Strict)
- Never rewrite or break cart, checkout, payment/webhook, or auth logic unless explicitly asked.
- Never trust prices, discounts, tax, or totals from the frontend; recalculate on the server from Supabase data.
- Always verify the Stripe webhook signature before acting on an event.
- Never use the Supabase service-role key in client code or any `NEXT_PUBLIC_` variable.
- Never edit `.env` files, hardcode API keys, or delete migrations/seed data.

## AI Workflow Rules
- Before editing multiple files, outline the plan and list the files that will change.
- Keep edits minimal; don't refactor unrelated working code while fixing a bug.
- Run `npm run lint` and `npm run build` (type check) after changes.