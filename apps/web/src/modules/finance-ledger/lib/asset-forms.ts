import { z } from "zod";
import { costKinds, method, methodNumber, numberFrom, type AssetPlan } from "./assets";
import { dateText } from "./ledger";
import type { RuleValues } from "./asset-rules";

// An empty number field gives "not a number", so a field that may stay empty accepts that.
const maybeAmount = z.union([z.number(), z.nan()]);
const option = z.object({ value: z.string().min(1), label: z.string() });
const words = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
export const blank = Number.NaN;
export const given = (value: number) => Number.isNaN(value) ? null : value;

const planShape = { method: option.nullable(), months: maybeAmount, yearRate: maybeAmount, units: maybeAmount, residual: maybeAmount };
export type PlanValues = { method: z.infer<typeof option> | null; months: number; yearRate: number; units: number; residual: number };
export const emptyPlan: PlanValues = { method: null, months: blank, yearRate: blank, units: blank, residual: blank };
type Report = (field: keyof PlanValues, message: string) => void;
export function checkPlan(plan: PlanValues, report: Report) {
  const chosen = methodNumber(plan.method?.value);
  if (chosen === undefined) report("method", "Choose how it is depreciated");
  if (chosen === method.straight || chosen === method.reducing) { if (!(plan.months >= 1 && Number.isInteger(plan.months))) report("months", "Enter the life in whole months"); }
  if (chosen === method.reducing && !(plan.yearRate > 0 && plan.yearRate <= 100)) report("yearRate", "Enter a rate above 0 and up to 100");
  if (chosen === method.units && !(plan.units > 0)) report("units", "Enter how much it can make in its life");
  if (plan.residual < 0) report("residual", "Enter zero or more");
}
export function planRequest(plan: PlanValues) {
  const chosen = methodNumber(plan.method?.value) ?? 0;
  return { method: chosen, months: chosen === method.straight || chosen === method.reducing ? given(plan.months) : null, yearRate: chosen === method.reducing ? Number((plan.yearRate / 100).toFixed(6)) : null, units: chosen === method.units ? given(plan.units) : null, residual: chosen === method.none ? 0 : given(plan.residual) ?? 0 };
}
const planOption = (value: number, label: string) => ({ value: String(value), label });
export const planValues = (plan: AssetPlan, label: string): PlanValues => ({ method: planOption(plan.method, label), months: plan.months ?? blank, yearRate: plan.yearRate === null ? blank : Number((plan.yearRate * 100).toFixed(4)), units: plan.units ?? blank, residual: plan.residual });
/** What a class proposes for a new asset. */
export const classPlan = (chosen: RuleValues, cost: number, label: string): PlanValues => ({ method: planOption(chosen.method, label), months: chosen.lifeMonths ?? blank, yearRate: chosen.yearRate === null ? blank : Number((chosen.yearRate * 100).toFixed(4)), units: blank,
  residual: Number((cost * chosen.residualShare).toFixed(2)) });

const costShape = { price: maybeAmount, delivery: maybeAmount, installation: maybeAmount, testing: maybeAmount, fees: maybeAmount, other: maybeAmount, training: maybeAmount, opening: maybeAmount, overhead: maybeAmount };
type CostValues = { [K in keyof typeof costShape]: number };
export const emptyCosts: CostValues = { price: blank, delivery: blank, installation: blank, testing: blank, fees: blank, other: blank, training: blank, opening: blank, overhead: blank };
export const costRequest = (costs: CostValues) => costKinds.flatMap(({ kind, name }) => costs[name] > 0 ? [{ kind, amount: costs[name] }] : []);
export const costTotal = (costs: CostValues) => Number(costRequest(costs).reduce((sum, item) => sum + item.amount, 0).toFixed(4));
/** What goes on the asset; the rest is an expense. */
export const assetPart = (costs: CostValues) => Number(costRequest(costs).filter((item) => item.kind < 6).reduce((sum, item) => sum + item.amount, 0).toFixed(4));

export const settlements = [{ value: "owed", label: "Owed to a supplier" }, { value: "paid", label: "Paid from the bank that day" }, { value: "entry", label: "Already in the ledger, by an entry" }] as const;
export const sales = [{ value: "owed", label: "Owed by the buyer" }, { value: "paid", label: "Received in the bank that day" }] as const;
const settleShape = { settled: z.string(), party: option.nullable(), document: words(100), dueDate: z.date().nullable(), entry: option.nullable() };

const partSchema = z.object({ name: z.string().trim().min(1, "Name the part").max(200, "Keep this within 200 characters"), serial: words(100), amount: z.number({ message: "Enter what it cost" }).positive("Enter an amount above zero"), depreciated: maybeAmount, ...planShape })
  .superRefine((part, context) => checkPlan(part, (field, message) => context.addIssue({ code: "custom", path: [field], message })));
export type PartValues = z.infer<typeof partSchema>;
export const emptyPart: PartValues = { name: "", serial: "", amount: blank, depreciated: blank, ...emptyPlan };

const assetShape = z.object({ name: z.string().trim().min(1, "Name the asset").max(200, "Keep this within 200 characters"), number: words(30), class: option.nullable(), taxClass: option.nullable(), parent: option.nullable(), date: z.date().nullable(), reason: z.string().trim().min(1, "Say why").max(500, "Keep this within 500 characters"),
  currency: option.nullable(), ...costShape, ...settleShape, depreciated: maybeAmount, building: z.boolean(), readyOn: z.date().nullable(), ...planShape, factory: z.boolean(), location: words(200), department: option.nullable(), custodian: words(200), serial: words(100), note: words(1000), equipment: option.nullable(),
  taxAmount: maybeAmount, privateCar: z.boolean(), parts: partSchema.array().max(20, "Register at most 20 parts at once") });
