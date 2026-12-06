# Multi-Tenant Role Separation: Platform Admin vs. Store Owner & Staff

* **Author:** LaundryLog Project Owner
* **Date:** 2026-12-06

## Overview

This concept separates platform-level administration from individual laundry store operations in **LaundryLog**. Currently, `PRD.md` assigns `/admin/settings` to store owners, leaving no dedicated control plane for the platform owner to onboard or manage multiple laundry tenants. Under this finalized model:

1. **Platform Admin (`superadmin`) at `/platform`:** Manages the multi-tenant lifecycle (CRUD tenants, provision/reset Owner accounts, toggle active/suspended status via `is_active`) and views aggregate, non-PII platform metrics.
2. **Store Workspace (`owner` and `staff`) at `/admin/*`:** Keeps `/admin`, `/admin/scan`, `/admin/analytics`, and `/admin/settings` scoped to a single store (`tenant_id`).
3. **Role-Based Read/Write Separation (No PIN Needed):** Because `owner` and `staff` already use separate accounts, no secondary PIN mechanism is needed. `staff` can read `/admin/settings` and `/admin/analytics`, while all mutations on `/admin/settings` are restricted server-side to `role === 'owner'`.
4. **Single Login Entry (`/`):** The existing login modal on `/` authenticates the user and redirects server-side based on `user.role` (`superadmin` → `/platform`, `owner`/`staff` → `/admin`).

## Analysis

### 1. Eliminating Secondary PIN Complexity
The initial draft considered an Owner PIN on `/admin/settings` for shared counter tablets. Because `owner` and `staff` already log in with separate user accounts, role-based access control (`RBAC`) handles this directly: `staff` gets read-only visibility on `/admin/settings` (with save/edit controls hidden or disabled and a clear notice) and read access on `/admin/analytics`, while `owner` gets full write access on `/admin/settings`. Server-side API handlers enforce `session.user.role === 'owner'` on every settings mutation.

### 2. Platform Control vs. Tenant Privacy & QR Integrity
Granting `superadmin` access to customer PII (`customers.phone`, `pickup_requests.address`) undermines partner trust. Restricting `/platform` to tenant metadata, Owner credentials, and aggregate counts/sums preserves tenant privacy. Similarly, hard-deleting a tenant or letting store owners freely change `tenants.slug` would break printed `/track/[order_code]` and `/pickup?t=[slug]` QR codes. Using soft suspension (`tenants.is_active = false`) and locking `slug` edits to `superadmin` protects physical QR materials.

### 3. Schema & Security Requirements
* **`users.tenant_id` nullable:** `superadmin` accounts have `tenant_id = null`, while `owner` and `staff` must always have a non-null `tenant_id`.
* **Role expansion:** Expand `users.role` from `('owner', 'staff')` to `('superadmin', 'owner', 'staff')`.
* **Tenant lifecycle flag:** Add `tenants.is_active` (`Boolean`, default `true`) to support soft suspension from `/platform`.
* **Cross-tenant & tracking isolation:** `superadmin` sessions must not trigger the Smart Admin Bar on `/track/[kode_order]` and must be excluded from `tracking_views`.
* **Audit trail:** Add a lightweight `audit_logs` table for `/admin/settings` mutations and `/platform` Owner account resets.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  * Dedicated `/platform` control plane for `superadmin` (tenant CRUD, Owner provisioning/reset, soft suspension via `is_active`, non-PII aggregate stats).
  * Role-based post-login redirect from the single `/` login modal (`superadmin` → `/platform`, `owner`/`staff` → `/admin`).
  * Read access for `staff` on `/admin/analytics` and `/admin/settings`, with write mutations on `/admin/settings` enforced server-side for `owner` only.
  * Schema updates (`users.tenant_id` nullable, `superadmin` role, `tenants.is_active`, `audit_logs`).
* **Out-of-Scope Non-Goals:**
  * Secondary Owner PIN verification (rejected by author because `owner` and `staff` use distinct accounts).
  * Giving `superadmin` access to view or edit individual store customer lists, WhatsApp numbers, or order details.
  * Hard-deleting tenants that have existing `invoices` or `orders`.
  * Automated SaaS billing/subscription payment integration at this stage.

## Alternatives Weighed

* **Overloading `/admin/settings` for Platform Tenant CRUD:** Rejected because it mixes single-tenant store configuration with cross-tenant platform administration, creating a high risk of tenant data leakage and removing the store owner's ability to configure their own prices and QRIS.
* **Owner PIN Gate for `/admin/settings`:** Rejected by author: since `owner` and `staff` already have separate accounts, enforcing `role === 'owner'` on mutations avoids extra PIN state, rate-limiting, and UI friction.
* **Separate `Login Superadmin` button on `/`:** Rejected to avoid confusing customers and cashiers on the public homepage; role-based redirect from a single login modal achieves the same routing with zero UI clutter.

## Key Decisions & Staging for Next Steps

1. **Three Distinct Roles (`superadmin`, `owner`, `staff`):**
   * `superadmin` (`tenant_id = null`) → `/platform`
   * `owner` (`tenant_id != null`) → `/admin/*` (full read/write, including `/admin/settings`)
   * `staff` (`tenant_id != null`) → `/admin/*` (POS/scan write, read-only on `/admin/settings` and `/admin/analytics`)
2. **`slug` & Lifecycle Control:** Only `superadmin` creates/suspends tenants (`is_active`) and edits `tenants.slug`.
3. **Next Documentation Sync:** Update `PRD.md`, `USER_STORIES.md`, and `BDD_GHERKIN.md` (with explicit user unlock) before scaffolding Fase 1 code.
