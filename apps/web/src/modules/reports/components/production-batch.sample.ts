/** Invented figures in the shape the server sends, worked out by hand. */
const common = {
  generatedAt: "2026-12-01T08:00:00Z", from: "2026-10-01", to: "2026-11-30", departmentId: null, departmentName: null, ownDepartmentOnly: false, productId: null, productName: null,
  departments: [{ id: "d1", name: "Tablets" }, { id: "d2", name: "Liquids" }], products: [{ id: "p1", name: "Practice tablets" }, { id: "p2", name: "Practice syrup" }],
};
const tablets = { productId: "p1", productCode: "FG-1", productName: "Practice tablets", packingStyleId: "s1", packingStyle: "10 × 10", unit: "tab" }, syrup = { productId: "p2", productCode: "FG-2", productName: "Practice syrup", packingStyleId: "s2", packingStyle: "100 ml", unit: "btl" };
const inTablets = { ...tablets, departmentName: "Tablets", halfBatch: false }, inSyrup = { ...syrup, departmentName: "Liquids", halfBatch: false };

const packed = { qualitySamples: 0, retainedSamples: 0, stabilitySamples: 0, countsDisagree: false, outsideLimit: false, reason: null, review: 0, reviewComment: null, rejected: false };
/** 97,000 of 100,000: 2,000 lost before packing and 1,000 in packing. The syrup gave 1,050 of 1,000 bottles. */
export const batchYieldSample = {
  ...common, limit: 2,
  totals: { batches: 3, compared: 2, medianYieldPercent: 101, medianPackingPercent: 98.98, outsideLimit: 2, rejected: 0, notSplit: 1, countsDisagree: 0 },
  months: [{ month: "2026-10-01", batches: 1, compared: 1, medianYieldPercent: 97, outsideLimit: 1 }, { month: "2026-11-01", batches: 2, compared: 1, medianYieldPercent: 105, outsideLimit: 1 }],
  byProduct: [
    { ...syrup, batches: 1, compared: 1, expected: 1000, packed: 1050, difference: 50, yieldPercent: 105, lowestPercent: 105, highestPercent: 105, split: 0, beforePacking: null, inPacking: null, outsideLimit: 1, rejected: 0, rejectedPacked: 0 },
    { ...tablets, batches: 2, compared: 1, expected: 100_000, packed: 97_000, difference: -3000, yieldPercent: 97, lowestPercent: 97, highestPercent: 97, split: 1, beforePacking: -2000, inPacking: -1000, outsideLimit: 1, rejected: 0, rejectedPacked: 0 },
  ],
  rows: [
    { ...inSyrup, ...packed, halfBatch: true, batchId: "b2", batchNumber: "S-1", packedAt: "2026-11-20T09:00:00Z", expected: 1000, bulk: 1, bulkUnits: null, packed: 1050, afterSamples: 1050, loose: null, beforePacking: null, inPacking: null, difference: 50, yieldPercent: 105, packingPercent: null, outsideLimit: true },
    { ...inTablets, ...packed, batchId: "b3", batchNumber: "T-2", packedAt: "2026-11-02T09:00:00Z", expected: null, bulk: 0, bulkUnits: 1000, packed: 900, afterSamples: 900, loose: 0, beforePacking: null, inPacking: -100, difference: null, yieldPercent: null, packingPercent: 90 },
    { ...inTablets, ...packed, batchId: "b1", batchNumber: "T-1", packedAt: "2026-10-05T09:00:00Z", expected: 100_000, bulk: 0, bulkUnits: 98_000, packed: 97_000, qualitySamples: 100, retainedSamples: 200, stabilitySamples: 50, afterSamples: 96_650, loose: 50,
      beforePacking: -2000, inPacking: -1000, difference: -3000, yieldPercent: 97, packingPercent: 98.98, outsideLimit: true, reason: "Spill", review: 2, reviewComment: "Accepted once" },
  ],
};

const plan = { plannedStart: "2026-10-02T00:00:00Z", cancelReason: null };
/** 6,000 planned = 1,900 made + 2,000 overdue + 2,000 not due + 100 below plan. 1,900 ÷ 4,000 = 47.5%. */
export const plannedOutputSample = {
  ...common, asOf: "2026-12-01",
  totals: { batches: 4, packedOnTime: 1, packedLate: 0, overdue: 1, overdueNotStarted: 1, notDue: 1, cancelled: 1, onTimePercent: 50, medianDaysLate: 7, noPlannedQuantity: 1 },
  byProduct: [
    { ...syrup, batches: 3, packed: 1, overdue: 1, notDue: 1, cancelled: 0, notCounted: 0, planned: 6000, made: 1900, missingOverdue: 2000, stillToCome: 2000, missingCancelled: 0, belowPlan: 100, outputPercent: 47.5 },
    { ...tablets, packingStyleId: null, packingStyle: null, unit: null, batches: 1, packed: 0, overdue: 0, notDue: 0, cancelled: 1, notCounted: 1, planned: null, made: null, missingOverdue: null, stillToCome: null, missingCancelled: null, belowPlan: null, outputPercent: null },
  ],
  rows: [
    { ...inSyrup, ...plan, batchId: "b1", batchNumber: "S-1", scheduleCode: "PLAN-1", plannedEnd: "2026-10-05T00:00:00Z", startedAt: "2026-10-02T08:00:00Z", packedAt: "2026-10-05T20:00:00Z", state: 0, daysLate: 0, planned: 2000, made: 1900 },
    { ...inTablets, ...plan, packingStyle: null, unit: null, batchId: "b2", batchNumber: "T-1", scheduleCode: "PLAN-2", plannedEnd: "2026-10-06T00:00:00Z", startedAt: null, packedAt: null, state: 4, daysLate: null, planned: null, made: null, cancelReason: "No material" },
    { ...inSyrup, ...plan, batchId: "b3", batchNumber: "S-2", scheduleCode: "PLAN-3", plannedEnd: "2026-11-24T00:00:00Z", startedAt: null, packedAt: null, state: 2, daysLate: 7, planned: 2000, made: null },
    { ...inSyrup, ...plan, batchId: "b4", batchNumber: "S-3", scheduleCode: "PLAN-4", plannedEnd: "2026-12-04T00:00:00Z", startedAt: null, packedAt: null, state: 3, daysLate: null, planned: 2000, made: null },
  ],
};

