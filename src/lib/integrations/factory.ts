import { AmazonIndividualManualAdapter } from "./amazon-adapter";
import { CjLiveAdapter, type CjCredentials } from "./cj-adapter";
import { DemoSupplierAdapter } from "./demo-adapters";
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
      "PRODUCTION mode requires configured CJdropshipping API credentials."
    );
  }
  return new CjLiveAdapter(cjCredentials);
}

export function getMarketplaceAdapter(): MarketplaceAdapter {
  return new AmazonIndividualManualAdapter();
}
