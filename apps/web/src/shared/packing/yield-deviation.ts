import { z } from "zod";

export const packingDeviationAccess = {
  status: "CanViewPackingDeviationStatus",
  review: "CanViewQaPackingDeviations",
  approve: "CanApproveQaPackingDeviation",
  reject: "CanRejectQaPackingDeviation",
} as const;

const amount = z.number().finite().nonnegative();
export const packingDeviationSchema = z.object({
  id: z.string().min(1), batchNumber: z.string().nullish(), productName: z.string().nullish(), packingStyle: z.string().nullish(),
  expectedYield: amount.positive(), status: z.enum(["Pending", "Approved", "Rejected"]), comments: z.string().nullish(),
  submission: z.object({
    productionScheduleProductId: z.string(), productionActivityStepId: z.string(), productPackingId: z.string(),
    totalWeightReceived: amount, averageVolumeFilledPerBottle: amount.positive(), yieldTotalQuantityPacked: amount.int().positive(),
    qualityControlAnalyticalSample: amount, retainedSamples: amount, stabilitySamples: amount, totalQuantityPacked: amount,
    percentageVarianceDescription: z.string().trim().min(1),
    materials: z.array(z.object({ materialId: z.string(), packedQuantity: amount, rejectedQuantity: amount, sampledQuantity: amount,
      totalReceivedQuantity: amount, percentageVarianceDescription: z.string().nullish() })),
  }),
});

const varianceFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });

export function formatYieldPercent(percent: number): string {
  if (percent !== 0 && Math.abs(percent) < 0.005) return percent > 0 ? "<+0.01%" : ">-0.01%";
  return `${varianceFormat.format(percent)}%`;
}