const foil = { materialId: "m1", materialCode: "PM-1", materialName: "Foil", unit: "mg", received: 10_000_000, extra: 500_000, total: 10_500_000, used: 9_900_000, rejected: 315_000, sampled: 0, returned: 285_000, notAccounted: 0, usedPercent: 94.29, rejectedPercent: 3 };
const carton = { materialId: "m2", materialCode: "PM-2", materialName: "Carton", unit: "pcs", received: 1000, extra: 0, total: 1000, used: 945, rejected: 20, sampled: 5, returned: 20, notAccounted: 10, usedPercent: 94.5, rejectedPercent: 2 };
const use = { batchId: "b1", batchNumber: "T-1", productCode: "FG-1", productName: "Practice tablets", departmentName: "Tablets", packedAt: "2026-10-05T09:00:00Z" };
/** 10.5 kg of foil = 9.9 used + 0.315 rejected + 0.285 returned. Of 1,000 cartons 10 are missing, and the store issued 1,020. */
export const packagingUseSample = {
  ...common, limit: 2, totals: { batches: 2, batchesWithoutMaterials: 1, lines: 2, overLimit: 1, notAccounted: 1, differsFromStore: 1, notReturned: 2 },
  byMaterial: [{ ...foil, batches: 1, overLimit: 1 }, { ...carton, batches: 1, overLimit: 0 }],
  rows: [
    { ...carton, ...use, overLimit: false, reason: null, required: 1000, issueReason: null, storeIssued: 1020, storeDifference: -20, returnNote: 0, notReturned: 20 },
    { ...foil, ...use, overLimit: true, reason: "Torn roll", required: 9_800_000, issueReason: "Sealed rolls", storeIssued: 10_000_000, storeDifference: 0, returnNote: 200_000, notReturned: 85_000 },
  ],
};

const split = { record: 0, notSplitHours: null };
/** 20 hours = 7 waiting + 7 in progress + 6 around packing, whose start is missing. */
export const batchTimeSample = {
  ...common, totals: { batches: 1, medianHours: 20, waitingPercent: 35, runningPercent: 35, notSplitPercent: 30, incomplete: 1, open: 1 },
  byOperation: [
    { operationId: "o2", operation: "Mixing", steps: 1, split: 1, medianWaitingHours: 4, longestWaitingHours: 4, medianRunningHours: 4, waitingHours: 4, runningHours: 4, notSplitHours: 0, shareOfWaitingPercent: 57.14 },
    { operationId: "o4", operation: "Release", steps: 1, split: 1, medianWaitingHours: 3, longestWaitingHours: 3, medianRunningHours: 1, waitingHours: 3, runningHours: 1, notSplitHours: 0, shareOfWaitingPercent: 42.86 },
    { operationId: "o1", operation: "Dispensing", steps: 1, split: 1, medianWaitingHours: 0, longestWaitingHours: 0, medianRunningHours: 2, waitingHours: 0, runningHours: 2, notSplitHours: 0, shareOfWaitingPercent: 0 },
    { operationId: "o3", operation: "Packing", steps: 1, split: 0, medianWaitingHours: null, longestWaitingHours: null, medianRunningHours: null, waitingHours: 0, runningHours: 0, notSplitHours: 6, shareOfWaitingPercent: 0 },
  ],
  rows: [{
    ...inTablets, batchId: "b1", batchNumber: "T-1", startedAt: "2026-10-01T08:00:00Z", completedAt: "2026-10-02T04:00:00Z", hours: 20, waitingHours: 7, runningHours: 7, notSplitHours: 6, longestWaitBefore: "Mixing", longestWaitHours: 4,
    steps: [
      { ...split, order: 1, operationId: "o1", operation: "Dispensing", startedAt: "2026-10-01T08:00:00Z", completedAt: "2026-10-01T10:00:00Z", waitingHours: 0, runningHours: 2 },
      { ...split, order: 2, operationId: "o2", operation: "Mixing", startedAt: "2026-10-01T14:00:00Z", completedAt: "2026-10-01T18:00:00Z", waitingHours: 4, runningHours: 4 },
      { order: 3, operationId: "o3", operation: "Packing", startedAt: null, completedAt: "2026-10-02T00:00:00Z", record: 1, waitingHours: null, runningHours: null, notSplitHours: 6 },
      { ...split, order: 4, operationId: "o4", operation: "Release", startedAt: "2026-10-02T03:00:00Z", completedAt: "2026-10-02T04:00:00Z", waitingHours: 3, runningHours: 1 },
    ],
  }],
  open: [{ ...inTablets, batchId: "b9", batchNumber: "T-9", startedAt: "2026-11-30T22:00:00Z", step: 2, steps: 4, operation: "Mixing", running: false, since: "2026-12-01T02:00:00Z", hoursInStep: 6, hoursInProduction: 10 }],
};
