import { z } from "zod";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { chosen, dateText, localDay } from "./ledger";
import { taxKind, taxKinds, taxRecoveries, taxTreatments, type IncomeTaxPaper, type TaxCode } from "./tax";

const option = z.object({ value: z.string().min(1), label: z.string() });
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
const maybeWords = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
const cents = (value: number | null) => value === null || Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
const amount = (message: string) => z.number().nullable().refine((value): boolean => value !== null && value > 0, message).refine(cents, "Use at most 2 decimals");
/** Any amount, below zero too. */
const anyAmount = (message: string) => z.number().nullable().refine((value): boolean => value !== null, message).refine(cents, "Use at most 2 decimals");
const of = (options: readonly SelectOption[], value: number) => { const found = options.find((item) => item.value === String(value)); return found ? { value: found.value, label: found.label } : null; };
/** The number behind a choice, when it is one of the server's. */
export const numberOf = <const T extends readonly number[]>(numbers: T, value: SelectOption | null): T[number] | undefined => numbers.find((item) => String(item) === value?.value);
export const kindNumbers = [0, 1, 2, 3, 4, 5] as const; export const threeNumbers = [0, 1, 2] as const; export const paymentNumbers = [0, 1, 2, 3] as const;

const part = z.object({ name: words("Name the tax or levy", 60), rate: z.number().nullable().refine((value) => value === null || (value >= 0 && value <= 100), "Use a rate from 0 to 100"), on: option.array(), neverClaimed: z.boolean() });
export const taxCodeFormSchema = z.object({ code: words("Enter the code", 40).regex(/^[A-Za-z0-9-]*$/, "Use letters, digits or dashes"), name: words("Enter the name", 120), kind: chosen("Choose what it is for"), treatment: chosen("Choose the treatment"), recovery: chosen("Choose what can be claimed"),
  parts: part.array().min(1, "Add at least one tax or levy").max(12, "A code has at most 12 taxes or levies"), return: option.nullable(), yearlyThreshold: z.number().nullable().refine((value) => value === null || value >= 0, "This cannot be below zero"),
  fromDate: day("Choose its first day"), toDate: z.date().nullable(), source: words("Name the law or notice", 500), sourceDate: day("Choose the day it was read"), note: maybeWords(500) })
  .superRefine((value, context) => {
    if (value.toDate && value.fromDate && value.toDate < value.fromDate) context.addIssue({ code: "custom", path: ["toDate"], message: "This is before the first day" });
    value.parts.forEach((item, index) => {
      if (item.rate === null && value.kind?.value !== String(taxKind.import)) context.addIssue({ code: "custom", path: ["parts", index, "rate"], message: "Enter the rate" });
      if (item.rate !== 0 && value.treatment && value.treatment.value !== "0") context.addIssue({ code: "custom", path: ["parts", index, "rate"], message: "An exempt or zero-rated code has a rate of 0" });
      if (value.parts.findIndex((other) => other.name.trim() === item.name.trim()) !== index) context.addIssue({ code: "custom", path: ["parts", index, "name"], message: "Use each name once" });
    });
  });
export type TaxCodeFormValues = z.infer<typeof taxCodeFormSchema>;
export const emptyPart = { name: "", rate: null, on: [], neverClaimed: false };
/** A new code, or the next version of one. */
export const taxCodeDefaults = (from: TaxCode | null): TaxCodeFormValues => from ? { code: from.code, name: from.name, kind: of(taxKinds, from.kind), treatment: of(taxTreatments, from.treatment), recovery: of(taxRecoveries, from.recovery),
  parts: from.parts.map((item) => ({ name: item.name, rate: item.rate, on: item.on.map((name) => ({ value: name, label: name })), neverClaimed: item.neverClaimed })), return: from.return ? { value: from.return, label: from.return } : null, yearlyThreshold: from.yearlyThreshold,
  fromDate: null, toDate: null, source: "", sourceDate: null, note: from.note ?? "" }
  : { code: "", name: "", kind: null, treatment: of(taxTreatments, 0), recovery: of(taxRecoveries, 0), parts: [emptyPart], return: null, yearlyThreshold: null, fromDate: null, toDate: null, source: "", sourceDate: null, note: "" };

export const taxDocumentSchema = z.object({ code: chosen("Choose the tax code"), date: day("Choose the date of the document"), party: option.nullable(), document: words("Enter the document number", 100), base: amount("Enter the value before tax"), currency: chosen("Choose the currency"), account: option.nullable(),
  assessed: z.object({ part: z.string(), amount: z.number().nullable().refine((value): boolean => value !== null && value >= 0, "Enter the amount assessed").refine(cents, "Use at most 2 decimals") }).array(), credit: z.boolean(), evidence: maybeWords(100), reason: maybeWords(500), import: z.boolean() })
  .refine((value) => value.import || Boolean(value.party), { path: ["party"], message: "Choose the customer or supplier" }).refine((value) => value.import || Boolean(value.account), { path: ["account"], message: "Choose the account" });
