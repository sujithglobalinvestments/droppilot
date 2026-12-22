import { z } from "zod";

export const INDIVIDUAL_PER_ITEM_FEE_USD = 0.99;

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

export const individualProfitInputSchema = z.object({
  sellingPrice: z.number().nonnegative(),
  quantity: z.number().int().positive().default(1),
  amazonReferralFeePercent: z.number().min(0).max(100),
  individualPerItemFee: z.number().nonnegative().default(INDIVIDUAL_PER_ITEM_FEE_USD),
  cjProductCost: z.number().nonnegative(),
  cjShippingCost: z.number().nonnegative(),
  additionalCosts: z.number().nonnegative().default(0),
  exchangeRate: z.number().positive().default(1),
});

export type IndividualProfitInput = z.infer<typeof individualProfitInputSchema>;

export function calculateIndividualSellerProfit(input: IndividualProfitInput) {
  const parsed = individualProfitInputSchema.parse(input);
  const grossRevenue = parsed.sellingPrice * parsed.quantity;
  const referralFees = (grossRevenue * parsed.amazonReferralFeePercent) / 100;
  const individualFees = parsed.individualPerItemFee * parsed.quantity;
  const totalAmazonFees = referralFees + individualFees;
  const supplierProductTotal = parsed.cjProductCost * parsed.quantity * parsed.exchangeRate;
  const supplierShippingTotal = parsed.cjShippingCost * parsed.exchangeRate;
  const totalSupplierCosts = supplierProductTotal + supplierShippingTotal;
  const additionalTotal = parsed.additionalCosts * parsed.exchangeRate;

  const netProfit = grossRevenue - totalAmazonFees - totalSupplierCosts - additionalTotal;
  const marginPercent = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

  const feeFactor = 1 - parsed.amazonReferralFeePercent / 100;
  const totalFixedCosts =
    individualFees + totalSupplierCosts + additionalTotal;
  const breakEvenTotal = feeFactor > 0 ? totalFixedCosts / feeFactor : 0;
  const breakEvenSellingPrice = breakEvenTotal / parsed.quantity;

  return {
    grossRevenue: Number(grossRevenue.toFixed(2)),
    referralFees: Number(referralFees.toFixed(2)),
    individualFees: Number(individualFees.toFixed(2)),
    totalAmazonFees: Number(totalAmazonFees.toFixed(2)),
    totalSupplierCosts: Number(totalSupplierCosts.toFixed(2)),
    additionalCosts: Number(additionalTotal.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    marginPercent: Number(marginPercent.toFixed(2)),
    breakEvenSellingPrice: Number(breakEvenSellingPrice.toFixed(2)),
    isNegativeMargin: netProfit < 0,
  };
}

export function calculateSafeStock(supplierStock: number, safetyBuffer: number): number {
  if (supplierStock <= 0) return 0;
  return Math.max(0, supplierStock - Math.max(0, safetyBuffer));
}
