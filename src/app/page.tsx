import { AppShell } from "@/components/app-shell";

const kpis = [
  { label: "Total Amazon Orders", value: "142", note: "12 awaiting fulfilment" },
  { label: "Estimated Gross Profit", value: "$2,840", note: "Estimated (not settled)" },
  { label: "Avg Profit Margin", value: "24.6%", note: "After Amazon & shipping fees" },
  { label: "Low / Out-of-Stock", value: "5", note: "2 set to 0 on Amazon" },
];

const orders = [
  {
    id: "114-8392014-5521098",
    sku: "DP-CJ-LAMP-01",
    profit: "$14.20 (26%)",
    status: "Needs approval",
    tone: "warning" as const,
    action: "Approve Draft",
  },
  {
    id: "114-4410982-1198431",
    sku: "DP-CJ-MUG-04",
    profit: "$9.80 (21%)",
    status: "Needs manual address",
    tone: "danger" as const,
    action: "Enter Address",
  },
];

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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

      <section
        className="rounded-lg border p-4 shadow-xs overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <h2 className="text-sm font-semibold mb-3">Orders Awaiting Approval</h2>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-left text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              <th className="py-2 pr-4 font-semibold">Amazon Order</th>
              <th className="py-2 pr-4 font-semibold">SKU</th>
              <th className="py-2 pr-4 font-semibold">Est. Profit</th>
              <th className="py-2 pr-4 font-semibold">Status</th>
              <th className="py-2 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                <td className="py-2.5 pr-4 font-mono text-xs">{order.id}</td>
                <td className="py-2.5 pr-4 font-mono text-xs">{order.sku}</td>
                <td className="py-2.5 pr-4 tabular-nums">{order.profit}</td>
                <td className="py-2.5 pr-4">
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={
                      order.tone === "warning"
                        ? { background: "var(--warning-soft)", color: "var(--warning)" }
                        : { background: "var(--danger-soft)", color: "var(--danger)" }
                    }
                  >
                    {order.status}
                  </span>
                </td>
                <td className="py-2.5">
                  <button
                    type="button"
                    className="rounded-md px-3 py-1 text-xs font-medium cursor-pointer"
                    style={
                      order.tone === "warning"
                        ? { background: "var(--primary)", color: "#fff" }
                        : { border: "1px solid var(--border)", background: "var(--surface)" }
                    }
                  >
                    {order.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}

