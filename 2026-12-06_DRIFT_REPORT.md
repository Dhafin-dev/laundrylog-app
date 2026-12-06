# Drift Report — 2026-12-06

Target Directory: `c:\Users\Dhafin\OneDrive\Desktop\Semester 5\KBSI\LaundryLog`

## PRD.md

* **Missing Application Codebase:** None of the specified Next.js (App Router), TypeScript, Tailwind CSS, or Prisma ORM source files exist in the workspace (`package.json`, `prisma/schema.prisma`, `lib/notifications.ts`).
* **Missing Routes (Phase 1–4):** Public routes (`/`, `/track/[kode_order]`, `/pickup`), Admin routes (`/admin`, `/admin/scan`, `/admin/analytics`, `/admin/settings`), Print route (`/promo-print`), and API route (`POST /api/track/[kode_order]/view`) are not implemented.
* **Missing Database Entities & Fields (§6):** Tables `tenants`, `users`, `customers`, `services`, `invoices`, `orders`, `status_logs`, and `pickup_requests` are absent from the repository.
* **Cross-Document Drift vs. `concepts_brief.md`:**
  * `PRD.md` §6 defines `users.role` as `('owner', 'staff')` with non-null `tenant_id`, whereas `concepts_brief.md` adds `superadmin` with nullable `tenant_id`.
  * `PRD.md` §6 does not include `tenants.is_active` or `audit_logs`, which are specified in `concepts_brief.md`.
  * `PRD.md` §4 (F-12) and `PRD.md` §5 do not include the `/platform` control plane or restrict `/admin/settings` write access exclusively to `owner` (with `staff` read-only).

## USER_STORIES.md

* **Missing UI Implementations (§5):** None of the 5 specified MVP screens/modals (`/`, Modal Login Admin, `/admin`, Modal Nota Digital & Label QR, `/track/[kode_order]` with Smart Admin Bar) or Phase 3–4 screens (`/pickup`, `/promo-print`, `/admin/analytics`, `/admin/settings`) exist in code.
* **Cross-Document Drift vs. `concepts_brief.md`:**
  * `USER_STORIES.md` contains no user stories for `superadmin` (`/platform` tenant CRUD, Owner provisioning/reset, aggregate non-PII metrics) or role-based redirect from `/` (`superadmin` → `/platform`, `owner`/`staff` → `/admin`).
  * `USER_STORIES.md` §4 (`US-07`) does not reflect `staff` read-only access vs. `owner`-only write mutations on `/admin/settings`.

## BDD_GHERKIN.md

* **Missing Automated Test Suite & Implementation:** No Gherkin/BDD test runner, step definitions, or application routes exist to satisfy Features 1–6 (`/`, `/admin`, `/admin/scan`, `/track/[kode_order]`, `/pickup`, `/promo-print`, `/admin/analytics`, `/admin/settings`, `status_logs`, `pickup_requests`).
* **Cross-Document Drift vs. `concepts_brief.md`:**
  * Feature 1 still labels the login submit button `"Masuk ke Kasir"` and redirects unconditionally to `/admin`, without role-based routing for `superadmin` → `/platform`.
  * Feature 6 does not cover `/platform` (`superadmin` tenant lifecycle management) or `staff` read-only access on `/admin/settings`.

## panduan_prompt_antigravity_laundrylog.md

* **Missing Execution Artifacts:** None of the Fase 1–4 deliverables (`seed.ts`, Prisma schema, `lib/notifications.ts`, Next.js pages, `@media print` layouts) exist in the workspace.
* **Cross-Document Drift vs. `concepts_brief.md`:**
  * Fase 1 & Fase 4 prompts still assume only `owner` and `staff` roles without `superadmin`, `/platform`, `tenants.is_active`, nullable `users.tenant_id`, or `audit_logs`.

## concepts_brief.md

* **Missing Implementation:** None of the proposed changes (`/platform` route, `/api/platform/*` guards, role-based post-login redirect on `/`, nullable `users.tenant_id`, `superadmin` role, `tenants.is_active`, `audit_logs`, `owner`-only write enforcement on `/api/admin/settings/*`, `superadmin` exclusion from Smart Admin Bar and `tracking_views`) exist in code.
