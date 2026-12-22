"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Loader2, Search, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import {
  calculateIndividualSellerProfit,
  INDIVIDUAL_PER_ITEM_FEE_USD,
} from "@/lib/profit";

interface CjProductRow {
  pid: string;
  sku: string;
  title: string;
  warehouse: string;
  supplierCost: number;
  shippingCost: number;
  availableStock: number;
  deliveryDays: string;
}

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [usOnly, setUsOnly] = useState(false);
  const [referralPct, setReferralPct] = useState(15);
  const [perItemFee, setPerItemFee] = useState(INDIVIDUAL_PER_ITEM_FEE_USD);
  const [shippingEstimate, setShippingEstimate] = useState(6);
  const [markupPct, setMarkupPct] = useState(80);

  const [products, setProducts] = useState<CjProductRow[]>([]);
  const [source, setSource] = useState<"live" | "demo" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (usOnly) params.set("usOnly", "true");
      const res = await fetch(`/api/cj/products?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load CJ products.");
        return;
      }
      setProducts(Array.isArray(data.products) ? data.products : []);
      setSource(data.source === "live" ? "live" : "demo");
      if (data.message) setNotice(data.message);
    } catch {
      setError("Network error while searching CJdropshipping API 2.0.");
    } finally {
      setLoading(false);
    }
  }, [query, usOnly]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <AppShell title="Product Research (CJ API 2.0)">
      <div
        className="rounded-lg border p-4 mb-5 flex flex-wrap items-end gap-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="flex-1 min-w-52">
          <label className="block text-xs font-medium mb-1">Search CJ Catalogue</label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") fetchProducts();
            }}
            placeholder="Search by product name (e.g. desk lamp)..."
            className="w-full rounded-md border px-3 py-1.5 text-sm bg-transparent"
            style={{ borderColor: "var(--border)" }}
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
        <div className="w-28">
          <label className="block text-xs font-medium mb-1">Referral %</label>
          <input
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={referralPct}
            onChange={(e) => setReferralPct(Number(e.target.value) || 0)}
            className="w-full rounded-md border px-2.5 py-1.5 text-sm tabular-nums bg-transparent"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        <div className="w-28">
          <label className="block text-xs font-medium mb-1">Indiv. Fee ($)</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={perItemFee}
            onChange={(e) => setPerItemFee(Number(e.target.value) || 0)}
            className="w-full rounded-md border px-2.5 py-1.5 text-sm tabular-nums bg-transparent"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        <div className="w-28">
          <label className="block text-xs font-medium mb-1">Est. Ship ($)</label>
          <input
            type="number"
            min={0}
            step="0.5"
            value={shippingEstimate}
            onChange={(e) => setShippingEstimate(Number(e.target.value) || 0)}
            className="w-full rounded-md border px-2.5 py-1.5 text-sm tabular-nums bg-transparent"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        <div className="w-24">
          <label className="block text-xs font-medium mb-1">Markup %</label>
          <input
            type="number"
            min={0}
            value={markupPct}
            onChange={(e) => setMarkupPct(Number(e.target.value) || 0)}
            className="w-full rounded-md border px-2.5 py-1.5 text-sm tabular-nums bg-transparent"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
        <button
          type="button"
          onClick={fetchProducts}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white cursor-pointer disabled:opacity-60 h-9"
          style={{ background: "var(--primary)" }}
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
          <span>Search</span>
        </button>
      </div>

      {notice && (
        <div
          className="rounded-md border p-3 mb-4 text-xs"
          style={{ background: "var(--demo-soft)", borderColor: "var(--border)", color: "var(--text)" }}
        >
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 mb-4 text-xs text-red-600">
          {error}
        </div>
      )}

      <section
        className="rounded-lg border p-4 shadow-xs overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {products.length} products · Source:{" "}
            <strong style={{ color: "var(--text)" }}>
              {source === "live" ? "Live CJ API 2.0" : "Sample Catalogue"}
            </strong>
          </div>
        </div>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr
              className="border-b text-left text-xs"
              style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
            >
              <th className="py-2 pr-4 font-semibold">Product</th>
              <th className="py-2 pr-4 font-semibold">Warehouse</th>
              <th className="py-2 pr-4 font-semibold">CJ Cost + Ship</th>
              <th className="py-2 pr-4 font-semibold">Target Price</th>
              <th className="py-2 pr-4 font-semibold">Est. Net Profit</th>
              <th className="py-2 pr-4 font-semibold">Break-Even</th>
              <th className="py-2 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((item) => {
              const ship = item.shippingCost > 0 ? item.shippingCost : shippingEstimate;
              const targetPrice = Number(
                ((item.supplierCost + ship) * (1 + markupPct / 100)).toFixed(2)
              );
              const calc = calculateIndividualSellerProfit({
                sellingPrice: targetPrice,
                quantity: 1,
                amazonReferralFeePercent: referralPct,
                individualPerItemFee: perItemFee,
                cjProductCost: item.supplierCost,
                cjShippingCost: ship,
                additionalCosts: 0,
                exchangeRate: 1,
              });
              return (
                <tr
                  key={item.pid || item.sku}
                  className="border-b last:border-0"
                  style={{ borderColor: "var(--border)" }}
                >
                  <td className="py-3 pr-4">
                    <div className="font-medium text-xs">{item.title}</div>
                    <div className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                      {item.sku} · {item.availableStock} in stock · {item.deliveryDays}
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
                  <td className="py-3 pr-4 tabular-nums text-xs">
                    ${(item.supplierCost + ship).toFixed(2)}
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-xs">${targetPrice.toFixed(2)}</td>
                  <td className="py-3 pr-4 tabular-nums text-xs font-medium">
                    <span className={calc.isNegativeMargin ? "text-red-600 inline-flex items-center gap-1" : ""}>
                      {calc.isNegativeMargin && <AlertTriangle className="h-3.5 w-3.5" />}
                      ${calc.netProfit.toFixed(2)} ({calc.marginPercent}%)
                    </span>
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-xs" style={{ color: "var(--text-muted)" }}>
                    ${calc.breakEvenSellingPrice.toFixed(2)}
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/orders?sku=${encodeURIComponent(item.sku)}`}
                      className="inline-flex rounded-md px-3 py-1 text-xs font-medium text-white"
                      style={{ background: "var(--primary)" }}
                    >
                      Use in Order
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
