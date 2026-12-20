"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";

export default function ImportPage() {
  const [title, setTitle] = useState("Minimalist LED Desk Lamp — Adjustable USB-C (US Stock)");
  const [amazonSku, setAmazonSku] = useState("DP-AMZ-LAMP-01");
  const [sellingPrice, setSellingPrice] = useState("44.99");
  const [safetyBuffer, setSafetyBuffer] = useState("10");
  const [approved, setApproved] = useState(false);

  return (
    <AppShell title="Product Import Preview">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section
          className="lg:col-span-2 rounded-lg border p-5 space-y-4"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <h2 className="text-sm font-semibold">Edit Listing Before Publishing</h2>

          <div>
            <label className="block text-xs font-medium mb-1">Amazon Product Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Amazon Seller SKU</label>
              <input
                type="text"
                value={amazonSku}
                onChange={(e) => setAmazonSku(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm font-mono"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Selling Price ($)</label>
              <input
                type="number"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm tabular-nums"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Safety Buffer</label>
              <input
                type="number"
                value={safetyBuffer}
                onChange={(e) => setSafetyBuffer(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm tabular-nums"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              />
            </div>
          </div>
        </section>

        <section
          className="rounded-lg border p-5 space-y-4"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <h2 className="text-sm font-semibold">Amazon Validation Checklist</h2>
          <ul className="space-y-2 text-xs">
            <li style={{ color: "var(--success)" }}>✓ Title length within Amazon limits</li>
            <li style={{ color: "var(--success)" }}>✓ CJ SKU mapped to Amazon Seller SKU</li>
            <li style={{ color: "var(--warning)" }}>⚠ UPC / GTIN exemption must be verified before live publish</li>
          </ul>

          <button
            type="button"
            onClick={() => setApproved(true)}
            className="w-full rounded-md py-2 text-sm font-medium text-white cursor-pointer"
            style={{ background: "var(--primary)" }}
          >
            {approved ? "Approved (Demo Queue)" : "Approve & Publish Listing"}
          </button>
          {approved && (
            <p className="text-xs" style={{ color: "var(--demo)" }}>
              [DEMO] Listing queued for simulated publish. No live Amazon SP-API call was made.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}

