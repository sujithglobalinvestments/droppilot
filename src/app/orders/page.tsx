"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Plus, Copy, Check, Trash2, X } from "lucide-react";

type OrderWorkflowStatus =
  | "NEW"
  | "MANUAL_REVIEW"
  | "PRODUCT_MAPPING_REQUIRED"
  | "STOCK_CHECK"
  | "SHIPPING_COST_CHECK"
  | "PROFITABILITY_CHECK"
  | "READY_FOR_CJ"
  | "CJ_ORDER_CREATED"
  | "AWAITING_PAYMENT"
  | "CJ_PAID"
  | "CJ_PROCESSING"
  | "CJ_SHIPPED"
  | "TRACKING_AVAILABLE"
  | "AMAZON_MANUAL_SHIPMENT_CONFIRMATION"
  | "DELIVERED"
  | "INSUFFICIENT_STOCK"
  | "CJ_API_ERROR";

interface ManualOrder {
  id: string;
  orderDate: string;
  shipByDate: string;
  asin: string;
  sku: string;
  title: string;
  quantity: number;
  sellingPrice: number;
  cjOrderRef?: string;
  cjSku?: string;
  estProfit: string;
  status: OrderWorkflowStatus;
  carrier?: string;
  service?: string;
  trackingNumber?: string;
  shipFrom?: string;
  hasTempPii: boolean;
}

