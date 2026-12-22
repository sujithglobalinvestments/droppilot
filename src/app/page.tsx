import Link from "next/link";
import { AppShell } from "@/components/app-shell";

const kpis = [
  { label: "Manual Amazon Orders", value: "3", note: "Entered from Seller Central" },
  { label: "Awaiting CJ Submission", value: "1", note: "Ready for sandbox draft" },
  { label: "Awaiting CJ Payment", value: "1", note: "Unpaid Create Order V3 drafts" },
  { label: "Needs Manual Confirmation", value: "1", note: "Tracking ready to copy" },
  { label: "Estimated Revenue", value: "$112.49", note: "Amazon USA gross sales" },
  { label: "Estimated Net Profit", value: "$34.53", note: "After $0.99/item & referral fees" },
  { label: "Total CJ Expenditure", value: "$52.10", note: "Product + shipping (est.)" },
  { label: "Failed / Exception Orders", value: "0", note: "No API or stock blocks" },
];

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard — Individual Seller Edition">
      <div
        className="rounded-lg border p-4 mb-6 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        <div>
          <strong style={{ color: "var(--text)" }}>Amazon Individual Mode — Manual Order Entry.</strong>{" "}
          No Amazon SP-API credentials required. Use CJdropshipping API 2.0 for product research, stock checks, and unpaid order drafts.
        </div>
        <div className="flex gap-2 shrink-0">
          <Link
            href="/orders"
            className="rounded-md px-3 py-1.5 text-xs font-medium text-white"
            style={{ background: "var(--primary)" }}
          >
            Enter Order
          </Link>
          <Link
            href="/connections"
            className="rounded-md border px-3 py-1.5 text-xs font-medium"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            CJ Connection
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border p-4 shadow-xs"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              {kpi.label}
            </div>
            <div className="text-2xl font-bold mt-1 tabular-nums">{kpi.value}</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
              {kpi.note}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
