import { describe, it, expect } from "vitest";
import { getMarketplaceAdapter, getSupplierAdapter } from "./factory";

describe("integration adapters", () => {
  it("returns working Demo adapters in DEMO mode", async () => {
    const cj = getSupplierAdapter("DEMO");
    const amz = getMarketplaceAdapter("DEMO");

    const cjConn = await cj.testConnection();
    const amzConn = await amz.testConnection();
    expect(cjConn.connected).toBe(true);
    expect(cjConn.mode).toBe("DEMO");
    expect(amzConn.connected).toBe(true);
    expect(amzConn.mode).toBe("DEMO");

    const usProducts = await cj.searchProducts("", true);
    expect(usProducts.length).toBe(2);
    expect(usProducts.every((p) => p.warehouse === "US")).toBe(true);
  });

  it("refuses to simulate live operations in PRODUCTION mode without credentials", () => {
    expect(() => getSupplierAdapter("PRODUCTION", false)).toThrow(/Refusing to simulate/);
    expect(() => getMarketplaceAdapter("PRODUCTION", false)).toThrow(/Refusing to simulate/);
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

