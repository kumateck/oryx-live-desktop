import { useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PayslipView } from "@/shared/payroll/payslip-view";
import { payrollApi } from "../api/payroll-api";
import { payrollRoot } from "../schemas/contracts";
function Detail({ id }: { id: string }) {
  const query = payrollApi.usePayrollPayslipQuery(id, { refetchOnMountOrArgChange: true });
  const row = query.currentData;
  if (query.isLoading) return <DetailPageSkeleton label="Loading payslip" groups={4} />;
  if (query.error || row?.id !== id)
    return (
      <section role="alert" className="space-y-3">
        <h1 className="font-semibold">Payslip unavailable</h1>
        <p>{query.error ? apiErrorMessage(query.error) : "The server did not return this payslip."}</p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Retry
        </Button>
      </section>
    );
  return <PayslipView row={row} title={`Payslip · ${row.employeeName}`} list={{ label: "Payroll runs", to: payrollRoot }} />;
}
export function PayslipPage() {
  const { id } = useParams();
  return id ? <Detail key={id} id={id} /> : <p role="alert">Payslip ID is missing.</p>;
}
