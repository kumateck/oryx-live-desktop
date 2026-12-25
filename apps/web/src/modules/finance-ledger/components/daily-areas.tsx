import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link2, Unlink } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ReasonDialog, TableMenu } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useDailyAreasQuery, useSwitchDailyAreaMutation } from "../api/daily-api";
import { useRead } from "../hooks/use-read";
import { areaLabel, areaNumber, dailyAreas, dailyAreaSchema, switchOnFormSchema, type DailyArea, type SwitchOnFormValues } from "../lib/daily";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<DailyArea>();

function ConnectDialog({ company, area, onClose }: { company: LedgerCompany; area: DailyArea; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.switchDaily); const [change, changing] = useSwitchDailyAreaMutation(); const [message, setMessage] = useState("");
  const [today] = useState(() => dayInBooks(company));
  const form = useForm<SwitchOnFormValues>({ resolver: zodResolver(switchOnFormSchema), defaultValues: { from: today } });
  const fields: WizardField<SwitchOnFormValues>[] = [{ type: InputTypes.DATE, name: "from", label: "First day", required: true, minDate: today ?? undefined, description: "Work of earlier days is not read." }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const number = areaNumber(area.area); if (!values.from || number === undefined) return;
    setMessage("");
    const result = await change({ ...ledgerAudit.daily, companyId: company.id, area: number, domainEntitiesFinanceLedgerSwitchFinanceDailyAreaRequest: { on: true, fromDate: dateText(values.from), reason: null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${areaLabel(area.area)} connected`); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Connect ${areaLabel(area.area).toLowerCase()}?`} description={`From that day the books of ${company.legalName} hear about this work by themselves. Nothing changes for the people who do the work.`} form={form} fields={fields} columns=""
    submitLabel="Connect" busy={changing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function DisconnectDialog({ company, area, onClose }: { company: LedgerCompany; area: DailyArea; onClose: () => void }) {
  const [change] = useSwitchDailyAreaMutation();
  return <ReasonDialog title={`Disconnect ${areaLabel(area.area).toLowerCase()}?`} description="From now on this work no longer reaches the books. What is already there stays, and what is waiting is still read. Work done while it is off is not read later." label="Reason" confirmLabel="Disconnect" busyLabel="Disconnecting…" maxLength={500}
    require={ledgerKeys.switchDaily} onClose={onClose} onConfirm={async (reason) => {
      const number = areaNumber(area.area); if (number === undefined) return "This area is not known here.";
      const result = await change({ ...ledgerAudit.daily, companyId: company.id, area: number, domainEntitiesFinanceLedgerSwitchFinanceDailyAreaRequest: { on: false, fromDate: null, reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`${areaLabel(area.area)} disconnected`); return null;
    }} />;
}

/** Which daily work the books of this company hear about. */
export function DailyAreas({ company }: { company: LedgerCompany }) {
  const [changing, setChanging] = useState<DailyArea | null>(null);
  const query = useDailyAreasQuery({ ...ledgerAudit.daily, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, dailyAreaSchema.array(), "The areas of daily work could not be read.");
  const columns = useMemo(() => column.columns([
    column.accessor("area", { header: "Daily work", size: 330, cell: ({ row: { original: item } }) => twoLines(<span className="font-medium">{areaLabel(item.area)}</span>, dailyAreas[item.area]?.detail) }),
    column.accessor("on", { header: "Books", size: 270, cell: ({ row: { original: item } }) => twoLines(<Badge variant={item.on ? "default" : "outline"}>{item.on ? "Connected" : "Not connected"}</Badge>,
      item.on && item.fromDate ? `From ${ledgerDate(item.fromDate)}${item.switchedOnBy ? `, by ${item.switchedOnBy}` : ""}` : item.usedBy ? `${item.usedBy} hears about it` : null) }),
    column.accessor("waiting", { header: rightHead("Waiting"), size: 90, cell: ({ row }) => rightCell(row.original.waiting.toLocaleString("en-US")) }),
    column.accessor("needsPerson", { header: rightHead("Need a person"), size: 120, cell: ({ row }) => rightCell(row.original.needsPerson.toLocaleString("en-US")) }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.usedBy ? null : <TableMenu label={`Actions for ${areaLabel(item.area)}`} items={[item.on
      ? { id: "off", label: "Disconnect", icon: Unlink, destructive: true, require: ledgerKeys.switchDaily, onSelect: () => setChanging(item) }
      : { id: "on", label: "Connect", icon: Link2, require: ledgerKeys.switchDaily, onSelect: () => setChanging(item) }]} /> }),
  ]), []);
  return <><ListDataTable label="Areas of daily work" columns={columns} rows={data ?? []} getRowId={(row) => String(row.area)} loading={!data && !problem} error={problem} onRetry={() => void query.refetch()} emptyTitle="No areas" />
    {changing ? changing.on ? <DisconnectDialog company={company} area={changing} onClose={() => setChanging(null)} /> : <ConnectDialog company={company} area={changing} onClose={() => setChanging(null)} /> : null}</>;
}
