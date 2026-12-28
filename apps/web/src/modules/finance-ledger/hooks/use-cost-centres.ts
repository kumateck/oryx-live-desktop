import { useMemo } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { useCostCentresQuery } from "../api/budget-api";
import { costCentreSchema } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** The open cost centres to choose from. Empty for a person who may not see them, and for a company without any; then a form does not ask. */
export function useCostCentres(company: LedgerCompany) {
  const { has } = useAccess();
  const query = useCostCentresQuery({ ...ledgerAudit.costCentres, companyId: company.id }, { skip: !has(ledgerKeys.viewCostCentres), refetchOnMountOrArgChange: true });
  return useMemo(() => {
    const parsed = costCentreSchema.array().safeParse(query.currentData ?? []);
    return (parsed.success ? parsed.data : []).filter((item) => !item.isClosed).map((item) => ({ value: item.id, label: `${item.code} ${item.name}` }));
  }, [query.currentData]);
}