const INITIAL_ORDERS: ManualOrder[] = [
  {
    id: "114-8392014-5521098",
    orderDate: "2026-12-21",
    shipByDate: "2026-12-23",
    asin: "B09EXAMPLE1",
    sku: "DP-CJ-LAMP-01",
    title: "LED Desk Lamp",
    quantity: 1,
    sellingPrice: 39.99,
    cjSku: "CJLT123456",
    estProfit: "$13.21 (33%)",
    status: "READY_FOR_CJ",
    hasTempPii: true,
  },
  {
    id: "114-4410982-1198431",
    orderDate: "2026-12-20",
    shipByDate: "2026-12-22",
    asin: "B09EXAMPLE2",
    sku: "DP-CJ-MUG-04",
    title: "Insulated Travel Mug",
    quantity: 1,
    sellingPrice: 28.5,
    cjSku: "CJMG456789",
    cjOrderRef: "CJ-SANDBOX-4410982",
    estProfit: "$8.81 (31%)",
    status: "AWAITING_PAYMENT",
    hasTempPii: true,
  },
  {
    id: "114-7712900-8834219",
    orderDate: "2026-12-18",
    shipByDate: "2026-12-20",
    asin: "B09EXAMPLE3",
    sku: "DP-CJ-STAND-09",
    title: "Aluminum Laptop Stand",
    quantity: 1,
    sellingPrice: 44.0,
    cjSku: "CJST789012",
    cjOrderRef: "CJ-SANDBOX-7712900",
    estProfit: "$12.51 (28%)",
    status: "AMAZON_MANUAL_SHIPMENT_CONFIRMATION",
    carrier: "USPS",
    service: "Ground Advantage",
    trackingNumber: "9400111899223847123456",
    shipFrom: "US Warehouse (NJ)",
    hasTempPii: false,
  },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<ManualOrder[]>(INITIAL_ORDERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Manual entry form state
  const [orderId, setOrderId] = useState("");
  const [orderDate, setOrderDate] = useState("2026-12-22");
  const [shipByDate, setShipByDate] = useState("2026-12-24");
  const [asin, setAsin] = useState("");
  const [sku, setSku] = useState("");
  const [title, setTitle] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [sellingPrice, setSellingPrice] = useState("");
  const [cjSku, setCjSku] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [postalCode, setPostalCode] = useState("");

  function handleCreateSandboxDraft(id: string) {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id && o.status === "READY_FOR_CJ"
          ? {
            ...o,
            status: "AWAITING_PAYMENT",
            cjOrderRef: `CJ-SANDBOX-${id.slice(-7)}`,
          }
          : o
      )
    );
  }

  function handlePurgeTempPii(id: string) {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, hasTempPii: false } : o))
    );
  }

  async function handleCopyShipment(order: ManualOrder) {
    const text = [
      `Amazon Order ID: ${order.id}`,
      `Carrier: ${order.carrier ?? "N/A"}`,
      `Service: ${order.service ?? "N/A"}`,
      `Tracking Number: ${order.trackingNumber ?? "N/A"}`,
      `Ship From: ${order.shipFrom ?? "N/A"}`,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleAddOrder(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const trimmedId = orderId.trim();
    if (!trimmedId || !sku.trim() || !title.trim()) {
      setFormError("Amazon Order ID, Seller SKU, and Product Title are required.");
      return;
    }
    if (orders.some((o) => o.id === trimmedId)) {
      setFormError(`Duplicate Amazon Order ID "${trimmedId}" is not allowed.`);
      return;
    }
    const priceNum = Number(sellingPrice || 0);
    const newOrder: ManualOrder = {
      id: trimmedId,
      orderDate,
      shipByDate,
      asin: asin.trim() || "MANUAL",
      sku: sku.trim(),
      title: title.trim(),
      quantity: Math.max(1, Number(quantity || 1)),
      sellingPrice: priceNum,
      cjSku: cjSku.trim() || undefined,
      estProfit: priceNum > 0 ? `$${(priceNum * 0.25).toFixed(2)} (est.)` : "—",
      status: cjSku.trim() ? "READY_FOR_CJ" : "PRODUCT_MAPPING_REQUIRED",
      hasTempPii: Boolean(recipientName.trim() || address.trim()),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setShowAddModal(false);
    setOrderId("");
    setAsin("");
    setSku("");
    setTitle("");
    setQuantity(1);
    setSellingPrice("");
    setCjSku("");
    setRecipientName("");
    setAddress("");
    setCity("");
    setStateCode("");
    setPostalCode("");
  }

  return (
    <AppShell title="Manual Orders & CJ Fulfilment">
      <div
        className="rounded-lg border p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        <div>
          <strong style={{ color: "var(--text)" }}>Amazon Individual Mode:</strong> Enter orders
          manually from Seller Central &gt; Orders &gt; Manage Orders. Live CJ submission is{" "}
          <strong style={{ color: "var(--text)" }}>disabled by default</strong> (
          <code>CJ_SANDBOX_MODE=true</code>, <code>ENABLE_LIVE_CJ_SUBMISSION=false</code>).
          Create Order V3 creates unpaid drafts only.
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setShowAddModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white shrink-0 cursor-pointer"
          style={{ background: "var(--primary)" }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Manual Order Entry</span>
        </button>
      </div>

      <section
        className="rounded-lg border p-4 shadow-xs overflow-x-auto"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-left text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              <th className="py-2 pr-4 font-semibold">Amazon Order</th>
              <th className="py-2 pr-4 font-semibold">Product / SKU</th>
              <th className="py-2 pr-4 font-semibold">CJ Ref</th>
              <th className="py-2 pr-4 font-semibold">Est. Profit</th>
              <th className="py-2 pr-4 font-semibold">Status / Tracking</th>
              <th className="py-2 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                <td className="py-3 pr-4">
                  <div className="font-mono text-xs">{order.id}</div>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Ship by: {order.shipByDate}
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <div className="text-xs font-medium">{order.title}</div>
                  <div className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                    {order.sku} · Qty {order.quantity}
                  </div>
                </td>
                <td className="py-3 pr-4 font-mono text-xs" style={{ color: "var(--text-muted)" }}>
                  {order.cjOrderRef || "—"}
                </td>
                <td className="py-3 pr-4 text-xs tabular-nums">{order.estProfit}</td>
                <td className="py-3 pr-4">
                  <span
                    className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={
                      order.status === "AMAZON_MANUAL_SHIPMENT_CONFIRMATION" || order.status === "DELIVERED"
                        ? { background: "var(--success-soft)", color: "var(--success)" }
                        : order.status === "READY_FOR_CJ" || order.status === "AWAITING_PAYMENT"
                          ? { background: "var(--demo-soft)", color: "var(--demo)" }
                          : { background: "var(--warning-soft)", color: "var(--warning)" }
                    }
                  >
                    {order.status.replaceAll("_", " ")}
                  </span>
                  {order.trackingNumber && (
                    <div className="font-mono text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                      {order.carrier}: {order.trackingNumber}
                    </div>
                  )}
                </td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {order.status === "READY_FOR_CJ" && (
                      <button
                        type="button"
                        onClick={() => handleCreateSandboxDraft(order.id)}
                        className="rounded-md px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
                        style={{ background: "var(--primary)" }}
                      >
                        Create CJ Draft (Sandbox)
                      </button>
                    )}
                    {order.trackingNumber && (
                      <button
                        type="button"
                        onClick={() => handleCopyShipment(order)}
                        className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer"
                        style={{ borderColor: "var(--border)" }}
                      >
                        {copiedId === order.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedId === order.id ? "Copied" : "Copy Shipment Details"}</span>
                      </button>
                    )}
                    {order.hasTempPii && (
                      <button
                        type="button"
                        title="Delete temporary customer shipping PII"
                        onClick={() => handlePurgeTempPii(order.id)}
                        className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-red-600 cursor-pointer"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Purge PII</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div
            className="w-full max-w-lg rounded-lg border p-5 shadow-lg my-8"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Manual Amazon Order Entry</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddOrder} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Amazon Order ID *</label>
                  <input
                    required
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="114-1234567-1234567"
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent font-mono"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Seller SKU *</label>
                  <input
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="DP-CJ-LAMP-01"
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent font-mono"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Order Date</label>
                  <input
                    type="date"
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Ship-By Date</label>
                  <input
                    type="date"
                    value={shipByDate}
                    onChange={(e) => setShipByDate(e.target.value)}
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Product Title *</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="LED Desk Lamp"
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">ASIN</label>
                  <input
                    value={asin}
                    onChange={(e) => setAsin(e.target.value)}
                    placeholder="B09..."
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent font-mono"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">CJ SKU Mapping</label>
                  <input
                    value={cjSku}
                    onChange={(e) => setCjSku(e.target.value)}
                    placeholder="CJLT123456"
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent font-mono"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Selling Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="39.99"
                    className="w-full rounded-md border px-2.5 py-1.5 bg-transparent"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
              </div>

              <div className="border-t pt-3 mt-2" style={{ borderColor: "var(--border)" }}>
                <div className="font-semibold mb-2">Temporary Recipient Shipping Details (Sandbox / Dummy Only)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Recipient Name"
                    className="rounded-md border px-2.5 py-1.5 bg-transparent sm:col-span-2"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street Address"
                    className="rounded-md border px-2.5 py-1.5 bg-transparent sm:col-span-2"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="rounded-md border px-2.5 py-1.5 bg-transparent"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={stateCode}
                      onChange={(e) => setStateCode(e.target.value)}
                      placeholder="State"
                      className="rounded-md border px-2.5 py-1.5 bg-transparent"
                      style={{ borderColor: "var(--border)" }}
                    />
                    <input
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="ZIP"
                      className="rounded-md border px-2.5 py-1.5 bg-transparent"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 p-2 text-red-600">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-md border px-3 py-1.5 font-medium cursor-pointer"
                  style={{ borderColor: "var(--border)" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md px-3 py-1.5 font-medium text-white cursor-pointer"
                  style={{ background: "var(--primary)" }}
                >
                  Save Manual Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
