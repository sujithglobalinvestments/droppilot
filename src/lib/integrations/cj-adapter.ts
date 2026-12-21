import type {
  ConnectionStatusResult,
  SupplierAdapter,
  SupplierProductSummary,
} from "./types";

const CJ_BASE_URL = "https://developers.cjdropshipping.com/api2.0/v1";

export interface CjCredentials {
  apiKey: string;
}

interface CjTokenCache {
  accessToken: string;
  expiresAt: number;
}

export class CjLiveAdapter implements SupplierAdapter {
  readonly mode = "PRODUCTION" as const;
  private tokenCache: CjTokenCache | null = null;

  constructor(private readonly credentials: CjCredentials) {
    if (!credentials.apiKey || credentials.apiKey.trim().length < 8) {
      throw new Error("CJdropshipping API key is required.");
    }
  }

  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.tokenCache && this.tokenCache.expiresAt > now + 60_000) {
      return this.tokenCache.accessToken;
    }

    const res = await fetch(`${CJ_BASE_URL}/authentication/getAccessToken`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: this.credentials.apiKey.trim() }),
      cache: "no-store",
    });

    const payload = (await res.json().catch(() => null)) as {
      result?: boolean;
      code?: number;
      message?: string;
      data?: { accessToken?: string; accessTokenExpiryDate?: string };
    } | null;

    if (!res.ok || !payload?.result || !payload.data?.accessToken) {
      const reason = payload?.message || `HTTP ${res.status}`;
      throw new Error(`CJ authentication failed: ${reason}`);
    }

    const expiryMs = payload.data.accessTokenExpiryDate
      ? Date.parse(payload.data.accessTokenExpiryDate)
      : now + 1000 * 60 * 60 * 24;

    this.tokenCache = {
      accessToken: payload.data.accessToken,
      expiresAt: Number.isNaN(expiryMs) ? now + 1000 * 60 * 60 * 24 : expiryMs,
    };
    return this.tokenCache.accessToken;
  }

  async testConnection(): Promise<ConnectionStatusResult> {
    try {
      await this.getAccessToken();
      return {
        connected: true,
        mode: "PRODUCTION",
        provider: "CJDROPSHIPPING",
        message: "Connected to live CJdropshipping API (access token verified).",
        checkedAt: new Date().toISOString(),
      };
    } catch (error) {
      return {
        connected: false,
        mode: "PRODUCTION",
        provider: "CJDROPSHIPPING",
        message:
          error instanceof Error ? error.message : "Failed to connect to CJdropshipping API.",
        checkedAt: new Date().toISOString(),
      };
    }
  }

  async searchProducts(
    query: string,
    usWarehouseOnly = false
  ): Promise<SupplierProductSummary[]> {
    const token = await this.getAccessToken();
    const params = new URLSearchParams({
      pageNum: "1",
      pageSize: "20",
    });
    if (query.trim()) params.set("productNameEn", query.trim());
    if (usWarehouseOnly) params.set("countryCode", "US");

    const res = await fetch(`${CJ_BASE_URL}/product/list?${params.toString()}`, {
      headers: { "CJ-Access-Token": token },
      cache: "no-store",
    });

    const payload = (await res.json().catch(() => null)) as {
      result?: boolean;
      message?: string;
      data?: {
        list?: Array<{
          pid?: string;
          productSku?: string;
          productNameEn?: string;
          sellPrice?: string | number;
          warehouseInventoryNum?: number;
          countryCode?: string;
        }>;
      };
    } | null;

    if (!res.ok || !payload?.result) {
      throw new Error(`CJ product search failed: ${payload?.message || res.status}`);
    }

    return (payload.data?.list ?? []).map((item) => ({
      pid: item.pid ?? "",
      sku: item.productSku ?? item.pid ?? "",
      title: item.productNameEn ?? "Untitled CJ Product",
      warehouse: item.countryCode || (usWarehouseOnly ? "US" : "CN"),
      supplierCost: Number(item.sellPrice ?? 0),
      shippingCost: 0,
      availableStock: Number(item.warehouseInventoryNum ?? 0),
      deliveryDays: usWarehouseOnly ? "3-7 days" : "7-15 days",
    }));
  }

  async getVariantStock(sku: string): Promise<number> {
    const token = await this.getAccessToken();
    const params = new URLSearchParams({ sku });
    const res = await fetch(
      `${CJ_BASE_URL}/product/stock/queryBySku?${params.toString()}`,
      {
        headers: { "CJ-Access-Token": token },
        cache: "no-store",
      }
    );

    const payload = (await res.json().catch(() => null)) as {
      result?: boolean;
      data?: Array<{ storageNum?: number }>;
    } | null;

    if (!res.ok || !payload?.result || !Array.isArray(payload.data)) {
      return 0;
    }

    return payload.data.reduce((sum, row) => sum + Number(row.storageNum ?? 0), 0);
  }

  async createDraftOrder(params: {
    idempotencyKey: string;
    sku: string;
    quantity: number;
    hasShippingAddress: boolean;
  }): Promise<{ supplierRef: string; status: "DRAFT_UNPAID" }> {
    if (!params.hasShippingAddress) {
      throw new Error(
        "Cannot create CJ order without a verified Amazon shipping address (requires RDT)."
      );
    }
    throw new Error(
      "CJ live draft order creation requires full buyer shipping fields (name, address, city, state, zip, phone)."
    );
  }
}

