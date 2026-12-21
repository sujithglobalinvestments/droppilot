import type { ConnectionStatusResult, MarketplaceAdapter } from "./types";

const DEFAULT_SP_API_ENDPOINT = "https://sellingpartnerapi-na.amazon.com";
const US_MARKETPLACE_ID = "ATVPDKIKX0DER";
const LWA_TOKEN_URL = "https://api.amazon.com/auth/o2/token";

export interface AmazonSpApiCredentials {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  sellerId?: string;
  marketplaceId?: string;
  endpoint?: string;
}

export class AmazonSpApiLiveAdapter implements MarketplaceAdapter {
  readonly mode = "PRODUCTION" as const;
  private readonly endpoint: string;
  private readonly marketplaceId: string;

  constructor(private readonly credentials: AmazonSpApiCredentials) {
    if (
      !credentials.clientId?.trim() ||
      !credentials.clientSecret?.trim() ||
      !credentials.refreshToken?.trim()
    ) {
      throw new Error(
        "Amazon SP-API requires LWA Client ID, LWA Client Secret, and Refresh Token."
      );
    }
    this.endpoint = (credentials.endpoint || DEFAULT_SP_API_ENDPOINT).replace(/\/$/, "");
    this.marketplaceId = credentials.marketplaceId || US_MARKETPLACE_ID;
  }

  private async getAccessToken(): Promise<string> {
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: this.credentials.refreshToken.trim(),
      client_id: this.credentials.clientId.trim(),
      client_secret: this.credentials.clientSecret.trim(),
    });

    const res = await fetch(LWA_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
    });

    const payload = (await res.json().catch(() => null)) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    } | null;

    if (!res.ok || !payload?.access_token) {
      const reason =
        payload?.error_description || payload?.error || `HTTP ${res.status}`;
      throw new Error(`Amazon LWA token exchange failed: ${reason}`);
    }

    return payload.access_token;
  }

  async testConnection(): Promise<ConnectionStatusResult> {
    try {
      const accessToken = await this.getAccessToken();
      const res = await fetch(
        `${this.endpoint}/sellers/v1/marketplaceParticipations`,
        {
          headers: {
            "x-amz-access-token": accessToken,
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return {
          connected: false,
          mode: "PRODUCTION",
          provider: "AMAZON_SP_API",
          message: `LWA token OK, but SP-API returned HTTP ${res.status}. ${text.slice(0, 180)}`.trim(),
          checkedAt: new Date().toISOString(),
        };
      }

      const data = (await res.json().catch(() => null)) as {
        payload?: Array<{ marketplace?: { id?: string; name?: string } }>;
      } | null;

      const hasUsMarketplace = Boolean(
        data?.payload?.some((entry) => entry.marketplace?.id === this.marketplaceId)
      );

      return {
        connected: true,
        mode: "PRODUCTION",
        provider: "AMAZON_SP_API",
        message: hasUsMarketplace
          ? `Connected to Amazon USA Seller Central (${this.marketplaceId}).`
          : "Connected to Amazon SP-API (LWA verified; verify USA marketplace participation).",
        checkedAt: new Date().toISOString(),
        piiApproved: false,
      };
    } catch (error) {
      return {
        connected: false,
        mode: "PRODUCTION",
        provider: "AMAZON_SP_API",
        message:
          error instanceof Error ? error.message : "Failed to connect to Amazon SP-API.",
        checkedAt: new Date().toISOString(),
      };
    }
  }

  async updateInventory(amazonSku: string, quantity: number) {
    if (!this.credentials.sellerId) {
      return {
        accepted: false,
        message: "Seller ID is required to update Amazon inventory via SP-API.",
      };
    }
    const accessToken = await this.getAccessToken();
    const url = `${this.endpoint}/listings/2021-08-01/items/${encodeURIComponent(
      this.credentials.sellerId
    )}/${encodeURIComponent(amazonSku)}?marketplaceIds=${encodeURIComponent(
      this.marketplaceId
    )}`;

    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        "x-amz-access-token": accessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productType: "PRODUCT",
        patches: [
          {
            op: "replace",
            path: "/attributes/fulfillment_availability",
            value: [
              {
                fulfillment_channel_code: "DEFAULT",
                quantity: Math.max(0, Math.floor(quantity)),
              },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        accepted: false,
        message: `SP-API inventory update failed (HTTP ${res.status}): ${text.slice(0, 180)}`,
      };
    }

    return {
      accepted: true,
      message: `Updated ${amazonSku} inventory to ${quantity} on Amazon USA.`,
    };
  }

  async submitTracking(params: {
    amazonOrderId: string;
    carrier: string;
    trackingNumber: string;
  }) {
    const accessToken = await this.getAccessToken();
    const url = `${this.endpoint}/orders/v0/orders/${encodeURIComponent(
      params.amazonOrderId
    )}/shipmentConfirmation`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "x-amz-access-token": accessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        marketplaceId: this.marketplaceId,
        packageDetail: {
          packageReferenceId: "1",
          carrierCode: params.carrier,
          trackingNumber: params.trackingNumber,
          shipDate: new Date().toISOString(),
          orderItems: [],
        },
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        accepted: false,
        message: `SP-API shipment confirmation failed (HTTP ${res.status}): ${text.slice(0, 180)}`,
      };
    }

    return {
      accepted: true,
      message: `Submitted tracking ${params.trackingNumber} (${params.carrier}) for ${params.amazonOrderId}.`,
    };
  }
}

