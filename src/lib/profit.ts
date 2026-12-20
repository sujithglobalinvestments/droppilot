import { z } from "zod";

export const profitInputSchema = z.object({
  sellingPrice: z.number().nonnegative(),
  supplierCost: z.number().nonnegative(),
  shippingCost: z.number().nonnegative(),
  amazonReferralFeePercent: z.number().min(0).max(100),
  otherAmazonFees: z.number().nonnegative().default(0),
  advertisingAllowance: z.number().nonnegative().default(0),
  returnsAllowance: z.number().nonnegative().default(0),
});

export type ProfitInput = z.infer<typeof profitInputSchema>;

export function calculateEstimatedProfit(input: ProfitInput) {
  const parsed = profitInputSchema.parse(input);
  const referralFee = (parsed.sellingPrice * parsed.amazonReferralFeePercent) / 100;
  const totalCost =
    parsed.supplierCost +
    parsed.shippingCost +
    referralFee +
    parsed.otherAmazonFees +
    parsed.advertisingAllowance +
    parsed.returnsAllowance;

  const estimatedProfit = Number((parsed.sellingPrice - totalCost).toFixed(2));
  const marginPercent =
    parsed.sellingPrice > 0
      ? Number(((estimatedProfit / parsed.sellingPrice) * 100).toFixed(2))
      : 0;

  return {
    referralFee: Number(referralFee.toFixed(2)),
    totalCost: Number(totalCost.toFixed(2)),
    estimatedProfit,
    marginPercent,
  };
}

export function calculateSafeStock(supplierStock: number, safetyBuffer: number): number {
  if (supplierStock <= 0) return 0;
  return Math.max(0, supplierStock - Math.max(0, safetyBuffer));
}

