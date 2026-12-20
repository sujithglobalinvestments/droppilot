---
status: tasked
app_type: web
stack: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, PostgreSQL, Prisma ORM, Redis, BullMQ, Auth.js (NextAuth v5), Docker
---

# DropPilot

## What we're building
DropPilot is a modern, scalable dropshipping automation SaaS platform focused initially on Amazon USA Seller Central and CJdropshipping. It helps sellers research products, import listings, sync inventory and pricing, and process orders and tracking automatically through official APIs, with strict separation between demo mode and production mode.

## Who it's for
Amazon USA sellers who source products from CJdropshipping and want a reliable, policy-compliant way to manage listings, prevent overselling, verify profit before purchasing, and automate fulfilment.

## First version
**In:**
- Account login (email/password and Google), workspaces (organizations), and role-based permissions.
- Strictly separated Demo Mode and Production Mode using a mandatory `mode` column (`DEMO` | `PRODUCTION`) enforced in every query and separate BullMQ queue names, with demo adapters working before live API keys are connected.
- Amazon SP-API (USA) and CJdropshipping API connection screens with encrypted credentials, token refresh, and connection testing.
- Product research with CJ search, US warehouse filter, and profitability calculator with user-configurable expense assumptions.
- Product import preview with title/description/price editing, SKU mapping, and manual approval before publishing to Amazon.
- Manual and scheduled inventory synchronization with configurable safety buffers and sync history logs.
- Order queue in manual approval mode with duplicate-order protection, stock/profit verification, unpaid CJ draft order creation (no automatic wallet charge in v1), "Needs manual address" fallback when Amazon PII/RDT approval is pending, and tracking synchronization.
- Soft delete for mapped products and rules so accidental deletions can be restored.
- In-app notifications for failed orders, low/out-of-stock products, and sync failures.
- Dashboard overview with order counts, estimated profit, low-stock alerts, and sync status.

**Not yet:**
- Paid subscriptions and Stripe billing (database schema is prepared now).
- Fully automatic purchasing and automatic repricing rules without human approval.
- Additional suppliers beyond CJdropshipping and Amazon marketplaces beyond USA.
- Internal staff admin panel.
- Transactional email alerts.
- Advanced analytics, custom rule builder UI, and external error-monitoring alerts.

## What people can do
### Login / Sign up
- Sign up or log in with email/password or Google.
- Switch between workspaces (organizations) they belong to.

### Dashboard
- See total, pending, awaiting fulfilment, shipped, and failed orders.
- See estimated sales, supplier costs, gross profit, and low/out-of-stock alerts.
- See clearly whether the app is in Demo Mode or Production Mode.

### API Connections
- Connect, test, refresh, and disconnect Amazon USA Seller Central (SP-API) and CJdropshipping accounts.
- View connection status and last successful sync time.

### Product Research
- Search CJ products and filter by category, US warehouse availability, supplier cost, shipping cost, and delivery estimate.
- Open a profitability calculator to check estimated Amazon fees, shipping, ad/returns allowance, profit, and margin.

### Product Import
- Select CJ products and variants, edit titles/descriptions/images, set selling prices and inventory limits, and map CJ SKUs to Amazon seller SKUs.
- Review a complete preview, validate required Amazon product-type attributes (flagging missing UPC/GTIN exemptions or listing restrictions clearly), and explicitly approve before publishing to Amazon.

### My Products & Inventory
- View mapped products, adjust safety buffers, soft-delete and restore items.
- Trigger manual inventory sync and review synchronization history logs.

### Orders & Fulfilment
- Review Amazon orders, verify CJ stock and expected profit, and approve creation of an unpaid CJ draft order (seller pays in CJ; no automatic wallet charge in v1).
- If Amazon PII/RDT shipping-address approval is missing in Production Mode, route the order to a "Needs manual address" queue instead of failing silently.
- Track order status, prevent duplicate processing, and sync supplier tracking back to Amazon.

### Settings & Notifications
- Configure expense assumptions, automation mode, team members/roles, and safety limits.
- Read and dismiss in-app notifications.

## What the app remembers
- **Users, Organizations, and UserRoles:** who can log in, which workspace they belong to, and what permissions they have. Every organization only sees its own data.
- **AmazonAccounts, SupplierAccounts, and ApiCredentials:** connected store and supplier accounts, with sensitive tokens encrypted at rest.
- **Products, ProductVariants, ProductMappings, and Listings:** CJ product catalog items, variants, Amazon SKU mappings, and listing status (soft-deletable).
- **InventorySnapshots and SyncLogs:** stock quantities over time, safety buffer calculations, and every sync result or error.
- **Orders, OrderItems, SupplierOrders, Shipments, and TrackingEvents:** Amazon orders, duplicate-prevention keys, CJ supplier orders, and shipment tracking events.
- **PricingRules, AutomationRules, and AutomationExecutions:** pricing constraints, automation rules, and execution history.
- **Notifications, SubscriptionPlans, and AuditLogs:** in-app alerts, future plan tiers, and security/action audit trail.

## Stack
Next.js (App Router) with TypeScript, Tailwind CSS, shadcn/ui, and Recharts for the frontend and API routes; PostgreSQL with Prisma ORM for relational data; Redis and BullMQ for background sync and order queues; Auth.js (NextAuth v5) for authentication; Docker Compose for local services.

