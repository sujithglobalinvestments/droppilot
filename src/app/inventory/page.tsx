"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { calculateSafeStock } from "@/lib/profit";

interface InventoryRow {
  amazonSku: string;
  supplierSku: string;
  title: string;
  supplierStock: number;
  safetyBuffer: number;
  deleted: boolean;
}

const INITIAL_ROWS: InventoryRow[] = [
  {
    amazonSku: "DP-AMZ-LAMP-01",
    supplierSku: "DP-CJ-LAMP-01",
    title: "Minimalist LED Desk Lamp (US Stock)",
    supplierStock: 84,
    safetyBuffer: 10,
    deleted: false,
  },
  {
    amazonSku: "DP-AMZ-MUG-04",
    supplierSku: "DP-CJ-MUG-04",
    title: "Insulated Ceramic Travel Mug 14oz",
    supplierStock: 5,
    safetyBuffer: 10,
    deleted: false,
  },
  {
    amazonSku: "DP-AMZ-STAND-09",
    supplierSku: "DP-CJ-STAND-09",
    title: "Adjustable Aluminum Laptop Stand",
    supplierStock: 0,
    safetyBuffer: 5,
    deleted: false,
  },
];

export default function InventoryPage() {
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [lastSync, setLastSync] = useState<string>("Not synced yet in this session");

  const updateBuffer = (sku: string, value: number) => {
    setRows((prev) =>
      prev.map((r) => (r.amazonSku === sku ? { ...r, safetyBuffer: Math.max(0, value) } : r))
    );
  };

  const toggleSoftDelete = (sku: string) => {
    setRows((prev) =>
      prev.map((r) => (r.amazonSku === sku ? { ...r, deleted: !r.deleted } : r))
    );
  };

  const runDemoSync = () => {
    setLastSync(`[DEMO] Synced ${rows.filter((r) => !r.deleted).length} active SKUs at ${new Date().toLocaleTimeString()}`);
  };

  return (
    <AppShell title="Inventory Sync">
      <div
        className="rounded-lg border p-4 mb-6 flex flex-wrap items-center justify-between gap-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="text-xs" style={{ color: "var(--text-muted)" }}>
          Queue: <span className="font-mono">droppilot-demo-inventory-sync</span> · {lastSync}
        </div>
        <button
          type="button"
          onClick={runDemoSync}
          className="rounded-md px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
          style={{ background: "var(--primary)" }}
        >
          Run Manual Sync
        </button>
      </div>

      <section
        className="rounded-lg border p-4 shadow-xs overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-left text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              <th className="py-2 pr-4 font-semibold">Amazon SKU</th>
              <th className="py-2 pr-4 font-semibold">CJ Stock</th>
              <th className="py-2 pr-4 font-semibold">Safety Buffer</th>
              <th className="py-2 pr-4 font-semibold">Safe Amazon Stock</th>
              <th className="py-2 font-semibold">Status / Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const safeStock = calculateSafeStock(row.supplierStock, row.safetyBuffer);
              return (
                <tr
                  key={row.amazonSku}
                  className="border-b last:border-0"
                  style={{
                    borderColor: "var(--border)",
                    opacity: row.deleted ? 0.55 : 1,
                  }}
                >
                  <td className="py-3 pr-4">
                    <div className="font-mono text-xs">{row.amazonSku}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>{row.title}</div>
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{row.supplierStock}</td>
                  <td className="py-3 pr-4">
                    <input
                      type="number"
                      min={0}
                      value={row.safetyBuffer}
                      onChange={(e) => updateBuffer(row.amazonSku, Number(e.target.value) || 0)}
                      className="w-20 rounded-md border px-2 py-1 text-xs tabular-nums"
                      style={{ borderColor: "var(--border)", background: "var(--surface)" }}
                    />
                  </td>
                  <td className="py-3 pr-4 tabular-nums font-semibold">
                    {safeStock}
                    {safeStock === 0 && (
                      <span
                        className="ml-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold"
                        style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
                      >
                        Set to 0
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleSoftDelete(row.amazonSku)}
                      className="rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer"
                      style={{ borderColor: "var(--border)", background: "var(--surface)" }}
                    >
                      {row.deleted ? "Restore" : "Soft Delete"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}

