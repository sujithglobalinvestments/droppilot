import { describe, it, expect, beforeEach } from "vitest";
import { calculateEstimatedProfit, calculateSafeStock } from "./profit";
import { encryptSecret, decryptSecret } from "./crypto";

describe("calculateEstimatedProfit", () => {
  it("computes profit and margin accurately", () => {
    const result = calculateEstimatedProfit({
      sellingPrice: 50,
      supplierCost: 18,
      shippingCost: 7,
      amazonReferralFeePercent: 15,
      otherAmazonFees: 1,
      advertisingAllowance: 2,
      returnsAllowance: 1,
    });
    expect(result.referralFee).toBe(7.5);
    expect(result.totalCost).toBe(36.5);
    expect(result.estimatedProfit).toBe(13.5);
    expect(result.marginPercent).toBe(27);
  });

  it("handles zero selling price safely", () => {
    const result = calculateEstimatedProfit({
      sellingPrice: 0,
      supplierCost: 10,
      shippingCost: 5,
      amazonReferralFeePercent: 15,
      otherAmazonFees: 0,
      advertisingAllowance: 0,
      returnsAllowance: 0,
    });
    expect(result.marginPercent).toBe(0);
    expect(result.estimatedProfit).toBe(-15);
  });
});

describe("calculateSafeStock", () => {
  it("subtracts safety buffer and floors at zero", () => {
    expect(calculateSafeStock(100, 10)).toBe(90);
    expect(calculateSafeStock(5, 10)).toBe(0);
    expect(calculateSafeStock(0, 10)).toBe(0);
  });
});

describe("AES-256-GCM credential encryption", () => {
  beforeEach(() => {
    process.env.ENCRYPTION_KEY = "test-encryption-key-at-least-32-bytes-long";
  });

  it("encrypts and decrypts secrets roundtrip", () => {
    const secret = "Atzr|sample-amazon-refresh-token-123";
    const encrypted = encryptSecret(secret);
    expect(encrypted.encryptedSecret).not.toBe(secret);
    expect(decryptSecret(encrypted)).toBe(secret);
  });
});

