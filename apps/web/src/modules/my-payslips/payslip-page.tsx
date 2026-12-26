import { useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { PayslipView } from "@/shared/payroll/payslip-view";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { myPayslipsApi, myPayslipsRoot } from "./api";

const list = { label: "My payslips", to: myPayslipsRoot };
function Detail({ id }: { id: string }) {
  const query = myPayslipsApi.useMyPayslipQuery(id);
  if (query.isLoading) return <DetailPageSkeleton label="Loading your payslip" groups={4} />;
  if (query.currentData) return <PayslipView row={query.currentData} title="My payslip" list={list} />;
  return <section className="page-fill"><PageHeader title="My payslip" crumbs={[list, { label: "Payslip" }]} />
    <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server did not return this payslip."}</p>
      <Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;
}
/** One of the signed-in person's own payslips, to read and print. */
export function MyPayslipPage() {
  const { id } = useParams();
  return id ? <Detail key={id} id={id} /> : <p role="alert">Payslip ID is missing.</p>;
}
