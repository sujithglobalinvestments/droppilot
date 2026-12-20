import { AppShell } from "@/components/app-shell";

const members = [
  { name: "Workspace Owner", email: "owner@droppilot.local", role: "OWNER" },
  { name: "Operations Lead", email: "ops@droppilot.local", role: "OPERATOR" },
];

export default function SettingsPage() {
  return (
    <AppShell title="Settings & Team">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          className="rounded-lg border p-4 shadow-xs"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <h2 className="text-sm font-semibold mb-3">Expense Assumptions</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span style={{ color: "var(--text-muted)" }}>Default Amazon Referral Fee</span>
              <span className="font-medium tabular-nums">15.0%</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--text-muted)" }}>Advertising Allowance</span>
              <span className="font-medium tabular-nums">$2.00 / order</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--text-muted)" }}>Returns Allowance</span>
              <span className="font-medium tabular-nums">$1.00 / order</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--text-muted)" }}>Order Processing Mode</span>
              <span className="font-medium">Manual Approval (Unpaid CJ Draft)</span>
            </div>
          </div>
        </section>

        <section
          className="rounded-lg border p-4 shadow-xs"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <h2 className="text-sm font-semibold mb-3">Workspace Members</h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b text-left text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
                <th className="py-2 font-semibold">Member</th>
                <th className="py-2 font-semibold">Email</th>
                <th className="py-2 font-semibold">Role</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.email} className="border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2.5">{m.name}</td>
                  <td className="py-2.5 font-mono text-xs">{m.email}</td>
                  <td className="py-2.5">
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold"
                      style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                    >
                      {m.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </AppShell>
  );
}

