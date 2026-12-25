import { z } from "zod";
import { chosen, ledgerRoot, type LedgerCompany } from "./ledger";

// What a company chooses about its payments. The numbers are the server's.
const text = z.string().nullish().transform((value) => value?.trim() || null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const version = z.object({ id: z.string(), status: z.number(), isInUse: z.boolean(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text });
/** One version of a setting: who asked, who decided, and whether it counts now. */
export type SetupVersion = z.infer<typeof version>;

/** The numbers a company chooses, with the least and the most the server takes. */
export const settingNumbers = [
  { name: "newBankDetailDays", label: "Waiting days for new bank details", unit: "day", least: 0, most: 60, description: "From the approval of a supplier's details to the first payment to them. It gives time to notice a fraud." },
  { name: "newBankDetailWarningDays", label: "Point out new bank details for", unit: "day", least: 0, most: 365, description: "A payment run shows for so many days that the details are new." },
  { name: "rateDifferencePercent", label: "Difference from the approved rate", unit: "%", least: 1, most: 100, description: "In percent. An amount of the bank further away is refused as a slip." },
  { name: "matchDaysBefore", label: "Match entries before the bank line", unit: "day", least: 0, most: 365, description: "How many days earlier an entry is still suggested." },
  { name: "matchDaysAfter", label: "Match entries after the bank line", unit: "day", least: 0, most: 60, description: "How many days later an entry is still suggested." },
  { name: "forecastWeeks", label: "Weeks of the cash position", unit: "week", least: 1, most: 52, description: "How far the forecast looks ahead." },
  { name: "reconciledWithinDays", label: "Agree with the bank at least every", unit: "day", least: 1, most: 366, description: "In days. The company setup warns when it is longer ago." },
] as const;
const counted = (value: number, unit: string) => unit === "%" ? `${value}%` : `${value} ${unit}${value === 1 ? "" : "s"}`;
const choices = z.object({ newBankDetailDays: z.number(), newBankDetailWarningDays: z.number(), rateDifferencePercent: z.number(), matchDaysBefore: z.number(), matchDaysAfter: z.number(), forecastWeeks: z.number(), reconciledWithinDays: z.number(), receiptsNeedApproval: z.boolean(), transfersNeedApproval: z.boolean(), approverMayConfirm: z.boolean() });
export type PaymentChoices = z.infer<typeof choices>;
const settingsVersion = version.extend({ ...choices.shape, before: choices });
export type PaymentSettingsVersion = z.infer<typeof settingsVersion>;
export const paymentSettingsSchema = choices.extend({ versions: settingsVersion.array() });
const whole = (least: number, most: number) => z.number({ message: "Enter a number" }).int("Enter a whole number").min(least, `Enter ${least} or more`).max(most, `Enter at most ${most}`);
export const paymentSettingsFormSchema = z.object({ newBankDetailDays: whole(0, 60), newBankDetailWarningDays: whole(0, 365), rateDifferencePercent: whole(1, 100), matchDaysBefore: whole(0, 365), matchDaysAfter: whole(0, 60), forecastWeeks: whole(1, 52), reconciledWithinDays: whole(1, 366),
  receiptsNeedApproval: z.boolean(), transfersNeedApproval: z.boolean(), approverMayConfirm: z.boolean() });
export type PaymentSettingsFormValues = z.infer<typeof paymentSettingsFormSchema>;
const yes = (value: boolean) => value ? "Yes" : "No";
export const settingRows = (value: PaymentChoices) => [
  ...settingNumbers.map((item) => ({ label: item.label, value: counted(value[item.name], item.unit) })),
  { label: "Money received needs a second person", value: yes(value.receiptsNeedApproval) },
  { label: "Transfers between own accounts need a second person", value: yes(value.transfersNeedApproval) },
  { label: "Who approved payments may also record them as paid", value: yes(value.approverMayConfirm) },
];
/** What a version changes, with the old and the new value. */
export function settingChanges(version: PaymentSettingsVersion) {
  const before = settingRows(version.before);
  return settingRows(version).flatMap((row, index) => { const old = before[index]?.value; return old === row.value ? [] : [`${row.label}: ${old ?? "–"} → ${row.value}`]; }).join(" · ") || "The same as before";
}

export const csv = 0;
export const fileFields = [["Payment number", "Payment"], ["Day to pay", "Day"], ["Account it is paid from", "From account"], ["Name on the account", "Pay to"], ["Bank", "Bank"], ["Branch", "Branch"], ["SWIFT code", "SWIFT"], ["Account number", "Account number"], ["Currency", "Currency"], ["Amount", "Amount"], ["What it is for", "For"]].map(([label = "", heading = ""], field) => ({ value: String(field), label, heading }));
export const fieldNumber = (value: string) => ([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const).find((item) => String(item) === value);
const accountNumber = "7"; const amount = "9";
export const separators = [{ value: ",", label: "Comma ," }, { value: ";", label: "Semicolon ;" }, { value: "\t", label: "Tab" }, { value: "|", label: "Upright line |" }] as const;
export const fileDates = [["yyyy-MM-dd", "2026-12-31"], ["yyyyMMdd", "20261231"], ["dd/MM/yyyy", "31/12/2026"], ["dd-MM-yyyy", "31-12-2026"], ["dd.MM.yyyy", "31.12.2026"], ["MM/dd/yyyy", "12/31/2026, month first"]].map(([value = "", label = ""]) => ({ value, label }));
export const messageVersions = [{ value: "pain.001.001.03", label: "pain.001.001.03, read by most banks" }, { value: "pain.001.001.09", label: "pain.001.001.09, the newer version" }] as const;

export const fileSetupSchema = version.extend({ format: z.number(), columns: z.object({ field: z.number(), heading: z.string() }).array().nullish().transform((value) => value ?? []), separator: z.string().nullish().transform((value) => value || null), dateFormat: text, hasHeadings: z.boolean(), messageVersion: text, example: z.string() });
export type FileSetup = z.infer<typeof fileSetupSchema>;
export const fileSetupName = (setup: FileSetup) => setup.format === csv ? "CSV" : `ISO 20022, ${setup.messageVersion ?? "pain.001"}`;
export const fileSetupDetail = (setup: FileSetup) => setup.format !== csv ? null : [setup.columns.map((column) => column.heading).join(", "), `${separators.find((item) => item.value === setup.separator)?.label.split(" ")[0] ?? "Other"} between columns`,
  `dates like ${fileDates.find((item) => item.value === setup.dateFormat)?.label ?? setup.dateFormat ?? "–"}`, setup.hasHeadings ? "headings on the first line" : "no headings"].join(" · ");

const option = z.object({ value: z.string(), label: z.string() });
export const fileSetupFormSchema = z.object({ format: z.enum(["0", "1"]), columns: option.array(), headings: z.record(z.string(), z.string()), separator: chosen("Choose what stands between columns"), dateFormat: chosen("Choose how dates are written"), hasHeadings: z.boolean(), messageVersion: chosen("Choose the version") })
  .superRefine((value, context) => {
    if (value.format !== String(csv)) return;
    const has = (field: string) => value.columns.some((item) => item.value === field);
    if (!has(accountNumber) || !has(amount)) context.addIssue({ code: "custom", path: ["columns"], message: "A bank cannot pay without the account number and the amount" });
    if (value.hasHeadings) for (const column of value.columns) { const heading = value.headings[column.value]?.trim() ?? ""; if (!heading || heading.length > 50) context.addIssue({ code: "custom", path: ["headings", column.value], message: heading ? "Keep this within 50 characters" : "Enter a heading" }); }
  });
export type FileSetupFormValues = z.infer<typeof fileSetupFormSchema>;
/** The form starts from the set-up in use, or from the standard file. */
export function fileSetupValues(now: FileSetup | undefined): FileSetupFormValues {
  const table = now?.format === csv ? now : undefined; const label = (field: string) => ({ value: field, label: fileFields.find((item) => item.value === field)?.label ?? "Other" });
  return { format: now && now.format !== csv ? "1" : "0", columns: table ? table.columns.map((column) => label(String(column.field))) : fileFields.map((item) => label(item.value)),
    headings: { ...Object.fromEntries(fileFields.map((item) => [item.value, item.heading])), ...Object.fromEntries((table?.columns ?? []).map((column) => [String(column.field), column.heading])) },
    separator: separators.find((item) => item.value === table?.separator) ?? separators[0], dateFormat: fileDates.find((item) => item.value === table?.dateFormat) ?? fileDates[0] ?? null, hasHeadings: table?.hasHeadings ?? true,
    messageVersion: messageVersions.find((item) => item.value === now?.messageVersion) ?? messageVersions[0] };
}
export const paymentFilesPath = (company: LedgerCompany, account: string) => `${ledgerRoot}/payment-files?company=${encodeURIComponent(company.id)}&account=${encodeURIComponent(account)}`;

/** What the server says after a receipt or transfer: posted, or waiting for another person. */
export const recordedSchema = z.object({ id: z.string(), waits: z.boolean() });
export const moneyRequestSchema = z.object({ id: z.string(), date: z.string(), party: text, bankAccount: z.string(), currency, amount: z.number(), toBankAccount: text, toCurrency: currency.nullish().transform((value) => value ?? null), receivedAmount: z.number().nullish().transform((value) => value ?? null),
  reference: text, status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text });
export type MoneyRequest = z.infer<typeof moneyRequestSchema>;
