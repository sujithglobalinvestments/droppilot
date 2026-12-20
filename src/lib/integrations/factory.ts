import { DemoMarketplaceAdapter, DemoSupplierAdapter } from "./demo-adapters";
import type { IntegrationMode, MarketplaceAdapter, SupplierAdapter } from "./types";

export function getSupplierAdapter(mode: IntegrationMode, hasLiveCredentials = false): SupplierAdapter {
  if (mode === "DEMO") {
    return new DemoSupplierAdapter();
  }
  if (!hasLiveCredentials) {
    throw new Error(
      "PRODUCTION mode requires configured CJdropshipping API credentials. Refusing to simulate a live supplier connection."
    );
  }
  throw new Error("Live CJdropshipping adapter requires verified API credentials in .env.");
}

export function getMarketplaceAdapter(mode: IntegrationMode, hasLiveCredentials = false): MarketplaceAdapter {
  if (mode === "DEMO") {
    return new DemoMarketplaceAdapter();
  }
  if (!hasLiveCredentials) {
    throw new Error(
      "PRODUCTION mode requires configured Amazon SP-API (USA) LWA credentials. Refusing to simulate a live marketplace connection."
    );
  }
  throw new Error("Live Amazon SP-API adapter requires verified LWA credentials in .env.");
}

