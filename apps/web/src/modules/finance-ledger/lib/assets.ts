import { z } from "zod";
import { ruleSetSchema, ruleValuesSchema } from "./asset-rules";
import { ledgerKeys as k, ledgerRoot } from "./ledger";

// The numbers are the server's.
const listed = <const T extends readonly string[]>(names: T) => names.map((label, value) => ({ value: String(value), label }));
const nameOf = (options: readonly { value: string; label: string }[], value: number | null) => options.find((item) => item.value === String(value))?.label ?? "–";
/** The server's number for a chosen value; undefined when none is chosen. */
export const numberFrom = <const T extends readonly number[]>(numbers: T, value: string | number | null | undefined): T[number] | undefined => numbers.find((item) => String(item) === String(value));

export const assetKind = { tangible: 0, intangible: 1, rightOfUse: 2 } as const;
export const assetKinds = listed(["Things, such as buildings and machines", "Rights and software", "Leased things"]);
export const assetKindLabel = (kind: number) => ["Tangible", "Intangible", "Right of use"][kind] ?? "Other";
export const assetKindNumber = (value: string | undefined) => numberFrom([0, 1, 2], value);
export const method = { none: 0, straight: 1, reducing: 2, units: 3 } as const;
export const methods = listed(["Not depreciated, such as land", "Equal parts each month", "A yearly rate of what is left", "By what it makes"]);
export const methodLabel = (value: number) => nameOf(methods, value);
export const methodNumber = (value: string | undefined) => numberFrom([0, 1, 2, 3], value);
export const assetStatus = { waiting: 0, building: 1, inUse: 2, gone: 3, refused: 4 } as const;
export const assetStatuses = listed(["Awaiting approval", "Being built", "In use", "Sold or scrapped", "Rejected"]);
export const assetStatusLabel = (status: number) => nameOf(assetStatuses, status);
export const assetStatusNumber = (value: string | null | undefined) => numberFrom([0, 1, 2, 3, 4], value);
export const requestStatus = { waiting: 0, approved: 1, rejected: 2, reversed: 3 } as const;
export const requestStatusLabel = (status: number) => ["Awaiting approval", "Approved", "Rejected", "Reversed"][status] ?? "Other";
const changeNames = ["Bought", "Taken on", "Cost added", "Put in use", "Life changed", "Revalued", "Written down", "Write-down taken back", "Sold or scrapped", "Moved"] as const;
export const changeLabel = (kind: number) => changeNames[kind] ?? "Other";
export const moveLabel = (kind: number) => ["Bought", "Taken on", "Depreciation", "Revaluation", "Write-down", "Write-down taken back", "Sold or scrapped", "Lease started", "Lease changed", "Lease ended"][kind] ?? "Other";
export const conditions = listed(["Good", "Needs repair", "Not usable"]);
export const conditionLabel = (value: number | null) => nameOf(conditions, value);
export const foundLabel = (value: number) => ["Not counted", "Found", "Missing"][value] ?? "Other";

/** What a bill can hold. The last three may not be part of an asset, so they become an expense. */
export const costKinds = [{ kind: 0, name: "price", label: "Price" }, { kind: 1, name: "delivery", label: "Delivery" }, { kind: 2, name: "installation", label: "Installation" }, { kind: 3, name: "testing", label: "Testing" },
  { kind: 4, name: "fees", label: "Professional fees" }, { kind: 5, name: "other", label: "Other cost of the asset" }, { kind: 6, name: "training", label: "Training (an expense)" }, { kind: 7, name: "opening", label: "Opening a site (an expense)" },
  { kind: 8, name: "overhead", label: "General overhead (an expense)" }] as const;
export const costKindLabel = (kind: number) => costKinds.find((item) => item.kind === kind)?.label ?? "Other";

export const assetPath = (id: string, company: string) => `${ledgerRoot}/assets/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;
export const countPath = (id: string, company: string) => `${ledgerRoot}/asset-counts/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const list = <T extends z.ZodType>(item: T) => item.array().nullish().transform((value) => value ?? []);
export const optionSchema = z.object({ id: z.string(), name: text, symbol: text });
const maybeOption = optionSchema.nullish().transform((value) => value ?? null);
export const entryLinkSchema = z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null);

export const assetClassSchema = z.object({ id: z.string(), name: z.string(), kind: z.number(), rules: ruleSetSchema, closed: z.boolean(), assets: z.number(), version: z.number() });
export type AssetClass = z.infer<typeof assetClassSchema>;
const taxClassSchema = z.object({ key: z.string(), name: z.string(), rate: maybeNumber, shared: z.boolean() });
export type TaxClass = z.infer<typeof taxClassSchema>;
export const assetOptionsSchema = z.object({ ledgerCurrency: optionSchema, taxCurrency: maybeOption, currencies: list(optionSchema), classes: list(assetClassSchema), leaseRules: ruleValuesSchema.nullish().transform((value) => value ?? null), departments: list(optionSchema), taxClasses: list(taxClassSchema), locations: list(z.string()), parties: list(optionSchema) });
export type AssetOptions = z.infer<typeof assetOptionsSchema>;
export const equipmentSchema = z.object({ id: z.string(), number: text, name: text, location: text, department: text, model: text, serialNumber: text });