export type TaxDocumentValues = z.infer<typeof taxDocumentSchema>;

export const evidenceSchema = z.object({ evidence: words("Enter the number", 100), date: day("Choose the date on it") });
export type EvidenceValues = z.infer<typeof evidenceSchema>;
export const certificateSchema = z.object({ date: day("Choose the date of the certificate") });
export type CertificateValues = z.infer<typeof certificateSchema>;
export const prepareReturnSchema = z.object({ kind: chosen("Choose the return"), month: z.string().min(1, "Choose the month") });
export type PrepareReturnValues = z.infer<typeof prepareReturnSchema>;
export const paymentSchema = z.object({ kind: chosen("Choose what was paid"), return: option.nullable(), date: day("Choose the day it was paid"), amount: amount("Enter the amount paid"), reference: words("Enter the number of the receipt", 100) })
  .refine((value) => value.kind?.value !== "0" || Boolean(value.return), { path: ["return"], message: "Choose the return" });
export type PaymentValues = z.infer<typeof paymentSchema>;
export const taxPartyFormSchema = z.object({ taxNumber: maybeWords(50), exemptionReference: maybeWords(100), exemptUntil: z.date().nullable() })
  .refine((value) => !value.exemptionReference || Boolean(value.exemptUntil), { path: ["exemptUntil"], message: "Choose the last day of the exemption" }).refine((value) => Boolean(value.exemptionReference) || !value.exemptUntil, { path: ["exemptionReference"], message: "Enter the number of the exemption" });
export type TaxPartyValues = z.infer<typeof taxPartyFormSchema>;

export const incomeTaxFormSchema = z.object({ kind: chosen("Choose an estimate or the calculation of the year"), month: z.string().min(1, "Choose the last month"), expectedProfit: anyAmount("Enter an amount, or 0"), generalCode: chosen("Choose the code of the general rate"), levyCodes: option.array(),
  adjustments: z.object({ name: words("Name it", 200), amount: anyAmount("Enter the amount"), permanent: z.boolean(), reason: words("Give the reason", 500) }).array(),
  shares: z.object({ code: chosen("Choose the code"), amount: amount("Enter the income"), proof: words("Name the proof", 500) }).array(),
  losses: z.object({ year: z.number().nullable().refine((value): boolean => value !== null && value >= 1990 && Number.isInteger(value), "Enter the year"), available: amount("Enter what is left"), used: amount("Enter what is used") }).refine((value) => (value.used ?? 0) <= (value.available ?? 0), { path: ["used"], message: "This is more than is left" }).array(),
  differences: z.object({ name: words("Name it", 200), liability: z.boolean(), bookValue: anyAmount("Enter the value in the books"), taxValue: anyAmount("Enter the value for tax"), inTaxCurrency: z.boolean() }).array(), deferredCode: option.nullable(), deferredAssetReason: maybeWords(1000) });
export type IncomeTaxValues = z.infer<typeof incomeTaxFormSchema>;
const codeChoice = (value: string) => ({ value, label: value });
/** Starts from the last calculation, so the adjustments of a year are not typed again for each estimate. */
export const incomeTaxDefaults = (from: IncomeTaxPaper | null): IncomeTaxValues => ({ kind: null, month: "", expectedProfit: 0, generalCode: from?.input.generalCode ? codeChoice(from.input.generalCode) : null, levyCodes: from?.input.levyCodes.map(codeChoice) ?? [],
  adjustments: from?.input.adjustments.map((item) => ({ ...item, reason: item.reason ?? "" })) ?? [], shares: from?.input.shares.map((item) => ({ code: codeChoice(item.code), amount: item.amount, proof: item.proof ?? "" })) ?? [], losses: from?.input.losses ?? [], differences: from?.input.differences ?? [],
  deferredCode: from?.input.deferredCode ? codeChoice(from.input.deferredCode) : null, deferredAssetReason: from?.input.deferredAssetReason ?? "" });
export const newRow = { adjustments: { name: "", amount: null, permanent: false, reason: "" }, shares: { code: null, amount: null, proof: "" }, losses: { year: null, available: null, used: null }, differences: { name: "", liability: false, bookValue: null, taxValue: null, inTaxCurrency: false } };
export const dayOf = (value: Date | null) => value ? dateText(value) : "";
export const maybeDay = (value: string | null) => value ? localDay(value) : null;
