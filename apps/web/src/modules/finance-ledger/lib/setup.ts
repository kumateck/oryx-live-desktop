import { z } from "zod";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { ledgerKeys as k, type LedgerCompany, type LedgerPage } from "./ledger";

// The numbers are the server's.
export const packKind = { country: 0, industry: 1 } as const;
export type PackKind = (typeof packKind)[keyof typeof packKind];
export const checkState = { ready: 0, attention: 1, missing: 2 } as const;

const packAccount = z.object({ number: z.string(), name: z.string() });
export const packSchema = z.object({ key: z.string(), version: z.number(), kind: z.number(), name: z.string(), description: z.string(), notes: z.string().array(), sources: z.string().array(), reviewedBy: z.string().nullish(), accounts: packAccount.array() });
export type SetupPack = z.infer<typeof packSchema>;
export const packChangeSchema = z.object({ added: packAccount.array(), skipped: packAccount.extend({ reason: z.string() }).array(), usesGiven: packAccount.extend({ role: z.number().nullish() }).array().nullish().transform((value) => value ?? []), taxCodes: z.string().array().nullish().transform((value) => value ?? []), grouped: packAccount.extend({ group: z.number().nullish() }).array().nullish().transform((value) => value ?? []), rulesAdded: z.number().array().nullish().transform((value) => value ?? []), rulesUpdated: z.number().array().nullish().transform((value) => value ?? []) });
export const readinessSchema = z.object({ ready: z.boolean(), checks: z.object({ code: z.number(), state: z.number(), detail: z.string() }).array() });
export type SetupCheck = z.infer<typeof readinessSchema>["checks"][number];

/** Starting without a pack is a choice the person makes, not a field they forgot. */
export const noPack: SelectOption = { value: "none", label: "None, I will add the accounts" };
export const packOptions = (packs: readonly SetupPack[], kind: PackKind): SelectOption[] => packs.filter((pack) => pack.kind === kind).map((pack) => ({ value: pack.key, label: pack.name }));
export const packKey = (option: { value: string } | null) => option && option.value !== noPack.value ? option.value : null;
export const packReview = (pack: SetupPack) => pack.reviewedBy ? `Checked by ${pack.reviewedBy}` : "Not checked by an adviser yet";

