# AgriLink issues

Owner: **A** = backend lead, **B** = frontend lead. Swap at least one feature each.

## First issue

### #1 Initialize monorepo and workspace
**Labels:** `foundation` · **Owner:** A + B (pair on it) · **Milestone:** M1

**Goal:** one repo where both apps install and run.

**Tasks**
- [ ] Create `agrilink` repo with `main` and `develop`, protect both
- [ ] Set up npm workspaces: `apps/web`, `apps/api`, `packages/shared`
- [ ] Add TypeScript base config, ESLint, Prettier
- [ ] Add `.gitignore`, `.env.example`, README
- [ ] Add PR and issue templates

**Done when**
- [ ] A fresh clone runs `npm install` with no errors
- [ ] `npm run lint` passes
- [ ] Both apps can import from `packages/shared`
- [ ] The other person has reviewed the PR

## M1: Foundation (weeks 1–2)
- #2 Docker Compose: PostgreSQL, Redis, MinIO (A)
- #3 NestJS skeleton: config, Prisma, `/api/v1` (A)
- #4 React skeleton: Vite, Tailwind, Router (B)
- #5 Schema: users, seller profiles, addresses, refresh tokens (A)
- #6 Register and login, API and screens (A+B)
- #7 Refresh token rotation and logout (A)
- #8 Role and ownership guards, seed admin (A)
- #9 Swagger and CI (A)
- #10 Deploy a hello-world version of web and API (B)

## M2: Marketplace (weeks 3–4)
- #11 Seller profiles (A)
- #12 Categories and seed data (A)
- #13 Product create, edit, archive (A)
- #14 Product image uploads (A)
- #15 Public catalog API (A)
- #16 Seller dashboard UI (B)
- #17 Public marketplace UI (B)

## M3: Shopping (weeks 5–6)
- #18 Search, filters, pagination, indexes (A)
- #19 Inventory: available and reserved (A)
- #20 Cart API, single seller only (A)
- #21 Delivery addresses (A)
- #22 Checkout validation (A)
- #23 Cart and checkout UI (B)

## M4: Transactions (weeks 7–8)
- #24 Transactional order creation with idempotency key (A)
- #25 Concurrency test: two buyers, last 10 kg (A)
- #26 Order state machine and history (A)
- #27 Cancellation and stock release (A)
- #28 Payment records and admin verification (A)
- #29 Buyer order screens (B)
- #30 Seller order screens (B)

## M5: Operations (weeks 9–10)
- #31 BullMQ workers (A)
- #32 In-app and email notifications (A+B)
- #33 Verified-purchase reviews (A+B)
- #34 Seller verification and listing moderation (A+B)
- #35 Admin dashboard and user management (B)
- #36 Audit log (A)

## M6: Release (weeks 11–12)
- #37 Fill backend test gaps (A)
- #38 Playwright end-to-end tests (B)
- #39 Security and performance review (A+B)
- #40 Production Docker and deploy pipeline (A)
- #41 Docs, demo data, demo (A+B)

## Stretch
- Password reset (needs email from #32)
