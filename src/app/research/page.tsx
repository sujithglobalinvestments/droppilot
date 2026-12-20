"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { calculateEstimatedProfit } from "@/lib/profit";

const DEMO_CATALOG = [
  {
    pid: "CJ-DEMO-1001",
    sku: "DP-CJ-LAMP-01",
    title: "Minimalist LED Desk Lamp (US Stock)",
    warehouse: "US",
    supplierCost: 14.5,
    shippingCost: 6.2,
    stock: 84,
    delivery: "3-5 days",
    suggestedPrice: 44.99,
  },
  {
    pid: "CJ-DEMO-1002",
    sku: "DP-CJ-MUG-04",
    title: "Insulated Ceramic Travel Mug 14oz",
    warehouse: "US",
    supplierCost: 8.9,
    shippingCost: 4.8,
    stock: 120,
    delivery: "3-6 days",
    suggestedPrice: 29.99,
  },
  {
    pid: "CJ-DEMO-1003",
    sku: "DP-CJ-STAND-09",
    title: "Adjustable Aluminum Laptop Stand",
    warehouse: "CN",
    supplierCost: 11.0,
    shippingCost: 7.5,
    stock: 210,
    delivery: "8-14 days",
    suggestedPrice: 39.99,
  },
];

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [usOnly, setUsOnly] = useState(false);
  const [referralPct, setReferralPct] = useState(15);
  const [adAllowance, setAdAllowance] = useState(2);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEMO_CATALOG.filter((p) => {
      if (usOnly && p.warehouse !== "US") return false;
      if (!q) return true;
      return p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [query, usOnly]);

  return (
    <AppShell title="Product Research">
      <div
        className="rounded-lg border p-4 mb-6 flex flex-wrap items-end gap-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="flex-1 min-w-52">
          <label className="block text-xs font-medium mb-1">Search CJ Catalogue</label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full rounded-md border px-3 py-1.5 text-sm"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer pb-2">
          <input
            type="checkbox"
            checked={usOnly}
            onChange={(e) => setUsOnly(e.target.checked)}
          />
          US Warehouse Only
        </label>
        <div className="w-32">
          <label className="block text-xs font-medium mb-1">Amazon Fee (%)</label>
          <input
            type="number"
            value={referralPct}
            onChange={(e) => setReferralPct(Number(e.target.value) || 0)}
            className="w-full rounded-md border px-2.5 py-1.5 text-sm tabular-nums"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          />
        </div>
        <div className="w-32">
          <label className="block text-xs font-medium mb-1">Ad Allow. ($)</label>
          <input
            type="number"
            value={adAllowance}
            onChange={(e) => setAdAllowance(Number(e.target.value) || 0)}
            className="w-full rounded-md border px-2.5 py-1.5 text-sm tabular-nums"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          />
        </div>
      </div>

      <section
        className="rounded-lg border p-4 shadow-xs overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-left text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              <th className="py-2 pr-4 font-semibold">Product</th>
              <th className="py-2 pr-4 font-semibold">Warehouse</th>
              <th className="py-2 pr-4 font-semibold">Cost + Ship</th>
              <th className="py-2 pr-4 font-semibold">Est. Price</th>
              <th className="py-2 pr-4 font-semibold">Est. Profit</th>
              <th className="py-2 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item) => {
              const calc = calculateEstimatedProfit({
                sellingPrice: item.suggestedPrice,
                supplierCost: item.supplierCost,
                shippingCost: item.shippingCost,
                amazonReferralFeePercent: referralPct,
                otherAmazonFees: 0,
                advertisingAllowance: adAllowance,
                returnsAllowance: 1,
              });
              return (
                <tr key={item.pid} className="border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                  <td className="py-3 pr-4">
                    <div className="font-medium">{item.title}</div>
                    <div className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                      {item.pid} · {item.stock} in stock · {item.delivery}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold"
                      style={
                        item.warehouse === "US"
                          ? { background: "var(--success-soft)", color: "var(--success)" }
                          : { background: "var(--warning-soft)", color: "var(--warning)" }
                      }
                    >
                      {item.warehouse}
                    </span>
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    ${(item.supplierCost + item.shippingCost).toFixed(2)}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">${item.suggestedPrice.toFixed(2)}</td>
                  <td className="py-3 pr-4 tabular-nums font-medium">
                    ${calc.estimatedProfit.toFixed(2)} ({calc.marginPercent}%)
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/import?sku=${item.sku}`}
                      className="inline-flex rounded-md px-3 py-1 text-xs font-medium text-white"
                      style={{ background: "var(--primary)" }}
                    >
                      Import Preview
                    </Link>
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

