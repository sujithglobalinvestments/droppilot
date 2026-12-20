"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";

interface DemoOrder {
  id: string;
  idempotencyKey: string;
  sku: string;
  estProfit: string;
  status: "AWAITING_APPROVAL" | "NEEDS_MANUAL_ADDRESS" | "DRAFT_CREATED" | "SHIPPED";
  tracking?: string;
}

const INITIAL_ORDERS: DemoOrder[] = [
  {
    id: "114-8392014-5521098",
    idempotencyKey: "amz-114-8392014-5521098",
    sku: "DP-CJ-LAMP-01",
    estProfit: "$14.20 (26%)",
    status: "AWAITING_APPROVAL",
  },
  {
    id: "114-4410982-1198431",
    idempotencyKey: "amz-114-4410982-1198431",
    sku: "DP-CJ-MUG-04",
    estProfit: "$9.80 (21%)",
    status: "NEEDS_MANUAL_ADDRESS",
  },
  {
    id: "114-7712900-8834219",
    idempotencyKey: "amz-114-7712900-8834219",
    sku: "DP-CJ-STAND-09",
    estProfit: "$11.50 (29%)",
    status: "SHIPPED",
    tracking: "9400111899223847123456 (USPS)",
  },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<DemoOrder[]>(INITIAL_ORDERS);

  const approveDraft = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id && o.status === "AWAITING_APPROVAL"
          ? { ...o, status: "DRAFT_CREATED" }
          : o
      )
    );
  };

  return (
    <AppShell title="Orders & Fulfilment">
      <div
        className="rounded-lg border p-4 mb-6 text-xs"
        style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        Manual Approval Mode is active: approving an order creates an <strong style={{ color: "var(--text)" }}>unpaid CJ draft order</strong> (no automatic wallet charge in v1). Orders missing approved Amazon PII/RDT shipping-address access route to <strong style={{ color: "var(--text)" }}>Needs manual address</strong>.
      </div>

      <section
        className="rounded-lg border p-4 shadow-xs overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-left text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              <th className="py-2 pr-4 font-semibold">Amazon Order</th>
              <th className="py-2 pr-4 font-semibold">SKU</th>
              <th className="py-2 pr-4 font-semibold">Est. Profit</th>
              <th className="py-2 pr-4 font-semibold">Status / Tracking</th>
              <th className="py-2 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                <td className="py-3 pr-4">
                  <div className="font-mono text-xs">{order.id}</div>
                  <div className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                    key: {order.idempotencyKey}
                  </div>
                </td>
                <td className="py-3 pr-4 font-mono text-xs">{order.sku}</td>
                <td className="py-3 pr-4 tabular-nums">{order.estProfit}</td>
                <td className="py-3 pr-4">
                  {order.status === "AWAITING_APPROVAL" && (
                    <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: "var(--warning-soft)", color: "var(--warning)" }}>
                      Needs approval
                    </span>
                  )}
                  {order.status === "NEEDS_MANUAL_ADDRESS" && (
                    <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>
                      Needs manual address
                    </span>
                  )}
                  {order.status === "DRAFT_CREATED" && (
                    <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: "var(--demo-soft)", color: "var(--demo)" }}>
                      Unpaid CJ Draft (DEMO)
                    </span>
                  )}
                  {order.status === "SHIPPED" && (
                    <div className="text-xs">
                      <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: "var(--success-soft)", color: "var(--success)" }}>
                        Shipped
                      </span>
                      <div className="font-mono mt-1" style={{ color: "var(--text-muted)" }}>{order.tracking}</div>
                    </div>
                  )}
                </td>
                <td className="py-3">
                  {order.status === "AWAITING_APPROVAL" && (
                    <button
                      type="button"
                      onClick={() => approveDraft(order.id)}
                      className="rounded-md px-3 py-1 text-xs font-medium text-white cursor-pointer"
                      style={{ background: "var(--primary)" }}
                    >
                      Approve Draft
                    </button>
                  )}
                  {order.status === "NEEDS_MANUAL_ADDRESS" && (
                    <button
                      type="button"
                      className="rounded-md border px-3 py-1 text-xs font-medium cursor-pointer"
                      style={{ borderColor: "var(--border)", background: "var(--surface)" }}
                    >
                      Enter Address
                    </button>
                  )}
                  {(order.status === "DRAFT_CREATED" || order.status === "SHIPPED") && (
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}