export type SetupStep = { do: "settings" | "people"; label: string; keys: string[] } | { do: "pack"; kind: PackKind; label: string; keys: string[] } | { do: "open"; page: LedgerPage; label: string; keys: string[] };
/** What each check is called, in the server's order, and the step that settles it. Each step needs the keys of what it opens. */
const steps: readonly { title: string; step: SetupStep | null }[] = [
  { title: "Company details", step: { do: "settings", label: "Edit settings", keys: [k.editSettings] } },
  { title: "Invoice and tax currencies", step: { do: "settings", label: "Edit settings", keys: [k.editSettings] } },
  { title: "Country pack", step: { do: "pack", kind: packKind.country, label: "Country pack", keys: [k.editSettings] } },
  { title: "Industry pack", step: { do: "pack", kind: packKind.industry, label: "Industry pack", keys: [k.editSettings] } },
  { title: "What accounts are used for", step: { do: "open", page: "accounts", label: "Open accounts", keys: [k.viewCompanies, k.viewAccounts] } },
  { title: "Open month", step: null },
  { title: "People for entries", step: { do: "people", label: "People with access", keys: [k.assignPeople] } },
  { title: "People for exchange rates", step: { do: "people", label: "People with access", keys: [k.assignPeople] } },
  { title: "Exchange rates", step: { do: "open", page: "rates", label: "Open rates", keys: [k.viewCompanies, k.viewRates] } },
  { title: "First entry", step: { do: "open", page: "entries/new", label: "New entry", keys: [k.viewCompanies, k.viewAccounts, k.createEntry] } },
  { title: "Posting rules", step: { do: "open", page: "rules", label: "Open rules", keys: [k.viewCompanies, k.viewRules] } },
  { title: "Waiting facts", step: { do: "open", page: "waiting", label: "Open facts", keys: [k.viewCompanies, k.viewFacts] } },
  { title: "Places in the statements", step: { do: "open", page: "accounts", label: "Open accounts", keys: [k.viewCompanies, k.viewAccounts] } },
  { title: "Production rates", step: { do: "open", page: "production-rates", label: "Open rates", keys: [k.viewCompanies, k.viewProductionRates] } },
];
// By the server's number, because other parts of the ledger bring numbers of their own.
const laterSteps: Readonly<Record<number, { title: string; step: SetupStep | null }>> = {
  26: { title: "Tax codes", step: { do: "open", page: "tax-codes", label: "Open tax codes", keys: [k.viewCompanies, k.viewTaxCodes] } },
  27: { title: "Tax returns", step: { do: "open", page: "tax-returns", label: "Open tax returns", keys: [k.viewCompanies, k.viewTaxReturns] } },
  28: { title: "Bank accounts", step: { do: "open", page: "bank-accounts", label: "Open bank accounts", keys: [k.viewCompanies, k.viewBankAccounts] } },
  29: { title: "Agreed with the bank", step: { do: "open", page: "reconciliation", label: "Open reconciliation", keys: [k.viewCompanies, k.viewBankAccounts, k.viewBank] } },
  34: { title: "Interest of loans", step: { do: "open", page: "loans", label: "Open loans", keys: [k.viewCompanies, k.viewLoans] } },
  35: { title: "Repayments and papers", step: { do: "open", page: "funding-due", label: "Open what is due", keys: [k.viewCompanies, k.viewFundingDue] } },
  36: { title: "Expenses", step: { do: "open", page: "expense-setup", label: "Open expense setup", keys: [k.viewCompanies, k.viewExpenseSetup] } },
  37: { title: "Advances to staff", step: { do: "open", page: "staff-advances", label: "Open advances", keys: [k.viewCompanies, k.viewAdvances] } },
  38: { title: "Payroll setup", step: { do: "open", page: "payroll-setup", label: "Open payroll setup", keys: [k.viewCompanies, k.viewPayrollSetup] } },
  30: { title: "Budget", step: { do: "open", page: "budgets", label: "Open budgets", keys: [k.viewCompanies, k.viewBudgets] } },
  40: { title: "Group accounts", step: null },
  41: { title: "Dealings with group companies", step: { do: "open", page: "group-dealings", label: "Open dealings", keys: [k.viewCompanies, k.viewDealings] } },
  42: { title: "Supplier rebates", step: { do: "open", page: "rebates", label: "Open rebates", keys: [k.viewCompanies, k.viewRebates] } },
  39: { title: "Payroll debts", step: { do: "open", page: "payroll-debts", label: "Open payroll debts", keys: [k.viewCompanies, k.viewPayrollDebts] } },
  44: { title: "Credit checks", step: { do: "open", page: "credit-rule", label: "Open the credit rule", keys: [k.viewCompanies, k.viewCreditRule] } },
  45: { title: "Expected losses", step: { do: "open", page: "credit-losses", label: "Open expected losses", keys: [k.viewCompanies, k.viewLosses] } },
};
export const setupStep = (check: SetupCheck) => steps[check.code] ?? laterSteps[check.code] ?? { title: "Other", step: null };
export const needsStep = (check: SetupCheck) => check.state !== checkState.ready;

const words = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
export const settingsFormSchema = z.object({
  legalName: words(200).min(1, "Enter the company's legal name"), address: words(500), taxNumber: words(50), invoiceCurrency: z.object({ value: z.string(), label: z.string() }).nullable(), taxCurrency: z.object({ value: z.string(), label: z.string() }).nullable(), stockCostMethod: z.enum(["0", "1"]),
  rateMaxAgeDays: z.number({ message: "Enter the number of days" }).int("Enter whole days").min(1, "Enter 1 to 90 days").max(90, "Enter 1 to 90 days"),
});
export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export const packOf = (company: LedgerCompany, kind: PackKind) => kind === packKind.country ? { key: company.countryPack, version: company.countryPackVersion } : { key: company.industryPack, version: company.industryPackVersion };
