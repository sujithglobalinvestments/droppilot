import { AppShell } from "@/components/app-shell";

const connections = [
  {
    name: "Amazon Seller Central (SP-API USA)",
    endpoint: "https://sellingpartnerapi-na.amazon.com",
    marketplace: "ATVPDKIKX0DER (Amazon.com)",
    status: "Demo Adapter Active",
    note: "Live OAuth requires LWA Client ID, Client Secret, and approved SP-API roles (RDT needed for shipping addresses).",
    tone: "demo" as const,
  },
  {
    name: "CJdropshipping API",
    endpoint: "Official CJ Developer Portal",
    marketplace: "USA & CN Warehouses",
    status: "Demo Adapter Active",
    note: "Live mode requires an encrypted CJ API key. Orders are created as unpaid drafts by default.",
    tone: "demo" as const,
  },
];

export default function ConnectionsPage() {
  return (
    <AppShell title="API Connections">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {connections.map((conn) => (
          <section
            key={conn.name}
            className="rounded-lg border p-5 shadow-xs flex flex-col gap-3"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">{conn.name}</h2>
                <div className="text-xs font-mono mt-1" style={{ color: "var(--text-muted)" }}>
                  {conn.endpoint}
                </div>
              </div>
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0"
                style={{ background: "var(--demo-soft)", color: "var(--demo)" }}
              >
                {conn.status}
              </span>
            </div>

            <div className="text-xs" style={{ color: "var(--text-muted)" }}>
              Marketplace / Scope: <span className="font-medium" style={{ color: "var(--text)" }}>{conn.marketplace}</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {conn.note}
            </p>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                className="rounded-md px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                style={{ background: "var(--primary)" }}
              >
                Test Connection
              </button>
              <button
                type="button"
                className="rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Configure Credentials
              </button>
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}

