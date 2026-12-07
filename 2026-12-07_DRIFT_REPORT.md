# EGM Drift Report (2026-12-07)

## README.md

No drift detected.

## prisma/README.md

- **Doc-to-code behavioral divergence (`setup-bucket.mjs`)**: `prisma/README.md` attributes reading `.env`, parsing `DIRECT_URL`, and configuring `ssl: { rejectUnauthorized: false }` to `[setup-bucket.mjs:main]`, whereas in `prisma/setup-bucket.mjs` (lines 4–11) `fs.readFileSync(".env", "utf8")`, `DIRECT_URL` extraction, and `new pg.Client(...)` run at module top-level before `main()` is called (meaning a missing `.env` throws synchronously outside `main().catch(...)`).
- **Missing invariant coverage (`schema.prisma`)**: `prisma/README.md` documents `onDelete` behaviors for `Tenant`, `Order.service`, and `PickupRequest`, but omits the `onDelete: Cascade` invariants for `Customer` -> `Invoice`/`Order`, `Invoice` -> `Order`, `Order` -> `StatusLog`, and `User` -> `AuditLog`.

## src/README.md

No drift detected.

## src/lib/README.md

No drift detected.

## src/components/README.md

No drift detected.

## src/app/README.md

No drift detected.

## src/app/admin/README.md

No drift detected.

## src/app/admin/analytics/README.md

No drift detected.

## src/app/admin/scan/README.md

No drift detected.

## src/app/admin/settings/README.md

No drift detected.

## src/app/pickup/README.md

No drift detected.

## src/app/platform/README.md

No drift detected.

## src/app/promo-print/README.md

No drift detected.

## src/app/track/README.md

No drift detected.

## src/app/track/[order_code]/README.md

No drift detected.

## src/app/api/README.md

No drift detected.

## src/app/api/admin/README.md

No drift detected.

## src/app/api/admin/customers/README.md

No drift detected.

## src/app/api/admin/customers/lookup/README.md

No drift detected.

## src/app/api/admin/invoices/README.md

No drift detected.

## src/app/api/admin/invoices/[id]/README.md

No drift detected.

## src/app/api/admin/invoices/[id]/pay/README.md

No drift detected.

## src/app/api/admin/orders/README.md

No drift detected.

## src/app/api/admin/orders/[id]/README.md

No drift detected.

## src/app/api/admin/orders/[id]/complete/README.md

No drift detected.

## src/app/api/admin/pickups/README.md

No drift detected.

## src/app/api/admin/services/README.md

No drift detected.

## src/app/api/admin/settings/README.md

No drift detected.

## src/app/api/admin/settings/qris-upload/README.md

No drift detected.

## src/app/api/auth/README.md

No drift detected.

## src/app/api/auth/login/README.md

- Missing code coverage: `Invariants` omits that an unknown `email` (`!user` from `prisma.user.findUnique`) also returns HTTP `401`, and `Interface`/`Invariants` omit that unexpected errors return HTTP `500`.

## src/app/api/auth/logout/README.md

No drift detected.

## src/app/api/auth/me/README.md

No drift detected.

## src/app/api/pickup/README.md

- Missing code coverage: `Interface`/`Invariants` omit that unexpected errors return HTTP `500` (only `console.error` logging is noted in `Side Effects`).

## src/app/api/platform/README.md

No drift detected.

## src/app/api/platform/tenants/README.md

- Missing code coverage: `POST` field defaults (`whatsappNumber` defaulting to `"6281200000000"`, `address` to `"Surabaya"`, `ownerName` to `` `Owner ${name}` ``, and `ownerPassword` to `"Owner123!"`) and the HTTP `500` error response on unexpected failures are not documented.

## src/app/api/platform/tenants/[id]/README.md

No drift detected.

## src/app/api/track/README.md

No drift detected.

## src/app/api/track/[order_code]/README.md

No drift detected.

## src/app/api/track/[order_code]/view/README.md

- Doc-to-code mismatch: `BOT_UA_REGEX` is listed under `## Interface`, but it is a non-exported module-private `const` in `route.ts`.
- Missing code coverage: `Interface`/`Invariants` omit the `{ counted: true }` response on success and that a missing/non-existent `order_code` (when `prisma.order.update` throws) returns HTTP `404` with `{ counted: false }`.
