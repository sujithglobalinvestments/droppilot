import { describe, it, expect } from "vitest";
import { getMarketplaceAdapter, getSupplierAdapter } from "./factory";

describe("integration adapters", () => {
  it("returns working Demo CJ adapter and Amazon Individual manual adapter", async () => {
    const cj = getSupplierAdapter("DEMO");
    const amz = getMarketplaceAdapter();

    const cjConn = await cj.testConnection();
    const amzConn = await amz.testConnection();
    expect(cjConn.connected).toBe(true);
    expect(cjConn.mode).toBe("DEMO");
    expect(amzConn.connected).toBe(true);
    expect(amzConn.provider).toBe("AMAZON_INDIVIDUAL");
    expect(amzConn.message).toContain("Amazon Individual Mode");

    const usProducts = await cj.searchProducts("", true);
    expect(usProducts.length).toBe(2);
    expect(usProducts.every((p) => p.warehouse === "US")).toBe(true);
  });

  it("refuses to simulate live CJ operations in PRODUCTION mode without credentials", () => {
    expect(() => getSupplierAdapter("PRODUCTION", null)).toThrow(
      /PRODUCTION mode requires configured CJdropshipping API credentials/
    );
  });

  it("blocks draft order creation when shipping address is missing", async () => {
    const cj = getSupplierAdapter("DEMO");
    await expect(
      cj.createDraftOrder({
        idempotencyKey: "order-123",
        sku: "DP-CJ-LAMP-01",
        quantity: 1,
        hasShippingAddress: false,
      })
    ).rejects.toThrow(/shipping address/);
  });
});
