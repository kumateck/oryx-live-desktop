import { z } from "zod";
import { ledgerDate, roleLabel, ruleRoles } from "./ledger";

// The numbers are the server's.
export const factStatus = { waiting: 0, posted: 1, setAside: 2 } as const;
export const factStatusLabel = (status: number) => status === factStatus.posted ? "Posted" : status === factStatus.setAside ? "Set aside" : "Waiting";
const factTypes = ["Money introduced", "Goods received", "Supplier invoice", "Quality decision", "Purchase cost added", "Labour cost", "Overhead cost", "Batch charged", "Batch completed", "Finished goods rejected",
  "Goods delivered", "Overhead not shared", "Late cost added", "Supplier paid", "Supplier credit", "Creditor paid", "Customer paid", "Exchange difference on matching", "Material returned from a batch", "Lost or damaged stock"] as const;
// By the server's number, because other parts of the ledger bring numbers of their own.
const laterTypes: Readonly<Record<number, string>> = {
  20: "Material found", 21: "Customer credited", 22: "Customer credit cancelled", 23: "Purchase cost taken back", 30: "Open balances at the closing rate", 50: "Tax charged", 60: "Payment to a supplier returned", 61: "Payment to a creditor returned", 62: "Payment from a customer returned",
  63: "Money sent to another bank account", 64: "Money received from another bank account", 65: "Bank charge", 66: "Interest received", 67: "Interest paid to a bank", 80: "Asset bought",
  81: "Asset taken on", 82: "Depreciation of a month", 83: "Asset value changed", 84: "Asset sold or scrapped", 85: "Lease started", 86: "Lease interest of a month", 87: "Lease payment",
  88: "Lease changed or ended",
  90: "Loan drawn", 91: "Interest of a loan", 92: "Loan repaid", 93: "Fee of a bank", 94: "Deposit at a bank", 95: "Import papers paid", 96: "Import papers accepted", 98: "Loans split by due date", 99: "Guarantee called",
  100: "Expense claim approved", 101: "Advance paid to staff", 102: "Advance money given back", 103: "Expense claim paid", 104: "Petty cash spent", 105: "Petty cash moved",
  106: "Petty cash counted", 107: "Service billed", 108: "Prepaid cost used", 109: "Project finished", 110: "Payroll approved", 111: "Payroll debt paid", 112: "Difference on a payroll debt",
  113: "Leave or end of service set", 120: "Goods sold to a group company", 121: "Goods bought from a group company", 122: "Claim on a group company", 123: "Debt to a group company",
  124: "Money received from a group company", 125: "Money paid to a group company", 126: "Set-off with a group company", 127: "Share in a company bought", 128: "Share in a company sold",
  130: "Supplier rebate recorded", 131: "Supplier rebate claimed", 132: "Supplier rebate credited", 133: "Supplier rebate claim reduced",
  140: "Expected losses set", 141: "Customer debt written off", 142: "Written-off debt paid after all",
};
const factTypeNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 30, 50, 60, 61, 62, 63, 64, 65, 66, 67, 80, 81, 82, 83, 84, 85, 86, 87, 88, 90, 91, 92, 93, 94, 95, 96, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 120, 121, 122, 123, 124, 125, 126, 127, 128, 130, 131, 132, 133, 140, 141, 142] as const;
export const factTypeNumber = (value: string | undefined) => factTypeNumbers.find((item) => String(item) === value);
export const factTypeLabel = (type: number) => factTypes[type] ?? laterTypes[type] ?? "Other";
/** "rawStock" reads as "raw stock". */
export const amountLabel = (name: string) => name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);

const text = z.string().nullish().transform((value) => value?.trim() || null);
export const factSchema = z.object({ id: z.string(), type: z.number(), date: z.string(), reference: text, description: z.string(), status: z.number(), attempts: z.number(), waitReason: text, dismissedBy: text, dismissReason: text,
  entry: z.object({ id: z.string(), number: z.number().nullish(), status: z.number() }).nullish() });
export type LedgerFact = z.infer<typeof factSchema>;
/** Saved but not tried yet: ORYX posts it within seconds, so the list looks again. */
export const beingPosted = (fact: LedgerFact) => fact.status === factStatus.waiting && fact.attempts === 0;

const ruleLine = z.object({ side: z.number(), role: z.number(), amount: z.string() });
export const ruleSchema = z.object({ id: z.string(), ownMayApprove: z.boolean().default(false), type: z.number(), version: z.number(), fromDate: z.string(), lines: ruleLine.array(), differenceRole: z.number().nullish(), pack: text, status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type PostingRule = z.infer<typeof ruleSchema>;
export const factTypeSchema = z.object({ type: z.number(), amounts: z.string().array() });
export type FactType = z.infer<typeof factTypeSchema>;
export const ruleTitle = (rule: PostingRule) => `${factTypeLabel(rule.type)}, version ${rule.version} from ${ledgerDate(rule.fromDate)}`;
export const lineSentence = (line: PostingRule["lines"][number]) => `${line.side === 0 ? "Debit" : "Credit"} ${roleLabel(line.role)}: ${amountLabel(line.amount)}`;

const option = z.object({ value: z.string(), label: z.string() });
const ruleFormLine = z.object({ side: z.enum(["0", "1"]), role: z.string().min(1, "Choose what the account is used for"), amount: z.string() });
export const ruleFormSchema = z.object({
  type: option.nullable().refine((value): boolean => Boolean(value), "Choose what the rule is for"),
  fromDate: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the first day of the rule"),
  difference: option.nullable(), lines: ruleFormLine.array().min(2, "A rule needs at least two lines").max(60, "A rule has at most 60 lines"),
});
export type RuleFormValues = z.infer<typeof ruleFormSchema>;
export const roleOptions = ruleRoles;

/** The newest approved version of each kind that applies on a day. */
export function rulesInUse(rules: readonly PostingRule[], today: string): Set<string> {
  const best = new Map<number, PostingRule>();
  for (const rule of rules) {
    if (rule.status !== 1 || rule.fromDate.slice(0, 10) > today) continue;
    const known = best.get(rule.type);
    if (!known || rule.fromDate > known.fromDate || (rule.fromDate === known.fromDate && rule.version > known.version)) best.set(rule.type, rule);
  }
  return new Set([...best.values()].map((rule) => rule.id));
}
