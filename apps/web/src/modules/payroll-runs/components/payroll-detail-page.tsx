import { MissingApprovalNotice } from "@/shared/approvals/missing-approval-notice";
import { useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { useAccess } from "@/shared/auth/use-access";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { ModelApprovalHistory } from "@/shared/approvals/model-history";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { payrollApi } from "../api/payroll-api";
import { payrollRoot, payrollAudit, PayrollStatus, statuses, payrollPermissions as p } from "../schemas/contracts";
import { PayrollActions } from "./payroll-actions";
import { PayrollPayslips } from "./payroll-payslips";
import { PayrollPayChanges } from "./payroll-pay-changes";
import { PayrollChecks } from "./payroll-checks";
import { bankAdviceReady } from "../lib/integrity";
import { PayrollExports } from "./payroll-exports";
import { money } from "../lib/money";
function Detail({ id }: { id: string }) {
  const { has } = useAccess();
  const query = payrollApi.usePayrollRunQuery(id, { refetchOnMountOrArgChange: true });
  const row = query.currentData;
  if (query.isLoading) return <DetailPageSkeleton label="Loading payroll run" groups={4} />;
  if (query.error || row?.id !== id)
    return (
      <section role="alert" className="space-y-3">
        <h1 className="font-semibold">Payroll run unavailable</h1>
        <p>{query.error ? apiErrorMessage(query.error) : "The server did not return this payroll run."}</p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Retry
        </Button>
      </section>
    );
  return (
    <article className="space-y-4">
      <PageHeader
        title={`Payroll · ${formatDate(row.periodStart)} – ${formatDate(row.periodEnd)}`}
        crumbs={[{ label: "Payroll runs", to: payrollRoot }, { label: "Run details" }]}
        actions={<PayrollActions row={row} onChanged={() => void query.refetch()} />}
      />
      {row.status === PayrollStatus.Draft ? <MissingApprovalNotice type="PayrollRun" /> : null}
      <KeyFacts>
        <KeyFact label="Status" value={<span className="inline-flex flex-wrap items-center gap-2">{statuses[row.status]}
          {row.status === PayrollStatus.PendingApproval ? <ApprovalAssignee modelType="PayrollRun" modelId={id} /> : null}</span>} />
        <KeyFact label="Generated employees" value={row.employeeCount} />
        <KeyFact label="Gross pay (GHS)" value={money(row.totalGrossPay)} />
        <KeyFact label="Net pay (GHS)" value={money(row.totalNetPay)} />
        <KeyFact label="PAYE (GHS)" value={money(row.totalPayeTax)} />
      </KeyFacts>
      <dl className="grid gap-3 rounded-md border p-3 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-muted-foreground">SSNIT employee (GHS)</dt>
          <dd>{money(row.totalSsnitEmployeeContribution)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">SSNIT employer (GHS)</dt>
          <dd>{money(row.totalSsnitEmployerContribution)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Created</dt>
          <dd>{formatDateTime(row.createdAt)}</dd>
        </div>
      </dl>
      <p className="text-sm text-muted-foreground">
        Everyone employed during the period must have a payslip before this run can be approved, and nobody's dates or unpaid leave may have changed since it was
        submitted. The person who prepared it, or who changed pay it uses, cannot approve it.
      </p>
      {has(p.payslip) && row.status < PayrollStatus.Approved ? <PayrollChecks id={id} /> : null}
      {has(p.payslip) ? (
        <PayrollPayslips id={id} />
      ) : (
        <p className="text-sm text-muted-foreground">Payslip access is required to inspect the generated employee breakdown.</p>
      )}
      {has(p.compensation) && row.employeeCount > 0 ? <PayrollPayChanges id={id} /> : null}
      <PayrollExports id={id} approved={bankAdviceReady(row)} />
      <ModelApprovalHistory id={id} model="PayrollRun" audit={payrollAudit} />
    </article>
  );
}
export function PayrollDetailPage() {
  const { id } = useParams();
  return id ? <Detail key={id} id={id} /> : <p role="alert">Payroll run ID is missing.</p>;
}
