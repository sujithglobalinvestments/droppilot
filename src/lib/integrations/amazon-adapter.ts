import type { ConnectionStatusResult, MarketplaceAdapter } from "./types";

export const AMAZON_INDIVIDUAL_STATUS_LABEL =
  "Amazon Individual Mode — Manual Order Entry";

/**
 * DropPilot Individual Seller Edition.
 * Amazon SP-API, LWA OAuth, refresh tokens, and automated Seller Central
 * synchronization are intentionally disabled for Individual selling plans.
 */
export class AmazonIndividualManualAdapter implements MarketplaceAdapter {
  readonly mode = "PRODUCTION" as const;

  async testConnection(): Promise<ConnectionStatusResult> {
    return {
      connected: true,
      mode: "PRODUCTION",
      provider: "AMAZON_INDIVIDUAL",
      message: AMAZON_INDIVIDUAL_STATUS_LABEL,
      checkedAt: new Date().toISOString(),
    };
  }

  async updateInventory(amazonSku: string, quantity: number) {
    return {
      accepted: false,
      message: `Manual update required in Seller Central for ${amazonSku} (qty: ${Math.max(
        0,
        Math.floor(quantity)
      )}). ${AMAZON_INDIVIDUAL_STATUS_LABEL}.`,
    };
  }

  async submitTracking(params: {
    amazonOrderId: string;
    carrier: string;
    trackingNumber: string;
  }) {
    return {
      accepted: false,
      message: `Confirm shipment manually in Seller Central for order ${params.amazonOrderId} (${params.carrier}: ${params.trackingNumber}).`,
    };
  }
}
