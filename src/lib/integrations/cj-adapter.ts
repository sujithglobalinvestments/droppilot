import type {
  ConnectionStatusResult,
  SupplierAdapter,
  SupplierProductSummary,
} from "./types";

export const CJ_API_BASE_URL = "https://developers.cjdropshipping.com/api2.0/v1";

export interface CjCredentials {
  apiKey: string;
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpiresAt?: string;
}

interface CjTokenCache {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

interface CjApiResponse<T> {
  result?: boolean;
  code?: number;
  message?: string;
  requestId?: string;
  data?: T;
}

export function isLiveCjSubmissionEnabled(): boolean {
  return process.env.ENABLE_LIVE_CJ_SUBMISSION === "true";
}

export function isCjSandboxMode(): boolean {
  return process.env.CJ_SANDBOX_MODE !== "false";
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  retries = 2
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { ...init, cache: "no-store" });
      if (res.status === 429 || (res.status >= 500 && res.status < 600)) {
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }
      }
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Network error contacting CJ API.");
}

export class CjLiveAdapter implements SupplierAdapter {
  readonly mode = "PRODUCTION" as const;
  private tokenCache: CjTokenCache | null = null;
  private lastRequestId: string | undefined;

  constructor(private readonly credentials: CjCredentials) {
    if (!credentials.apiKey || credentials.apiKey.trim().length < 8) {
      throw new Error("CJdropshipping API key is required.");
    }
    if (credentials.accessToken && credentials.accessTokenExpiresAt) {
      const parsedExpiry = Date.parse(credentials.accessTokenExpiresAt);
      if (!Number.isNaN(parsedExpiry)) {
        this.tokenCache = {
          accessToken: credentials.accessToken,
          refreshToken: credentials.refreshToken,
          expiresAt: parsedExpiry,
        };
      }
    }
  }

  getLastRequestId(): string | undefined {
    return this.lastRequestId;
  }

  getTokenExpiryIso(): string | null {
    return this.tokenCache ? new Date(this.tokenCache.expiresAt).toISOString() : null;
  }

  private async refreshAccessToken(refreshToken: string): Promise<string | null> {
    const res = await fetchWithRetry(`${CJ_API_BASE_URL}/authentication/refreshAccessToken`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    const payload = (await res.json().catch(() => null)) as CjApiResponse<{
      accessToken?: string;
      refreshToken?: string;
      accessTokenExpiryDate?: string;
    }> | null;

    if (payload?.requestId) {
      this.lastRequestId = payload.requestId;
    }

    if (!res.ok || !payload?.result || !payload.data?.accessToken) {
      return null;
    }

    const now = Date.now();
    const expiryMs = payload.data.accessTokenExpiryDate
      ? Date.parse(payload.data.accessTokenExpiryDate)
      : now + 1000 * 60 * 60 * 24;

    this.tokenCache = {
      accessToken: payload.data.accessToken,
      refreshToken: payload.data.refreshToken ?? refreshToken,
      expiresAt: Number.isNaN(expiryMs) ? now + 1000 * 60 * 60 * 24 : expiryMs,
    };

    return this.tokenCache.accessToken;
  }

  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.tokenCache && this.tokenCache.expiresAt > now + 60_000) {
      return this.tokenCache.accessToken;
    }

    if (this.tokenCache?.refreshToken) {
      const refreshed = await this.refreshAccessToken(this.tokenCache.refreshToken);
      if (refreshed) return refreshed;
    }

    const res = await fetchWithRetry(`${CJ_API_BASE_URL}/authentication/getAccessToken`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: this.credentials.apiKey.trim() }),
    });

    const payload = (await res.json().catch(() => null)) as CjApiResponse<{
      accessToken?: string;
      refreshToken?: string;
      accessTokenExpiryDate?: string;
    }> | null;

    if (payload?.requestId) {
      this.lastRequestId = payload.requestId;
    }

    if (!res.ok || !payload?.result || !payload.data?.accessToken) {
      const reason = payload?.message || `HTTP ${res.status}`;
      throw new Error(`CJ authentication failed: ${reason}`);
    }

    const expiryMs = payload.data.accessTokenExpiryDate
      ? Date.parse(payload.data.accessTokenExpiryDate)
      : now + 1000 * 60 * 60 * 24;

    this.tokenCache = {
      accessToken: payload.data.accessToken,
      refreshToken: payload.data.refreshToken,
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
        message: "Connected to CJdropshipping API 2.0 (access token verified).",
        checkedAt: new Date().toISOString(),
        requestId: this.lastRequestId,
        expiresAt: this.getTokenExpiryIso(),
      };
    } catch (error) {
      return {
        connected: false,
        mode: "PRODUCTION",
        provider: "CJDROPSHIPPING",
        message:
          error instanceof Error ? error.message : "Failed to connect to CJdropshipping API 2.0.",
        checkedAt: new Date().toISOString(),
        requestId: this.lastRequestId,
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

    const res = await fetchWithRetry(`${CJ_API_BASE_URL}/product/list?${params.toString()}`, {
      headers: { "CJ-Access-Token": token },
    });

    const payload = (await res.json().catch(() => null)) as CjApiResponse<{
      list?: Array<{
        pid?: string;
        productSku?: string;
        productNameEn?: string;
        sellPrice?: string | number;
        warehouseInventoryNum?: number;
        countryCode?: string;
      }>;
    }> | null;

    if (payload?.requestId) {
      this.lastRequestId = payload.requestId;
    }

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
    const res = await fetchWithRetry(
      `${CJ_API_BASE_URL}/product/stock/queryBySku?${params.toString()}`,
      {
        headers: { "CJ-Access-Token": token },
      }
    );

    const payload = (await res.json().catch(() => null)) as CjApiResponse<
      Array<{ storageNum?: number }>
    > | null;

    if (payload?.requestId) {
      this.lastRequestId = payload.requestId;
    }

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
        "Cannot create CJ order without recipient shipping details entered manually from Seller Central."
      );
    }
    if (isCjSandboxMode() || !isLiveCjSubmissionEnabled()) {
      return {
        supplierRef: `CJ-SANDBOX-${params.idempotencyKey.slice(-8).toUpperCase()}`,
        status: "DRAFT_UNPAID",
      };
    }
    throw new Error(
      "Live CJ Create Order V3 requires full verified recipient address and explicit operational approval."
    );
  }
}
