import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { departmentApi, departmentAudit } from "@/modules/departments/departments";
import { correctionPermissions, type CorrectionPeriod } from "@/shared/attendance/corrections-api";
import { useAccess } from "@/shared/auth/use-access";
import { utcBoundary } from "@/shared/format/date-boundary";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { CorrectionDialog, type CorrectionStart } from "./correction-dialog";
import { CorrectionsTable } from "./corrections-table";
import { MissingTable } from "./missing-table";

interface Filters { range: DateRange | null; department: { value: string; label: string } | null }
/** The server reads at most 92 days of exceptions at once. */
const longest = 92;
const daysBetween = (from: Date, to: Date) => Math.round((Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 86_400_000) + 1;
const lastWeek = (): DateRange => { const to = new Date(); return { from: new Date(to.getFullYear(), to.getMonth(), to.getDate() - 6), to }; };

/** Where HR completes clock-ins and clock-outs the attendance system missed, and sees who entered what. */
export function AttendanceCorrectionsPage() {
  const access = useAccess();
  const search = usePageSearch("staff");
  const [adding, setAdding] = useState<{ start: CorrectionStart | null } | null>(null);
  const form = useForm<Filters>({ defaultValues: { range: lastWeek(), department: null } });
  const [range, department] = useWatch({ control: form.control, name: ["range", "department"] });
  const departments = departmentApi.useGetApiV1DepartmentQuery({ ...departmentAudit, page: 1, pageSize: 500 });
  const from = range?.from, to = range?.to ?? from;
  const period: CorrectionPeriod | null = from && to && daysBetween(from, to) <= longest ? { startDate: utcBoundary(from), endDate: utcBoundary(to), ...(department ? { departmentId: department.value } : {}) } : null;
  const seesMissing = access.has("CanViewAttendanceExceptionsReport");
  const fields: WizardField<Filters>[] = [
    { type: InputTypes.RANGE, name: "range", label: "Period", maxDate: new Date(), required: true },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", placeholder: "All departments", options: (departments.data?.data ?? []).flatMap((row) => row.id && row.name ? [{ value: row.id, label: row.name }] : []) },
  ];
  const entered = period ? <CorrectionsTable period={period} search={search} /> : null;
  return <section className="page-fill">
    <PageHeader title="Attendance corrections" crumbs={[{ label: "Human resources" }, { label: "Attendance corrections" }]}
      actions={access.has(correctionPermissions.create) ? <Button size="sm" onClick={() => setAdding({ start: null })}>Enter a missing time</Button> : undefined} />
    <FormWizard form={form} fields={fields} className="sm:grid-cols-2" />
    {period ? null : <p role="alert" className="text-sm text-destructive">Choose a period of {longest} days or fewer.</p>}
    {period && seesMissing ? <Tabs defaultValue="missing" className="flex min-h-0 flex-1 flex-col">
      <TabsList aria-label="Attendance corrections"><TabsTrigger value="missing">Missing times</TabsTrigger><TabsTrigger value="entered">Entered by HR</TabsTrigger></TabsList>
      <TabsContent value="missing" className="flex min-h-0 flex-1 flex-col"><MissingTable period={period} search={search} onEnter={(start) => setAdding({ start })} /></TabsContent>
      <TabsContent value="entered" className="flex min-h-0 flex-1 flex-col">{entered}</TabsContent>
    </Tabs> : entered}
    {adding ? <CorrectionDialog start={adding.start} onClose={() => setAdding(null)} /> : null}
  </section>;
}
