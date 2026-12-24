import { z } from "zod";
import { dateText, dayInBooks, ledgerRoot, type LedgerCompany } from "./ledger";
import { addressDay, readChoice } from "./statements";

// The numbers are the server's.
export const traceKind = { sale: 0, batch: 1, document: 2 } as const;
export const traceViews = [{ view: "invoices", label: "Customer invoices", kind: traceKind.sale }, { view: "batches", label: "Batches", kind: traceKind.batch }] as const;
export const readTraceView = (params: URLSearchParams) => traceViews.find((item) => item.view === params.get("view")) ?? traceViews[0];
const address = (page: string, id: string, company: string) => `${ledgerRoot}/${page}/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;
export const tracePath = (id: string, company: string) => address("trace", id, company);
export const recallPath = (id: string, company: string) => address("recall-value", id, company);

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const entryLink = z.object({ id: z.string(), number: maybeNumber });
export type TraceEntryLink = z.infer<typeof entryLink>;
export const traceStartSchema = z.object({ id: z.string(), number: z.string(), name: text, date: text, amount: maybeNumber });
export type TraceStart = z.infer<typeof traceStartSchema>;

const documentFields = { entry: entryLink, date: z.string(), source: maybeNumber, document: text, party: text, dueDate: text, amount: z.number(), owed: maybeNumber,
  settled: z.object({ date: z.string(), amount: z.number(), entries: entryLink.array() }).array() };
const saleSchema = z.object({ ...documentFields, sales: z.number(), cost: z.number(), shared: z.boolean(),
  goods: z.object({ batchId: z.string(), batch: z.string(), item: z.string(), unit: z.string(), quantity: z.number(), sales: z.number(), cost: z.number() }).array() });
export type TraceSale = z.infer<typeof saleSchema>;
const billSchema = z.object({ ...documentFields, forTheseGoods: maybeNumber, batches: z.string().array() });
export type TraceBill = z.infer<typeof billSchema>;
export type TraceDocument = Pick<TraceSale, "settled" | "owed">;
const traceBatchSchema = z.object({ id: z.string(), number: z.string(), item: z.string(), unit: z.string(), quantity: z.number(), cost: z.number(), inProgress: z.boolean(),
  usedIn: z.object({ id: z.string(), number: z.string(), quantity: z.number(), unit: z.string(), cost: z.number() }).array() });
export type TraceBatch = z.infer<typeof traceBatchSchema>;
const traceEntrySchema = z.object({ entry: entryLink, date: z.string(), source: maybeNumber, reference: text, description: z.string(), total: z.number() });
export type TraceEntry = z.infer<typeof traceEntrySchema>;
export const traceSchema = z.object({ id: z.string(), kind: z.number(), number: z.string(), name: text, sales: saleSchema.array(), batches: traceBatchSchema.array(), materials: traceBatchSchema.array(), bills: billSchema.array(), entries: traceEntrySchema.array() });
export type Trace = z.infer<typeof traceSchema>;

const recallPlace = z.object({ place: z.number(), quantity: z.number(), value: z.number(), actualCost: z.number() });
export const recallSchema = z.object({ id: z.string(), number: z.string(), item: z.string(), inStock: z.number(), inProduction: z.number(), sold: z.number(), owed: z.number(),
  batches: z.object({ id: z.string(), number: z.string(), item: z.string(), unit: z.string(), produced: z.boolean(), places: recallPlace.array() }).array(),
  customers: z.object({ partyId: text, name: z.string(), sales: z.number(), owed: z.number(), invoices: saleSchema.array() }).array() });
export type Recall = z.infer<typeof recallSchema>;

const profitAmounts = { sales: z.number(), cost: z.number(), costInBooks: z.number(), profit: z.number(), margin: maybeNumber, lost: z.number() };
export const profitSchema = z.object({ agrees: z.boolean(), total: z.object(profitAmounts), checks: z.object({ role: z.number(), batches: z.number(), withoutBatch: z.number(), ledger: z.number() }).array() });
export type Profit = z.infer<typeof profitSchema>;
export const profitRowSchema = z.object({ batchId: text, batch: text, item: z.string(), unit: z.string(), quantity: z.number(), ...profitAmounts });
export type ProfitRow = z.infer<typeof profitRowSchema>;
export const marginText = (margin: number | null) => margin === null ? "–" : `${margin.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export const profitViews = [{ view: "batch", label: "By batch", by: 0 }, { view: "product", label: "By product", by: 1 }] as const;
export type ProfitView = (typeof profitViews)[number]["view"];
export interface ProfitChoice { from: string; to: string; view: ProfitView }
/** The dates of the profit and loss, so both pages cover the same days for the same address. */
export function readProfitChoice(params: URLSearchParams, company: LedgerCompany, today?: Date): ProfitChoice {
  const { from, to } = readChoice(params, company, today);
  return { from, to, view: profitViews.find((item) => item.view === params.get("view"))?.view ?? "batch" };
}
export const profitParams = (choice: ProfitChoice, company: string) => new URLSearchParams({ company, from: choice.from, to: choice.to, view: choice.view });

/** The day in the address; without one, today or the nearest day of the books. */
export const readDay = (params: URLSearchParams, company: LedgerCompany, today?: Date) => addressDay(params.get("asOf")) ?? dateText(dayInBooks(company, today));