export const assetRowSchema = z.object({ id: z.string(), number: z.string(), name: z.string(), class: text, kind: z.number(), status: z.number(), parentId: text, parent: text, acquiredOn: z.string(), readyOn: text, location: text, cost: z.number(), depreciation: z.number(), value: z.number(), waiting: z.boolean() });
export type AssetRow = z.infer<typeof assetRowSchema>;
const planSchema = z.object({ method: z.number(), months: maybeNumber, yearRate: maybeNumber, units: maybeNumber, residual: z.number() });
export type AssetPlan = z.infer<typeof planSchema>;
export const changeSchema = z.object({ id: z.string(), assetId: z.string(), assetNumber: z.string(), assetName: z.string(), kind: z.number(), date: z.string(), reason: z.string(), currency: maybeOption, party: text, status: z.number(), entry: entryLinkSchema, createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text,
  details: z.object({ costs: list(z.object({ kind: z.number(), amount: z.number() })), parts: list(z.object({ assetId: z.string(), amount: z.number(), depreciated: z.number() })), entryId: text, paid: z.boolean(), document: text, dueDate: text, depreciated: z.number(), readyOn: text, plan: planSchema.nullish().transform((value) => value ?? null), value: maybeNumber,
    costPart: maybeNumber, proceeds: z.number(), location: text, custodian: text }) });
export type AssetChange = z.infer<typeof changeSchema>;
export const assetSchema = assetRowSchema.extend({ classId: z.string(), factory: z.boolean(), disposedOn: text, reserve: z.number(), currency: optionSchema, terms: planSchema.extend({ fromMonth: z.string(), base: z.number() }).nullish().transform((value) => value ?? null), plan: planSchema.nullish().transform((value) => value ?? null),
  departmentId: text, department: text, custodian: text, serialNumber: text, note: text, taxClass: text, equipment: equipmentSchema.nullish().transform((value) => value ?? null), leaseId: text, parts: list(assetRowSchema), changes: list(changeSchema), version: z.number() });
export type Asset = z.infer<typeof assetSchema>;
export const assetMoveSchema = z.object({ entryId: z.string(), entryNumber: maybeNumber, date: z.string(), reason: z.string(), kind: z.number(), reversal: z.boolean(), cost: z.number(), depreciation: z.number(), result: z.number(), value: z.number() });
export type AssetMove = z.infer<typeof assetMoveSchema>;
export const scheduleSchema = z.object({ byUnits: z.boolean(), rows: list(z.object({ month: z.string(), charge: z.number(), value: z.number(), posted: z.boolean() })) });
export type AssetSchedule = z.infer<typeof scheduleSchema>;

export const proofSchema = z.object({ asOf: z.string(), currency: optionSchema, agrees: z.boolean(), accounts: list(z.object({ role: z.number(), accountId: text, number: text, name: text, register: z.number(), ledger: z.number(), outside: z.number() })) });
const movementRow = z.object({ class: text, kind: maybeNumber, assets: z.number(), costOpening: z.number(), added: z.number(), revalued: z.number(), costLeft: z.number(), costClosing: z.number(), depreciationOpening: z.number(), charged: z.number(), impaired: z.number(), depreciationLeft: z.number(),
  depreciationClosing: z.number(), valueOpening: z.number(), valueClosing: z.number(), underConstruction: z.number() });
export type AssetMovementRow = z.infer<typeof movementRow>;
export const movementReportSchema = z.object({ from: z.string(), to: z.string(), currency: optionSchema, classes: list(movementRow), total: movementRow });