export type AssetFormValues = z.infer<typeof assetShape>;
export const assetFormSchema = (takeOn: boolean) => assetShape.superRefine((values, context) => {
  const wrong = (path: keyof AssetFormValues, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (!values.class) wrong("class", "Choose the class");
  if (!values.date) wrong("date", "Choose the day");
  if (takeOn ? !(values.price > 0) : assetPart(values) <= 0) wrong("price", takeOn ? "Enter what it cost" : "Enter a cost that is part of the asset");
  if (!takeOn && values.settled !== "entry" && !values.currency) wrong("currency", "Choose the currency of the bill");
  if (!takeOn && values.settled === "owed" && !values.party) wrong("party", "Choose the supplier");
  if (!takeOn && values.settled === "entry" && !values.entry) wrong("entry", "Choose the entry");
  if (!values.building && !values.readyOn) wrong("readyOn", "Choose the day it was ready, or say that it is still being built");
  if (values.depreciated < 0) wrong("depreciated", "Enter zero or more");
  checkPlan(values, wrong);
});
export const emptyAsset = (date: Date): AssetFormValues => ({ name: "", number: "", class: null, taxClass: null, parent: null, date, reason: "", currency: null, ...emptyCosts, settled: "owed", party: null, document: "", dueDate: null, entry: null, depreciated: blank, building: false, readyOn: date, ...emptyPlan, factory: false, location: "",
  department: null, custodian: "", serial: "", note: "", equipment: null, taxAmount: blank, privateCar: false, parts: [] });
/** Who is paid and by what document, in the words of the server. */
export const settledRequest = (values: Pick<AssetFormValues, "settled" | "party" | "document" | "dueDate" | "entry">) => ({ paid: values.settled === "paid", entryId: values.settled === "entry" ? values.entry?.value ?? null : null, partyId: values.settled === "owed" ? values.party?.value ?? null : null, document: values.document || null,
  dueDate: values.settled === "owed" && values.dueDate ? dateText(values.dueDate) : null });

const changeShape = z.object({ date: z.date().nullable(), reason: z.string().trim().min(1, "Say why").max(500, "Keep this within 500 characters"), currency: option.nullable(), ...costShape, ...settleShape, newPlan: z.boolean(), ...planShape, readyOn: z.date().nullable(), value: maybeAmount, whole: z.boolean(), costPart: maybeAmount, proceeds: maybeAmount,
  location: words(200), department: option.nullable(), custodian: words(200) });
export type ChangeFormValues = z.infer<typeof changeShape>;
export type ChangeFormKind = "costs" | "put-in-use" | "life" | "revalue" | "impair" | "restore" | "dispose" | "move";
export const changeFormSchema = (kind: ChangeFormKind) => changeShape.superRefine((values, context) => {
  const wrong = (path: keyof ChangeFormValues, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (!values.date) wrong("date", "Choose the day");
  if (kind === "costs") {
    if (assetPart(values) <= 0) wrong("price", "Enter a cost that is part of the asset");
    if (values.settled !== "entry" && !values.currency) wrong("currency", "Choose the currency of the bill");
    if (values.settled === "owed" && !values.party) wrong("party", "Choose the supplier");
    if (values.settled === "entry" && !values.entry) wrong("entry", "Choose the entry");
  }
  if (kind === "put-in-use" && !values.readyOn) wrong("readyOn", "Choose the day it was ready");
  if (kind === "put-in-use" || kind === "life" || values.newPlan) checkPlan(values, wrong);
  if ((kind === "revalue" || kind === "impair" || kind === "restore") && !(values.value >= 0)) wrong("value", "Enter the value");
  if (kind === "dispose") {
    if (!(values.proceeds >= 0)) wrong("proceeds", "Enter what it was sold for, or zero");
    if (!values.whole && !(values.costPart > 0)) wrong("costPart", "Enter what the part that leaves once cost");
    if (values.proceeds > 0 && !values.currency) wrong("currency", "Choose the currency");
    if (values.proceeds > 0 && values.settled === "owed" && !values.party) wrong("party", "Choose the buyer");
  }
  if (kind === "move" && !values.location && !values.department && !values.custodian) wrong("location", "Say where it goes, to which department or to whom");
});
export const emptyChange = (date: Date): ChangeFormValues => ({ date, reason: "", currency: null, ...emptyCosts, settled: "owed", party: null, document: "", dueDate: null, entry: null, newPlan: false, ...emptyPlan, readyOn: date, value: blank, whole: true, costPart: blank, proceeds: blank, location: "", department: null, custodian: "" });
/** The numbers of one kind of request, and nothing of the others. */
export function changeDetails(kind: ChangeFormKind, values: ChangeFormValues) {
  const plan = kind === "put-in-use" || kind === "life" || values.newPlan ? { plan: planRequest(values) } : {};
  if (kind === "costs") return { ...plan, costs: costRequest(values), currencyId: values.settled === "entry" ? null : values.currency?.value ?? null, ...settledRequest(values) };
  if (kind === "put-in-use") return { ...plan, readyOn: values.readyOn ? dateText(values.readyOn) : null };
  if (kind === "life") return plan;
  if (kind === "dispose") return { proceeds: given(values.proceeds) ?? 0, costPart: values.whole ? null : given(values.costPart), ...(values.proceeds > 0 ? { currencyId: values.currency?.value ?? null, ...settledRequest(values) } : {}) };
  if (kind === "move") return { location: values.location || null, departmentId: values.department?.value ?? null, custodian: values.custodian || null };
  return { ...plan, value: given(values.value) };
}
