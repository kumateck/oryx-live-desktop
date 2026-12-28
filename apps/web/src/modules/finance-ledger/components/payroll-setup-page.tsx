import { useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { usePayrollSetupQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { payrollSetupSchema } from "../lib/payroll";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { PayDepartments } from "./pay-departments";
import { PayItems } from "./pay-items";
import { SmallestGroup } from "./smallest-group";

function Setup({ company }: { company: LedgerCompany }) {
  const query = usePayrollSetupQuery({ ...ledgerAudit.payrollSetup, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? payrollSetupSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The payroll setup could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading payroll setup" className="space-y-4"><Skeleton className="h-56 w-full" /><Skeleton className="h-40 w-full" /></div>;
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto"><PayDepartments company={company} setup={parsed.data} /><PayItems company={company} setup={parsed.data} /><SmallestGroup company={company} setup={parsed.data} /></div>;
}

/** Where the cost of each department goes, what each pay item is, and how small a group a figure may stand for. */
export function PayrollSetupPage() {
  return <LedgerFrame title="Payroll setup" description="Where payroll goes in the books. A change counts for payrolls brought in after it; those already in the books keep their figures.">
    {(company) => <Setup key={company.id} company={company} />}
  </LedgerFrame>;
}
