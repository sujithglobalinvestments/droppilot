# Design: DropPilot

## Direction
Clean, high-trust financial SaaS dashboard for Amazon USA sellers working at a desk or checking alerts on mobile. Light mode is the default with an optional dark-mode toggle, minimal visual clutter, crisp tabular numbers, and navy/blue primary accents. The signature element is the persistent Demo vs Production mode badge in the top bar so simulated data can never be confused with live Amazon or CJ operations.

## References
Inspired by AutoDS, Shopify, Linear, and modern financial dashboards (user-requested). Layout, colors, and copy are original to DropPilot.

## Colours
| Name | Used for |
|---|---|
| `--bg` | Page background canvas |
| `--surface` | Cards, sidebar, and top bar |
| `--surface-muted` | Hover backgrounds and subtle fills |
| `--border` | Hairline dividers and table rules |
| `--text` / `--text-muted` | Primary and secondary copy |
| `--primary` / `--primary-soft` | Navy/blue primary actions and active navigation |
| `--success` / `--success-soft` | Production mode pill and healthy sync status |
| `--warning` / `--warning-soft` | Needs-approval orders and low stock |
| `--danger` / `--danger-soft` | Failed orders, out-of-stock, and missing PII address |
| `--demo` / `--demo-soft` | Demo Mode badge only (never used for other statuses) |

## Typography
Inter with system sans-serif fallback for UI; monospace for Amazon Order IDs and SKUs. Tabular numerals (`font-variant-numeric: tabular-nums`) on KPI values, prices, and profit columns.

## Spacing and shape
8px-based spacing rhythm (`16px` card padding, `24px` page padding), `10px` card radius, `6px` control radius, hairline borders with subtle shadow. Dense but scannable tables and 4-column KPI strip collapsing to 2 columns on mobile.

## Components
| Component | Mockup that shows it | How to use it |
|---|---|---|
| Sidebar + Topbar shell | `screens/dashboard.html` | Persistent left navigation on desktop, mode pill and primary action in top bar |
| KPI Card | `screens/dashboard.html` | Label, tabular value, short context note |
| Status Badge | `screens/dashboard.html` | Demo/Prod mode, Needs approval, Needs manual address |
| Data Table | `screens/dashboard.html` | Monospace IDs/SKUs, right-aligned numbers, row action button |

## Screens
| Screen | Mockup | States shown | Widths |
|---|---|---|---|
| Dashboard | `screens/dashboard.html` | Demo mode, KPIs, orders needing approval / manual address | desktop, mobile |
| Login / Sign up | none, follows `design.css` | Email/password, Google button, error | desktop, mobile |
| API Connections | none, follows `dashboard.html` | Connected, disconnected, test error | desktop, mobile |
| Product Research | none, follows `dashboard.html` | Search filters, results grid, profit calculator | desktop, mobile |
| Product Import | none, follows `dashboard.html` | Edit form, validation errors, preview approval | desktop, mobile |
| My Products & Inventory | none, follows `dashboard.html` | Table, safety buffer edit, sync log, soft delete | desktop, mobile |
| Orders & Fulfilment | none, follows `dashboard.html` | Approval queue, manual address queue, tracking | desktop, mobile |
| Settings & Notifications | none, follows `dashboard.html` | Expense assumptions, team roles, alerts list | desktop, mobile |

## Words
Plain, action-oriented labels: "Sync Inventory", "Approve Draft", "Enter Address", "DEMO MODE — Simulated Data". Always distinguish "Estimated" profit from settled financial results.

## Do and don't
- Always display the Demo/Production badge in the top bar.
- Always label estimated profit clearly as estimated.
- Use tabular numerals for all prices, margins, and counts.
- Never reuse the purple Demo badge colour for general tags or buttons.
- Keep dark mode driven by CSS variables — never duplicate components.

## Where the values live
`docs/design/design.css` holds every colour, size and space as a named value. T00 brings them into the app's own styles, and from then on the app's styles are the source.

## Decisions
- 2026-12-19: Light mode default with optional dark-mode toggle via CSS custom properties (chosen by the user).
- 2026-12-19: Navy/blue primary palette with distinct purple Demo Mode indicator (left to Claude, following user's AutoDS/Shopify/Linear brief).