Code organisation: modular feature folders inside `src/` (`app/` for routes, `components/` for UI, `lib/integrations/` for swappable Amazon/CJ/demo adapters, `lib/services/` for business logic, `workers/` for BullMQ jobs, and `prisma/` for the database schema).

## Blocks this app needs
| Block | Why this app needs it | Stage |
|---|---|---|
| Input validation | Check every API payload and form with Zod before database or external API calls | day-one |
| Authentication | Secure email/password and Google login with HTTP-only sessions, login rate limiting, and password recovery note (Google/manual reset until email is added) | day-one |
| Authorization / RBAC | Enforce workspace (tenant) isolation and user role permissions | day-one |
| Secrets management | Keep API keys and encryption keys out of code and encrypt tokens at rest (AES-256-GCM) | day-one |
| Idempotency | Prevent duplicate order processing and duplicate supplier purchases | day-one |
| Rate limiting | Respect Amazon SP-API and CJ API limits and protect app endpoints | day-one |
| Structured logging | Log API calls, background jobs, and failures cleanly with Pino without leaking secrets | day-one |
| Soft delete | Let users restore accidentally deleted product mappings and rules | day-one-if |
| Background jobs | Run scheduled inventory sync, order sync, and tracking sync via Redis + BullMQ | day-one |
| Error handling & retries | Retry transient API failures and surface failed operations clearly | day-one |
| Automated testing | Vitest unit tests, Playwright E2E tests, and mobile viewport checks | day-one |
| Audit logging | Record sensitive actions (connections, approvals, price/inventory changes) | day-one |

**Before going live:** HTTPS/TLS enforcement, automated database backups, secret rotation procedures, production error monitoring, CSRF protection verification, Amazon SP-API security/privacy review, and compliance verification for dropshipping policy.

**Later, when the app has users:** Stripe subscription billing, transactional email delivery, internal staff admin panel, and advanced multi-marketplace/multi-supplier scaling.

## Technical decisions
- Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Recharts: requested by user for a modern, responsive SaaS dashboard (chosen by the user)
- PostgreSQL + Prisma ORM: normalized multi-tenant relational data with transactional safety (chosen by the user)
- Redis + BullMQ: reliable background job queues for inventory, order, and tracking sync (chosen by the user)
- Docker Compose: consistent local PostgreSQL and Redis development setup (chosen by the user)
- Auth.js (NextAuth v5): supports email/password, Google login, and secure sessions with Prisma (left to Claude, confirmed by user)
- AES-256-GCM encryption via Node `crypto`: encrypts Amazon and CJ credentials at rest using an env-based key (left to Claude, confirmed by user)
- Zod validation: validates all incoming API requests and forms (left to Claude, confirmed by user)
- Pino structured logging: fast JSON logs with secret redaction (left to Claude, confirmed by user)
- External CJ image URLs for v1: avoids file-upload storage complexity until needed (left to Claude, confirmed by user)
- Soft delete for mapped products and rules: protects against accidental deletion (chosen by the user)
- In-app notifications only for v1: keeps first version simple before adding email (chosen by the user)
- No internal admin panel for v1: manage via database tools until paying customers arrive (chosen by the user)
- Testing with Vitest, Playwright, and phone-width checks: verifies logic, real user flows, and mobile layout (left to Claude, confirmed by user)

## Things only you can do
- Create an **Amazon Seller Central Developer Account** and register an SP-API app (for North America / USA marketplace) to obtain LWA Client ID, Client Secret, and approved roles (note: restricted PII roles for customer shipping addresses require Amazon approval).
- Create a **CJdropshipping account** and generate an official API key from the CJ developer portal.
- Create a **Google Cloud OAuth client** (Client ID and Client Secret) to enable Google sign-in.
- Generate and securely store a 32-byte `ENCRYPTION_KEY` and `AUTH_SECRET` in `.env` when running locally or deploying.

## How we'll know it works
- **Code tests (Vitest):** profit calculator formulas, SKU mapping, safety buffer math, duplicate-order protection, and multi-tenant isolation.
- **Real-app tests (Playwright):** sign in, switch Demo/Production indicator, search/import a demo product, and approve a demo order.
- **Phone-width check:** verify sidebar/drawer navigation, dashboard cards, and tables remain usable on mobile widths.

## Changed since the last challenge

## Challenge notes
- **CJ order payment flow:** Clarified that clicking Approve in v1 creates an unpaid CJ draft order (seller pays in CJ) instead of charging the CJ wallet automatically (chosen by the user).
- **Amazon PII/RDT fallback:** Added a "Needs manual address" queue for Production Mode orders when Amazon has not yet granted restricted shipping-address access (chosen by the user).
- **Demo vs Production isolation:** Specified a mandatory `mode` column (`DEMO` | `PRODUCTION`) enforced in every query plus separate BullMQ queue names (chosen by the user).
- **Listing validation errors (self-fix):** Added requirement to validate Amazon product-type attributes and surface actionable errors for missing UPC/GTIN exemptions or restrictions.
- **Auth unhappy paths (self-fix):** Added login rate limiting for repeated wrong passwords and noted that password reset uses Google sign-in or manual reset until transactional email is added in v2.

## Open questions

