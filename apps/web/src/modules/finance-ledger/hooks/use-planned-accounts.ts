import { useMemo } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { useLedgerAccountsQuery } from "../api/ledger-api";
import { accountSchema, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

const [income, expense] = [3, 4];
/** The open accounts a budget can plan. The list of accounts has its own key. */
export function usePlannedAccounts(company: LedgerCompany, costsOnly = false) {
  const { has } = useAccess(); const allowed = has(ledgerKeys.viewAccounts);
  const query = useLedgerAccountsQuery({ ...ledgerAudit.accounts, companyId: company.id }, { skip: !allowed, refetchOnMountOrArgChange: true });
  const options = useMemo(() => {
    const parsed = accountSchema.array().safeParse(query.currentData ?? []);
    return (parsed.success ? parsed.data : []).filter((item) => !item.isClosed && (item.type === expense || (!costsOnly && item.type === income))).map((item) => ({ value: item.id, label: `${item.number} ${item.name}` }));
  }, [costsOnly, query.currentData]);
  return { options, problem: allowed ? null : "You need access to the list of accounts to choose one here." };
}
