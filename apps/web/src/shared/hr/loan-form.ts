import { z } from "zod";
import { InputTypes } from "@/shared/forms/input-types";
import type { WizardField } from "@/shared/forms/form-wizard";
import { chosen } from "./hr-records";
import { LoanKind, loanKindChoices, type LoanAsk } from "./staff-loans-api";

/** An amount of money as the server takes it: more than nothing, to the pesewa. */
export const payAmount = z.number({ error: "Enter the amount" }).positive("Enter an amount above 0").refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, "Use at most two decimals");
export const note = (message: string) => z.string().trim().min(1, message).max(500, "Keep this under 501 characters");
export const loanAskShape = { kind: chosen("Choose a loan or an advance"), amount: payAmount, months: z.number().int("Enter whole months").min(1, "Enter 1 month or more").max(120, "Enter fewer months").or(z.nan()), reason: note("Say what it is for") };
interface AskValues { kind: { value: string; label: string } | null; amount: number; months: number; reason: string }
export const isLoan = (kind: AskValues["kind"]): boolean => kind?.value === String(LoanKind.Loan);
/** An advance is always taken back in one month, so only a loan needs a number of them. */
export const monthsGiven = (values: Pick<AskValues, "kind" | "months">): boolean => !isLoan(values.kind) || !Number.isNaN(values.months);
export const monthsMissing = { path: ["months"], message: "Enter the number of months" };
export const loanAskStart = { kind: loanKindChoices[0] ?? null, amount: Number.NaN, months: Number.NaN, reason: "" };
export const askBody = (values: AskValues): LoanAsk => isLoan(values.kind)
  ? { kind: LoanKind.Loan, amount: values.amount, months: values.months, reason: values.reason } : { kind: LoanKind.Advance, amount: values.amount, months: 1, reason: values.reason };

/** The questions both an employee and HR answer. `about` says how much each kind can be. */
export function loanAskFields(loan: boolean, about: { loan: string; advance: string; months: string }): WizardField<AskValues>[] {
  return [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "kind", label: "Loan or advance", required: true, className: "md:col-span-2", options: loanKindChoices,
      description: loan ? "A loan is taken back from pay over some months." : "An advance is taken back from pay in one month." },
    { type: InputTypes.NUMBER, name: "amount", label: "Amount (GHS)", required: true, min: 0, step: 0.01, description: loan ? about.loan : about.advance },
    ...(loan ? [{ type: InputTypes.NUMBER, name: "months" as const, label: "Pay back over (months)", required: true, min: 1, step: 1, description: about.months }] : []),
    { type: InputTypes.TEXTAREA, name: "reason", label: "What it is for", required: true, rows: 2, className: "md:col-span-2" },
  ];
}
