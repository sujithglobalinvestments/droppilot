import type {
  ConnectionStatusResult,
  MarketplaceAdapter,
  SupplierAdapter,
  SupplierProductSummary,
} from "./types";

const DEMO_PRODUCTS: SupplierProductSummary[] = [
  {
    pid: "CJ-DEMO-1001",
    sku: "DP-CJ-LAMP-01",
    title: "Minimalist LED Desk Lamp (US Stock)",
    warehouse: "US",
    supplierCost: 14.5,
    shippingCost: 6.2,
    availableStock: 84,
    deliveryDays: "3-5 days",
  },
  {
    pid: "CJ-DEMO-1002",
    sku: "DP-CJ-MUG-04",
    title: "Insulated Ceramic Travel Mug 14oz",
    warehouse: "US",
    supplierCost: 8.9,
    shippingCost: 4.8,
    availableStock: 120,
    deliveryDays: "3-6 days",
  },
  {
    pid: "CJ-DEMO-1003",
    sku: "DP-CJ-STAND-09",
    title: "Adjustable Aluminum Laptop Stand",
    warehouse: "CN",
    supplierCost: 11.0,
    shippingCost: 7.5,
    availableStock: 210,
    deliveryDays: "8-14 days",
  },
];

export class DemoSupplierAdapter implements SupplierAdapter {
  readonly mode = "DEMO" as const;

  async testConnection(): Promise<ConnectionStatusResult> {
    return {
      connected: true,
      mode: "DEMO",
      provider: "CJDROPSHIPPING",
      message: "Connected to CJ Demo Adapter (simulated data).",
      checkedAt: new Date().toISOString(),
    };
  }

  async searchProducts(query: string, usWarehouseOnly = false): Promise<SupplierProductSummary[]> {
    const q = query.trim().toLowerCase();
    return DEMO_PRODUCTS.filter((p) => {
      if (usWarehouseOnly && p.warehouse !== "US") return false;
      if (!q) return true;
      return p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }

  async getVariantStock(sku: string): Promise<number> {
    return DEMO_PRODUCTS.find((p) => p.sku === sku)?.availableStock ?? 0;
  }

  async createDraftOrder(params: {
    idempotencyKey: string;
    sku: string;
    quantity: number;
    hasShippingAddress: boolean;
  }): Promise<{ supplierRef: string; status: "DRAFT_UNPAID" }> {
    if (!params.hasShippingAddress) {
      throw new Error("Cannot create supplier draft order without a shipping address.");
    }
    return {
      supplierRef: `DEMO-CJ-${params.idempotencyKey.slice(0, 8)}`,
      status: "DRAFT_UNPAID",
    };
  }
}

export class DemoMarketplaceAdapter implements MarketplaceAdapter {
  readonly mode = "DEMO" as const;

  async testConnection(): Promise<ConnectionStatusResult> {
    return {
      connected: true,
      mode: "DEMO",
      provider: "AMAZON_SP_API",
      message: "Connected to Amazon USA Demo Adapter (simulated data).",
      checkedAt: new Date().toISOString(),
      piiApproved: false,
    };
  }

  async updateInventory(amazonSku: string, quantity: number) {
    return {
      accepted: true,
      message: `[DEMO] Updated ${amazonSku} inventory to ${quantity}.`,
    };
  }

  async submitTracking(params: {
    amazonOrderId: string;
    carrier: string;
    trackingNumber: string;
  }) {
    return {
      accepted: true,
      message: `[DEMO] Submitted tracking ${params.trackingNumber} (${params.carrier}) for ${params.amazonOrderId}.`,
    };
  }
}

