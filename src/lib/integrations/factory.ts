import { AmazonSpApiLiveAdapter, type AmazonSpApiCredentials } from "./amazon-adapter";
import { CjLiveAdapter, type CjCredentials } from "./cj-adapter";
import { DemoMarketplaceAdapter, DemoSupplierAdapter } from "./demo-adapters";
import type { IntegrationMode, MarketplaceAdapter, SupplierAdapter } from "./types";

export function getSupplierAdapter(
  mode: IntegrationMode,
  cjCredentials?: CjCredentials | null
): SupplierAdapter {
  if (mode === "DEMO") {
    return new DemoSupplierAdapter();
  }
  if (!cjCredentials?.apiKey) {
    throw new Error(
      "PRODUCTION mode requires configured CJdropshipping API credentials. Refusing to simulate a live supplier connection."
    );
  }
  return new CjLiveAdapter(cjCredentials);
}

export function getMarketplaceAdapter(
  mode: IntegrationMode,
  amazonCredentials?: AmazonSpApiCredentials | null
): MarketplaceAdapter {
  if (mode === "DEMO") {
    return new DemoMarketplaceAdapter();
  }
  if (
    !amazonCredentials?.clientId ||
    !amazonCredentials?.clientSecret ||
    !amazonCredentials?.refreshToken
  ) {
    throw new Error(
      "PRODUCTION mode requires configured Amazon SP-API (USA) LWA credentials. Refusing to simulate a live marketplace connection."
    );
  }
  return new AmazonSpApiLiveAdapter(amazonCredentials);
}
