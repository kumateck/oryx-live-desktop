import { ledgerAudit, ledgerKeys as k } from "./ledger";

/** Depreciation and lease interest are both one run a month; only the words, keys and addresses differ. */
export const monthRuns = {
  depreciation: { audit: ledgerAudit.depreciation, prepareKey: k.prepareDepreciation, approveKey: k.approveDepreciation, rejectKey: k.rejectDepreciation, title: "Depreciation", noun: "depreciation", thing: "Asset", amount: "Depreciation",
    description: "One entry a month for all assets, dated on its last day. Months go in order, and a month is charged once.", nothing: "No asset has depreciation to charge." },
  interest: { audit: ledgerAudit.leaseInterest, prepareKey: k.prepareLeaseInterest, approveKey: k.approveLeaseInterest, rejectKey: k.rejectLeaseInterest, title: "Lease interest", noun: "lease interest", thing: "Lease", amount: "Interest",
    description: "One entry a month for all leases on the balance sheet: the interest, and the exchange difference of debts in other currencies.", nothing: "No lease has interest to charge." },
} as const;
export type RunKind = keyof typeof monthRuns;
