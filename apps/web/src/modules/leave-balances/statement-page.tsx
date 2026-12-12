import { useMemo, useState } from "react";
import { CalendarDays, PlusCircle, Settings2 } from "lucide-react";
import { useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { DropdownButton } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { leaveBalanceApi, leaveBalancePermissions as keys, statementSchema } from "@/shared/leave/leave-balance-api";
import { LeaveFigures, LeaveLines, LeaveYears } from "@/shared/leave/statement-view";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { AdjustDialog, YearlyDaysDialog } from "./change-dialogs";

const crumb = { label: "Leave balances", to: "/hr/leave-balances" };

/** One person's leave year, with every line that makes up the balance. */
function Statement({ employeeId }: { employeeId: string }) {
  const [year, setYear] = useState<number | undefined>();
  const [dialog, setDialog] = useState<"adjust" | "days" | null>(null);
  const query = leaveBalanceApi.useLeaveStatementQuery({ employeeId, ...(year === undefined ? {} : { year }) });
  const parsed = useMemo(() => query.data ? statementSchema.safeParse(query.data) : null, [query.data]);
  const statement = parsed?.success ? parsed.data : null;
  if (query.isLoading) return <DetailPageSkeleton label="Loading leave record" groups={1} />;
  if (query.error || !statement) return <section className="page-fill"><PageHeader title="Leave record" crumbs={[crumb, { label: "Leave record" }]} />
    <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned a leave record the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;
  const { balance } = statement;
  return <section className="page-fill">
    <PageHeader title={balance.employeeName} crumbs={[crumb, { label: balance.employeeName }]} actions={<DropdownButton label="Change leave" icon={Settings2} items={[
      { id: "adjust", label: "Add or remove days", icon: PlusCircle, require: keys.adjust, onSelect: () => setDialog("adjust") },
      { id: "days", label: "Set days a year", icon: CalendarDays, require: statement.entitlementId ? keys.editEntitlement : keys.addEntitlement, onSelect: () => setDialog("days") }]} />} />
    <p className="text-sm text-muted-foreground">{[balance.staffNumber, balance.department, balance.designation].filter(Boolean).join(" · ")}</p>
    {balance.confirmed ? null : <p role="status" className="rounded-md border p-3 text-sm">This balance started from the figure held before leave was recorded line by line. Check it, then confirm it under Enter starting balances.</p>}
    <LeaveFigures statement={statement} />
    <LeaveYears statement={statement} onChange={setYear} />
    <LeaveLines statement={statement} refreshing={query.isFetching} />
    {dialog === "adjust" ? <AdjustDialog balance={balance} onClose={() => setDialog(null)} /> : null}
    {dialog === "days" ? <YearlyDaysDialog statement={statement} onClose={() => setDialog(null)} /> : null}
  </section>;
}

export function LeaveStatementPage() {
  const { id } = useParams();
  return id ? <Statement key={id} employeeId={id} /> : <p role="alert">The employee is missing from the address.</p>;
}
