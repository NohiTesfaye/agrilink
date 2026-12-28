# 🌾 AgriLink

**From farm to buyer, without the phone-tag.**

AgriLink is a full-stack marketplace connecting Ethiopian farmers, agricultural suppliers and buyers. Sellers list produce, inputs and equipment; buyers search, order and track.

> Status: 🚧 Week 1, building the foundation.

## MVP scope
**In:** auth and roles, seller profiles, categories, listings with images, search, cart, orders, inventory, manual payment records, notifications, reviews, admin dashboard.

**Out (for now):** payment gateway, GPS/logistics, AI features, mobile apps, microservices.

## Stack
| Layer | Tools |
|---|---|
| Web | React, TypeScript, Vite, Tailwind, TanStack Query |
| API | NestJS (modular monolith), Prisma |
| Data | PostgreSQL, Redis + BullMQ, RustFS |
| Quality | Jest, Supertest, Playwright, GitHub Actions |

## Rules we don't break
1. Every account can buy. Creating a seller profile adds selling. Admin is the only special role.
2. One order = one seller.
3. Money and quantities are `DECIMAL`. Totals are calculated on the server.
4. Stock never goes negative. Placing an order moves stock from *available* to *reserved*; shipping removes it from *reserved*; cancel or reject moves it back.
5. Only an admin verifies a payment.
6. Permissions are enforced by the API, not by hiding buttons.

## Order lifecycle
`PENDING_CONFIRMATION → CONFIRMED → PROCESSING → READY_FOR_DELIVERY → SHIPPED → DELIVERED`
(plus `REJECTED` and `CANCELLED`)

## Repository
```
apps/web          React frontend
apps/api          NestJS backend
packages/shared   Shared types
docs/             Architecture, decisions, API notes
```

## Running locally (works once issues #1–#4 are done)
```bash
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

## How we work
- Branch from `develop`: `feature/<issue>-short-name`
- Commits: `feat(auth): add login`
- Every PR is reviewed by the other person and passes CI
- `main` only gets tested releases

## Done means
Works, validated, authorized, tested, reviewed, CI green. "Works on my machine" is not a status.
