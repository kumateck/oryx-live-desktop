/** Invented figures in the shape the server sends, worked out by hand: starch is used at 1 kg a day and costs 12.50 a kg. */
const starch = { kind: 0, itemId: "m1", code: "RM-1", name: "Starch", packingStyle: null, departmentId: "d1", departmentName: "Tablets", warehouseId: "w1", warehouseName: "Tablet store", issuedToProduction: false, retest: false, unit: "mg", unitCost: 0.0000125, notCosted: null };
const use = { usedInPeriod: 184_000_000, useDays: 184, usePer30Days: 30_000_000 };
const none = { usedInPeriod: null, useDays: null, usePer30Days: null, leftQuantity: null, leftValue: null };
export const expiryRiskSample = {
  generatedAt: "2026-07-01T08:00:00Z", asOf: "2026-07-01", months: 12, useMonths: 6, kind: null, departmentId: null, departmentName: null, warehouseId: null, warehouseName: null, currency: "USD",
  groups: [
    { group: 0, batches: 1, value: 62.5, notCosted: 0, leftValue: 62.5, leftNotCosted: 0, notEstimated: 0, notEstimatedValue: 0 },
    { group: 1, batches: 2, value: 1250, notCosted: 1, leftValue: 500, leftNotCosted: 0, notEstimated: 1, notEstimatedValue: null },
    { group: 2, batches: 1, value: null, notCosted: 1, leftValue: null, leftNotCosted: 1, notEstimated: 0, notEstimatedValue: 0 },
    { group: 3, batches: 0, value: 0, notCosted: 0, leftValue: 0, leftNotCosted: 0, notEstimated: 0, notEstimatedValue: 0 },
    { group: 4, batches: 0, value: 0, notCosted: 0, leftValue: 0, leftNotCosted: 0, notEstimated: 0, notEstimatedValue: 0 },
  ],
  rows: [
    { ...starch, ...use, group: 0, batchId: "b0", batchNumber: "OLD", expiryDate: "2026-06-21T00:00:00Z", daysLeft: -10, quantity: 5_000_000, value: 62.5, basis: 1, leftQuantity: 5_000_000, leftValue: 62.5 },
    { ...starch, ...use, group: 1, batchId: "b1", batchNumber: "FIRST", expiryDate: "2026-08-30T00:00:00Z", daysLeft: 60, quantity: 100_000_000, value: 1250, basis: 0, leftQuantity: 40_000_000, leftValue: 500 },
    { ...starch, ...none, kind: 1, itemId: "m2", code: "PM-1", name: "Foil", group: 1, batchId: "b2", batchNumber: "UNUSED", expiryDate: "2026-07-31T00:00:00Z", daysLeft: 30, quantity: 20, unit: "pcs", unitCost: null, value: null, notCosted: "No supplier invoice is linked to this batch.", basis: 2 },
    { ...starch, usedInPeriod: 184, useDays: 184, usePer30Days: 30, kind: 2, itemId: "p1", code: "FG-1", name: "Practice tablets", packingStyle: "10 x 10", group: 2, batchId: "b3", batchNumber: "T-001", expiryDate: "2026-11-28T00:00:00Z", daysLeft: 150, warehouseId: "w2", warehouseName: "Goods store",
      quantity: 200, unit: "packs", unitCost: null, value: null, notCosted: "ORYX has no recorded cost for a finished batch.", basis: 0, leftQuantity: 50, leftValue: null },
  ],
  notReleased: [{ ...starch, group: 1, batchId: "b4", batchNumber: "WAITING", expiryDate: "2026-07-21T00:00:00Z", daysLeft: 20, quantity: 10_000_000, value: 125, reason: "Not released by quality control yet" }],
  usePeriods: [{ departmentId: "d1", departmentName: "Tablets", finishedGoods: false, from: "2025-12-29", days: 184, shortened: false, tooShort: false }, { departmentId: "d1", departmentName: "Tablets", finishedGoods: true, from: "2026-03-01", days: 122, shortened: true, tooShort: false }],
  laterBatches: 3, unlimitedMaterials: 1, departments: [{ id: "d1", name: "Tablets", departmentId: null }, { id: "d2", name: "Liquids", departmentId: null }],
  warehouses: [{ id: "w1", name: "Tablet store", departmentId: "d1" }, { id: "w2", name: "Goods store", departmentId: "d1" }, { id: "w3", name: "Liquid store", departmentId: "d2" }],
};
