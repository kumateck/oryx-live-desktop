import { useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { hrApi } from "@/shared/api/generated/hr";
import { identityApi } from "@/shared/api/generated/identity";
import { attendanceUploadApi } from "@/shared/attendance/upload-api";
import { AttendanceUploadOutcome } from "@/shared/attendance/upload-outcome";
import { attendanceUnreported, attendanceUploadSchema, type AttendanceUploadResult } from "@/shared/attendance/upload-result";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { RosterOutcome } from "@/shared/shifts/roster-outcome";
import { rosterResultSchema, rosterUnreported, type RosterResult } from "@/shared/shifts/roster-result";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { uploadApi } from "../api/upload-api";
import { attendance, productStock, shiftSchedule } from "../lib/sheets";
import { uploadPermissions } from "../lib/upload-center";
import { saveUrl } from "../lib/workbook";
import { useDepartments } from "../hooks/use-departments";
import { StockTopUpTab } from "./stock-top-up-tab";
import { StockMigrationTab } from "./stock-migration-tab";
import { UploadSheet } from "./upload-sheet";

const audit = { module: "Settings", subModule: "Configurations" } as const;
const divisions = [{ value: "0", label: "Beta-lactam" }, { value: "1", label: "Non-beta-lactam" }] as const;

function Choice({ label, children }: { label: string; children: React.ReactNode }) { return <div className="space-y-1 text-sm"><span>{label}</span>{children}</div>; }
function Fixed({ value }: { value: string }) { return <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm">{value}</p>; }
async function template(request: Promise<{ data: string } | { error: Parameters<typeof apiErrorMessage>[0] }>, name: string) {
  const result = await request;
  if ("error" in result) return apiErrorMessage(result.error);
  saveUrl(result.data, name);
  return null;
}

function ProductTab() {
  const user = useCurrentUser();
  const own = identityApi.useGetApiV1DepartmentByDepartmentIdQuery(user?.departmentId ? { ...audit, departmentId: user.departmentId } : skipToken);
  const ownDivision = own.data?.division === 0 || own.data?.division === 1 ? own.data.division : null;
  const [chosen, setChosen] = useState<"0" | "1">("0");
  const division = user?.departmentId ? ownDivision : chosen === "1" ? 1 : 0;
  const [upload] = uploadApi.useUploadProductStockMutation();
  const [download] = uploadApi.useProductTemplateMutation();
  return <UploadSheet profile={productStock} require={uploadPermissions.product} ready={null}
    options={<Choice label="Division">{user?.departmentId ? <Fixed value={division === null ? (own.isLoading ? "Loading…" : "Your department has no division") : divisions[division].label} />
      : <Select value={chosen} onValueChange={(value) => setChosen(value === "1" ? "1" : "0")}><SelectTrigger aria-label="Division" className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>{divisions.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>}</Choice>}
    template={{ label: "Download template", download: () => division === null ? Promise.resolve("Your department's division could not be found. Ask an administrator to set it.")
      : template(download({ division, ...(user?.departmentId ? { departmentId: user.departmentId } : {}) }), "product-stock-template.xlsx") }}
    submit={async (file) => { const result = await upload({ file }); return "error" in result ? apiErrorMessage(result.error) : null; }} />;
}

function AttendanceTab() {
  const [outcome, setOutcome] = useState<AttendanceUploadResult | null>(null);
  const [upload] = attendanceUploadApi.useUploadAttendanceExportMutation();
  return <div className="space-y-3">{outcome ? <section aria-label="Attendance upload result" className="rounded-lg border bg-card p-4"><AttendanceUploadOutcome result={outcome} /></section> : null}
    <UploadSheet profile={attendance} require={uploadPermissions.attendance} ready={null} options={<p className="text-sm text-muted-foreground md:col-span-3">The file can cover several days. Records already in Oryx are not repeated.</p>}
      submit={async (file) => { setOutcome(null); const result = await upload({ file }); if ("error" in result) return apiErrorMessage(result.error);
        const reported = attendanceUploadSchema.safeParse(result.data); if (!reported.success) return attendanceUnreported; setOutcome(reported.data); return null; }} /></div>;
}

function ScheduleTab() {
  const departments = useDepartments();
  const [department, setDepartment] = useState<SelectOption | null>(null);
  const [shift, setShift] = useState<string>("");
  const [outcome, setOutcome] = useState<RosterResult | null>(null);
  const shifts = hrApi.useGetApiV1ShiftSchedulesDepartmentByIdQuery(department ? { module: "Management", subModule: "Shift Upload", id: department.value } : skipToken);
  const [upload] = uploadApi.useUploadShiftAssignmentsMutation();
  const options = (shifts.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: item.scheduleName ?? "Shift schedule" }] : []);
  return <div className="space-y-3">{outcome ? <section aria-label="Upload result" className="rounded-lg border bg-card p-4"><RosterOutcome result={outcome} /></section> : null}
  <UploadSheet profile={shiftSchedule} require={uploadPermissions.schedule} ready={!department ? "Choose the department." : !shift ? "Choose the shift schedule." : null}
    options={<>
      <Choice label="Department"><SearchableSelect clearable={false} label="Department" value={department} onChange={(next) => { if (!next) return; setDepartment(next); setShift(""); }} loadOptions={departments.loadOptions} placeholder="Choose a department" /></Choice>
      <Choice label="Shift schedule"><Select value={shift} onValueChange={setShift} disabled={!department}><SelectTrigger aria-label="Shift schedule" className="w-full"><SelectValue placeholder={department ? options.length ? "Choose a schedule" : "No schedules for this department" : "Choose the department first"} /></SelectTrigger>
        <SelectContent>{options.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></Choice>
    </>}
    submit={async (file) => { if (!department || !shift) return "Choose the department and shift schedule."; setOutcome(null);
      const result = await upload({ file, departmentId: department.value, shiftId: shift }); if ("error" in result) return apiErrorMessage(result.error);
      const reported = rosterResultSchema.safeParse(result.data); if (!reported.success) return rosterUnreported; setOutcome(reported.data); return null; }} /></div>;
}

const tabs = [
  { id: "material", label: "Material stock", require: uploadPermissions.material, Panel: StockMigrationTab },
  { id: "topup", label: "Migration stock top-up", require: uploadPermissions.material, Panel: StockTopUpTab },
  { id: "product", label: "Product stock", require: uploadPermissions.product, Panel: ProductTab },
  { id: "attendance", label: "Attendance", require: uploadPermissions.attendance, Panel: AttendanceTab },
  { id: "schedule", label: "Shift schedule", require: uploadPermissions.schedule, Panel: ScheduleTab },
] as const;

/** Bulk uploads of material and product stock, attendance and shift assignments, each checked row by row before it is sent. */
export function UploadCenterPage() {
  const { allows } = useAccess();
  const shown = tabs.filter((tab) => allows(tab.require));
  const [topUpOpened, setTopUpOpened] = useState(false);
  const [tab, setTab] = useState<string>(shown[0]?.id ?? "material");
  return <section className="min-w-0 space-y-4">
    <SettingsHeader title="Upload Center" description="Upload a filled sheet, check and correct its rows, then submit." />
    {shown.length === 0 ? <p className="text-sm text-muted-foreground">You may not make any of these uploads.</p>
      : <Tabs value={tab} onValueChange={(value) => { setTab(value); if (value === "topup") setTopUpOpened(true); }}><TabsList className="h-auto max-w-full flex-wrap justify-start">{shown.map((item) => <TabsTrigger key={item.id} value={item.id}>{item.label}</TabsTrigger>)}</TabsList>
        {shown.map((item) => <TabsContent key={item.id} value={item.id} {...(item.id === "topup" && topUpOpened ? { forceMount: true } : {})} className="pt-3 data-[state=inactive]:hidden"><item.Panel /></TabsContent>)}</Tabs>}
  </section>;
}
