export type IntegrationMode = "DEMO" | "PRODUCTION";

export interface ConnectionStatusResult {
  connected: boolean;
  mode: IntegrationMode;
  provider: "AMAZON_INDIVIDUAL" | "CJDROPSHIPPING";
  message: string;
  checkedAt: string;
  requestId?: string;
  expiresAt?: string | null;
}

export interface SupplierProductSummary {
  pid: string;
  sku: string;
  title: string;
  warehouse: string;
  supplierCost: number;
  shippingCost: number;
  availableStock: number;
  deliveryDays: string;
}

export interface SupplierAdapter {
  readonly mode: IntegrationMode;
  testConnection(): Promise<ConnectionStatusResult>;
  searchProducts(query: string, usWarehouseOnly?: boolean): Promise<SupplierProductSummary[]>;
  getVariantStock(sku: string): Promise<number>;
  createDraftOrder(params: {
    idempotencyKey: string;
    sku: string;
    quantity: number;
    hasShippingAddress: boolean;
  }): Promise<{ supplierRef: string; status: "DRAFT_UNPAID" }>;
}

export interface MarketplaceAdapter {
  readonly mode: IntegrationMode;
  testConnection(): Promise<ConnectionStatusResult>;
  updateInventory(amazonSku: string, quantity: number): Promise<{ accepted: boolean; message: string }>;
  submitTracking(params: {
    amazonOrderId: string;
    carrier: string;
    trackingNumber: string;
  }): Promise<{ accepted: boolean; message: string }>;
}