const runLine = z.object({ id: z.string(), number: z.string(), name: z.string(), amount: z.number(), units: z.number(), exchange: z.number(), factory: z.boolean() });
export type RunLine = z.infer<typeof runLine>;
export const runSchema = z.object({ id: z.string(), month: z.string(), kind: z.number(), status: z.number(), total: z.number(), exchange: z.number(), count: z.number(), entry: entryLinkSchema, createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type MonthRun = z.infer<typeof runSchema>;
export const runsSchema = z.object({ next: text, currency: optionSchema, runs: list(runSchema) });
export const runDetailSchema = runSchema.extend({ currency: optionSchema, lines: list(runLine) });
export const runPreviewSchema = z.object({ month: z.string(), currency: optionSchema, lines: list(runLine), total: z.number(), exchange: z.number(), problems: list(z.string()), needUnits: list(runLine) });

const taxLine = z.object({ taxClass: z.string(), name: z.string(), itemId: text, item: text, rate: z.number(), cost: z.number(), opening: z.number(), added: z.number(), sold: z.number(), allowance: z.number(), income: z.number(), closing: z.number() });
export const taxItemKindLabel = (kind: number) => ["From before ORYX", "Cost", "Sale"][kind] ?? "Other";
const taxItem = z.object({ id: z.string(), kind: z.number(), taxClass: z.string(), description: text, date: z.string(), amount: z.number(), allowedBefore: z.number() });
export type TaxItem = z.infer<typeof taxItem>;
const taxYear = z.object({ id: z.string(), year: z.number(), status: z.number(), allowance: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type TaxYear = z.infer<typeof taxYear>;
export const taxBookSchema = z.object({ missing: text, rules: text, notes: list(z.string()), reviewedBy: text, currency: maybeOption, year: z.number(), from: text, to: text, lines: list(taxLine), allowance: z.number(), income: z.number(), closing: z.number(), problems: list(z.string()), items: list(taxItem), years: list(taxYear), classes: list(taxClassSchema) });
export type TaxBook = z.infer<typeof taxBookSchema>;

export const countSchema = z.object({ id: z.string(), name: z.string(), date: z.string(), location: text, status: z.number(), total: z.number(), counted: z.number(), missing: z.number(), elsewhere: z.number(), createdById: z.string(), createdBy: text, decidedBy: text });
export type AssetCount = z.infer<typeof countSchema>;
const countLine = z.object({ assetId: z.string(), number: z.string(), name: z.string(), serialNumber: text, expected: text, found: z.number(), location: text, condition: maybeNumber, note: text, countedBy: text });
export type CountLine = z.infer<typeof countLine>;
export const countDetailSchema = countSchema.extend({ countedByMe: z.boolean(), lines: list(countLine) });

/** Every way an asset changes, with the key and the words of its form. */
export const changeSteps = {
  costs: { key: k.addAssetCost, title: "Add a cost", description: "A later cost that makes the asset better or last longer. A repair is an expense, not a cost of the asset.", done: "Cost sent for approval" },
  "put-in-use": { key: k.useAsset, title: "Put in use", description: "Say when it was ready. It is depreciated from that day on.", done: "Request sent for approval" },
  life: { key: k.changeAssetLife, title: "Change the life", description: "What it is worth now is depreciated in the new way, from the first month not charged. The months before stay as they are.", done: "Request sent for approval" },
  revalue: { key: k.revalueAsset, title: "Revalue", description: "A rise goes to the revaluation reserve. A fall takes the reserve first, and the rest is a loss.", done: "New value sent for approval" },
  impair: { key: k.impairAsset, title: "Write down", description: "When less can be recovered than the books say. The difference is a loss.", done: "Write-down sent for approval" },
  restore: { key: k.restoreAsset, title: "Take back a write-down", description: "When more can be recovered again, up to what it would be worth without the write-down.", done: "Request sent for approval" },
  dispose: { key: k.disposeAsset, title: "Sell or scrap", description: "Takes the asset out of the books, with its parts. The difference between the price and its value is a gain or a loss.", done: "Request sent for approval" },
  move: { key: k.moveAsset, title: "Move", description: "Fill in only what changes. No amount changes.", done: "Move sent for approval" },
} as const;
export type ChangeStep = keyof typeof changeSteps;
/** What can be asked for this asset. A leased thing changes through its lease. */
export function stepsFor(asset: Pick<Asset, "status" | "kind" | "waiting">): ChangeStep[] {
  if (asset.waiting || (asset.status !== assetStatus.inUse && asset.status !== assetStatus.building)) return [];
  if (asset.kind === assetKind.rightOfUse) return ["impair", "restore", "move"];
  return asset.status === assetStatus.building ? ["costs", "put-in-use", "impair", "restore", "dispose", "move"] : ["costs", "life", "revalue", "impair", "restore", "dispose", "move"];
}
/** "5 years" or "18 months". */
export const lifeText = (months: number | null) => months === null ? "–" : months % 12 === 0 ? `${months / 12} ${months === 12 ? "year" : "years"}` : `${months} ${months === 1 ? "month" : "months"}`;
export const percentText = (share: number | null) => share === null ? "–" : `${Number((share * 100).toFixed(4)).toLocaleString("en-US", { maximumFractionDigits: 4 })}%`;
export function planText(plan: AssetPlan): string {
  if (plan.method === method.straight) return `Equal parts over ${lifeText(plan.months)}`;
  if (plan.method === method.reducing) return `${percentText(plan.yearRate)} a year of what is left`;
  return plan.method === method.units ? `By what it makes, ${(plan.units ?? 0).toLocaleString("en-US")} in its life` : "Not depreciated";
}
