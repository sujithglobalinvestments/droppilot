# DropPilot — Task Index

| ID | Milestone | Title | Type | Depends on | Status |
|---|---|---|---|---|---|
| T00 | M1: Foundation & Shell | Initialize Next.js, TypeScript, Tailwind, Docker (Postgres + Redis), Prisma, design tokens & app shell | setup | — | done |
| T01 | M1: Foundation & Shell | Add Pino logger, Zod helper, Vitest & Playwright baseline | build | T00 | done |
| T02 | M1: Foundation & Shell | Build Dashboard overview screen (KPI cards, Demo badge, light/dark toggle) | build | T00 | done |
| T03 | M1: Foundation & Shell | Review M1: Foundation & Shell | review | T01, T02 | done |
| T04 | M2: Auth & Workspaces | Configure Auth.js (NextAuth v5) email/password + Google login and login rate limiting | build | T00 | done |
| T05 | M2: Auth & Workspaces | Add Organizations, UserRoles, tenant-isolation guard, and workspace switcher | build | T04 | done |
| T06 | M2: Auth & Workspaces | Add AuditLogs helper and team/settings page | build | T05 | done |
| T07 | M2: Auth & Workspaces | Review M2: Auth & Workspaces | review | T04, T05, T06 | done |
| T08 | M3: API Connections & Adapters | Add AES-256-GCM credential encryption and ApiCredentials model | build | T05 | done |
| T09 | M3: API Connections & Adapters | Define swappable Amazon/CJ adapter interfaces and working Demo adapters | build | T08 | done |
| T10 | M3: API Connections & Adapters | Build API Connections screen (connect, test, refresh, disconnect) + user key setup | you/build | T09 | done |
| T11 | M3: API Connections & Adapters | Review M3: API Connections & Adapters | review | T08, T09, T10 | done |
| T12 | M4: Product Research & Import | Build Product Research screen (CJ search, US warehouse filter, profitability calculator) | build | T09 | done |
| T13 | M4: Product Research & Import | Build Product Import preview (edit listing, SKU mapping, validation, manual approve) | build | T12 | done |
| T14 | M4: Product Research & Import | Review M4: Product Research & Import | review | T12, T13 | done |
| T15 | M5: Inventory Sync & Jobs | Set up BullMQ + Redis queues (separate DEMO/PRODUCTION queues) and worker runner | build | T09 | done |
| T16 | M5: Inventory Sync & Jobs | Build My Products & Inventory screen (safety buffers, manual/scheduled sync, soft delete, logs) | build | T13, T15 | done |
| T17 | M5: Inventory Sync & Jobs | Review M5: Inventory Sync & Jobs | review | T15, T16 | done |
| T18 | M6: Orders, Tracking & Polish | Build Orders & Fulfilment queue (unpaid CJ draft orders, idempotency, manual address fallback) | build | T16 | done |
| T19 | M6: Orders, Tracking & Polish | Add tracking sync, in-app notifications, and full Vitest + Playwright verification | build | T18 | done |
| T20 | M6: Orders, Tracking & Polish | Final Review M6: Full app against plan and design | review | T18, T19 | done |

