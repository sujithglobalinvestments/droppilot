# DropPilot — Project Rules

See [docs/plan.md](docs/plan.md) for the full plan and [docs/design.md](docs/design.md) for the design system.

## Rules every change follows
- **Mode isolation:** Every database query and background job must enforce the `mode` column (`DEMO` | `PRODUCTION`). Never mix demo and production data or queues.
- **Tenant isolation:** Every organization-scoped query must filter by `organizationId` from the authenticated session.
- **Input validation:** Validate every API request body, query param, and form input with Zod before database or external API calls.
- **Secrets management:** Never hardcode credentials, tokens, or keys. Encrypt API credentials at rest with AES-256-GCM and redact secrets in logs.
- **Idempotency:** Use database transactions and unique idempotency keys for order processing and supplier order creation.
- **Structured logging:** Log API calls, background jobs, and failures with Pino without leaking secrets or customer PII.
- **Error handling:** Never silently swallow errors or fabricate successful API responses.
- **Design:** Follow `docs/design.md` and CSS tokens in `docs/design/design.css`. Keep light mode default with dark mode via CSS variables, tabular numerals for numbers, and the persistent Demo/Production badge in the top bar.
- **Testing:** Run the relevant unit/E2E checks before marking any task done.

