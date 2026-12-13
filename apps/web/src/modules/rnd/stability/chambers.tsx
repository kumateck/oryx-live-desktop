import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { InputTypes } from "@/shared/forms/input-types";
import { dated, sentDay, sentDayOrNull, writtenDay } from "@/shared/hr/hr-records";
import { day } from "@/shared/shifts/calendar";
import { PageHeader } from "@/shared/navigation/page-header";
import { ActionForm } from "../components/action-form";
import { PagedList, Two, cols } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type Chamber } from "../lib/api";
import { amount, asNumber, maybeNumber, needed, optional, orNull, textOrNull } from "../lib/values";

/** Calibration counts until the end of its last day. */
export const outOfCalibration = (chamber: Chamber) => !chamber.calibrationDueDate || chamber.calibrationDueDate.slice(0, 10) < day(new Date());
export const chamberHolds = (chamber: Chamber) => `${amount(chamber.targetTemperature) ?? "?"} °C${chamber.targetHumidity === null || chamber.targetHumidity === undefined ? "" : `, ${amount(chamber.targetHumidity) ?? ""} % RH`}`;

const schema = z.object({ code: needed("Enter the chamber's code", 100), name: needed("Name the chamber", 255), conditionType: optional(255), temperature: z.number("Enter the temperature"), humidity: maybeNumber.refine((value) => !(value < 0 || value > 100), "Enter 0 to 100"), last: z.date().nullable(), due: dated("Enter when calibration is due") });
function ChamberDialog({ chamber, onClose }: { chamber?: Chamber | undefined; onClose: () => void }) {
  const [create] = rndApi.usePostApiV1RndStabilityChambersMutation(), [save] = rndApi.usePutApiV1RndStabilityChambersByIdMutation();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { code: chamber?.code ?? "", name: chamber?.name ?? "", conditionType: chamber?.conditionType ?? "", temperature: chamber?.targetTemperature ?? Number.NaN, humidity: asNumber(chamber?.targetHumidity), last: writtenDay(chamber?.lastCalibratedAt), due: writtenDay(chamber?.calibrationDueDate) } });
  return <ActionForm require={keys.manageChambers} title={chamber ? `Edit ${chamber.name ?? "chamber"}` : "New stability chamber"} description="A study can only use a chamber that holds its condition and is in calibration." form={form} submitLabel={chamber ? "Save" : "Add chamber"} done={chamber ? "Chamber saved" : "Chamber added"} onClose={onClose}
    fields={[{ type: InputTypes.TEXT, name: "code", label: "Code", required: true }, { type: InputTypes.TEXT, name: "name", label: "Name", required: true }, { type: InputTypes.NUMBER, name: "temperature", label: "Temperature, °C", required: true }, { type: InputTypes.NUMBER, name: "humidity", label: "Humidity, % RH", min: 0, max: 100 },
      { type: InputTypes.DATE, name: "last", label: "Last calibrated" }, { type: InputTypes.DATE, name: "due", label: "Calibration due", required: true }, { type: InputTypes.TEXT, name: "conditionType", label: "Used for", placeholder: "Long-term", className: "md:col-span-2" }]}
    run={(values) => {
      const body = { code: values.code, name: values.name, conditionType: textOrNull(values.conditionType), targetTemperature: values.temperature, targetHumidity: orNull(values.humidity), lastCalibratedAt: sentDayOrNull(values.last), calibrationDueDate: values.due ? sentDay(values.due) : null };
      return chamber?.id ? save({ ...audit, id: chamber.id, domainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest: body }) : create({ ...audit, domainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest: body });
    }} />;
}

export function ChambersPage() {
  const [editing, setEditing] = useState<{ chamber?: Chamber } | null>(null), table = useServerTable();
  const query = rndApi.useGetApiV1RndStabilityChambersQuery({ ...audit, page: table.page, pageSize: table.pageSize });
  const columns = useMemo(() => cols<Chamber>([
    { id: "name", header: "Chamber", text: (row) => row.name, cell: (row) => <Two main={row.name} sub={row.code} /> }, { id: "holds", header: "Holds", text: chamberHolds }, { id: "use", header: "Used for", text: (row) => row.conditionType }, { id: "last", header: "Last calibrated", size: 150, text: (row) => formatDate(row.lastCalibratedAt) },
    { id: "due", header: "Calibration due", size: 180, text: (row) => row.calibrationDueDate ? `${formatDate(row.calibrationDueDate) ?? ""}${outOfCalibration(row) ? ", overdue" : ""}` : "Not recorded", cell: (row) => <span className={outOfCalibration(row) ? "text-destructive" : undefined}>{row.calibrationDueDate ? `${formatDate(row.calibrationDueDate) ?? ""}${outOfCalibration(row) ? ", overdue" : ""}` : "Not recorded"}</span> },
  ], (chamber) => ({ label: chamber.name ?? "this chamber", items: [{ id: "edit", label: "Edit", icon: Pencil, require: keys.manageChambers, onSelect: () => setEditing({ chamber }) }] })), []);
  return <section className="page-fill"><PageHeader title="Stability chambers" crumbs={[]} actions={<PermissionGuard require={keys.manageChambers}><Button type="button" size="sm" onClick={() => setEditing({})}><Plus />New chamber</Button></PermissionGuard>} />
    <PagedList label="Stability chambers" query={query} table={table} columns={columns} emptyTitle="No chambers" emptyDescription="Add the chambers samples are stored in." />
    {editing ? <ChamberDialog chamber={editing.chamber} onClose={() => setEditing(null)} /> : null}</section>;
}
