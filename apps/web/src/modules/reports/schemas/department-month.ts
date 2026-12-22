import { z } from "zod";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const rows = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);

/** Where a row belongs: received in the month, repackaged and received again, or received earlier and still in stock when it started. */
export const monthSections = { received: 0, reworked: 1, earlier: 2 } as const;

const monthRow = z.object({
  section: z.union([z.literal(0), z.literal(1), z.literal(2)]), productId: z.string(), productName: text, packingStyle: text,
  packsPerShipper: z.number().nullish().transform((value) => value ?? null), batches: z.number(), packs: z.number(),
  loaded: rows(z.object({ customerId: z.string(), packs: z.number() })), otherChanges: z.number(), warehouse: z.number(),
});
export type MonthRow = z.output<typeof monthRow>;

const department = z.object({ departmentId: text, departmentName: text, firstReceivedAt: text, lastReceivedAt: text,
  loadings: rows(z.object({ customerId: z.string(), firstLoadedAt: z.string(), lastLoadedAt: z.string() })), rows: rows(monthRow) });
export type DepartmentMonth = z.output<typeof department>;

const customer = z.object({ id: z.string(), name: text });
export type ReportCustomer = z.output<typeof customer>;

/** The finished goods department's monthly report, one part per production department. Quantities are packs. */
export const departmentMonthSchema = z.object({ year: z.number(), month: z.number(), departmentId: z.string().nullish(), departmentName: z.string().nullish(), generatedAt: z.string(),
  unconvertedTransfers: z.number(), customers: rows(customer), departments: rows(department) });
