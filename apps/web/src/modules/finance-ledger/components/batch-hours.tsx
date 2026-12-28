import { useCallback, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { useApproveBatchHoursMutation, useBatchHoursQuery, useCreateBatchHoursMutation, useLazyProductionBatchesQuery, useRejectBatchHoursMutation, useWorkCentresQuery } from "../api/daily-api";
import { useRead } from "../hooks/use-read";
import { batchHoursSchema, hoursFormSchema, productionBatchSchema, workCentreSchema, type BatchHours, type HoursFormValues } from "../lib/daily";
import { dateText, dayInBooks, decision, ledgerAudit, ledgerDate, ledgerKeys, needsAnother, rateText, type LedgerCompany } from "../lib/ledger";
import { productionKindLabel } from "../lib/stock";
import { StatusBadge } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<BatchHours>();
const title = (item: BatchHours) => `${rateText(item.hours)} hours of ${item.workCentre} for ${item.batchNumber}`;

/** Hours a batch took in a work centre that has an approved rate. */
export function BatchHoursDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createBatchHours); const [create, creating] = useCreateBatchHoursMutation(); const [load] = useLazyProductionBatchesQuery(); const [message, setMessage] = useState("");
  const centres = useRead(useWorkCentresQuery({ ...ledgerAudit.batchHours, companyId: company.id }, { refetchOnMountOrArgChange: true }), workCentreSchema.array(), "The work centres could not be read.");
  const [today] = useState(() => dayInBooks(company));
  const form = useForm<HoursFormValues>({ resolver: zodResolver(hoursFormSchema), defaultValues: { batch: null, centre: null, hours: Number.NaN, date: today } });
  const batches = useCallback<SelectLoader>(async (search, _page, signal) => {
    const request = load({ ...ledgerAudit.batchHours, companyId: company.id, ...(search ? { searchQuery: search } : {}) }); signal.addEventListener("abort", () => request.abort(), { once: true });
    return { options: productionBatchSchema.array().parse(await request.unwrap() ?? []).map((item) => ({ value: item.productionId, label: item.product ? `${item.batchNumber}, ${item.product}` : item.batchNumber })), hasNext: false, hasPrevious: false };
  }, [company.id, load]);
  const options = (centres.data ?? []).map((item, index) => ({ value: String(index), label: `${item.workCentre}, ${productionKindLabel(item.kind).toLowerCase()}` }));
  const fields: WizardField<HoursFormValues>[] = [
    { type: InputTypes.SELECT, name: "batch", label: "Production batch", mode: "single", source: "async", loadOptions: batches, required: true, placeholder: "Search a batch", description: "Batches that used materials in these books." },
    { type: InputTypes.SELECT, name: "centre", label: "Work centre", mode: "single", source: "sync", options, required: true, placeholder: "Choose a work centre", description: "Those with an approved rate." },
    { type: InputTypes.NUMBER, name: "hours", label: "Hours", min: 0, required: true },
    { type: InputTypes.DATE, name: "date", label: "Day", required: true, maxDate: today ?? undefined },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const centre = centres.data?.[Number(values.centre?.value)]; if (!values.batch || !centre || !values.date) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.batchHours, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceBatchHoursRequest: { productionId: values.batch.value, kind: centre.kind === 0 ? 0 : 1, workCentre: centre.workCentre, hours: values.hours, date: dateText(values.date) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Hours sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Hours of a batch" description="Once approved, the batch takes its share of labour or overhead by the rate of the work centre." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading} message={message || centres.problem || ""} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function Decide({ company, item, approving, onClose }: { company: LedgerCompany; item: BatchHours; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveBatchHoursMutation(); const [reject] = useRejectBatchHoursMutation(); const base = { ...ledgerAudit.batchHours, companyId: company.id, id: item.id };
  if (approving) return <ConfirmActionDialog title="Approve these hours?" description={`${title(item)} on ${ledgerDate(item.date)}. The batch then takes their cost.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveBatchHours} onClose={onClose} onConfirm={async () => {
    const result = await approve({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason: null } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Hours approved"); return null;
  }} />;
  return <ReasonDialog title="Reject these hours?" description={`${title(item)} on ${ledgerDate(item.date)}. The batch takes no cost for them.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectBatchHours} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Hours rejected"); return null;
  }} />;
}

const statusLabel = (status: number) => status === decision.approved ? "Approved" : status === decision.rejected ? "Rejected" : "Awaiting approval";
export function BatchHoursTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [deciding, setDeciding] = useState<{ item: BatchHours; approving: boolean } | null>(null); const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const query = useBatchHoursQuery({ ...ledgerAudit.batchHours, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Day", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("batchNumber", { header: "Batch", size: 205, cell: ({ row: { original: item } }) => twoLines(<span className="font-medium">{item.batchNumber}</span>, item.product) }),
    column.accessor("workCentre", { header: "Work centre", size: 180, cell: ({ row: { original: item } }) => twoLines(item.workCentre, productionKindLabel(item.kind)) }),
    column.accessor("hours", { header: rightHead("Hours"), size: 85, cell: ({ row }) => rightCell(rateText(row.original.hours)) }),
    column.accessor("status", { header: "Status", size: 230, cell: ({ row: { original: item } }) => twoLines(<StatusBadge status={item.status} label={statusLabel(item.status)} />,
      item.status === decision.waiting ? needsAnother(item, me?.id) ? "Another person must approve them" : item.createdBy ? `Entered by ${item.createdBy}` : null : [item.decidedBy, item.decisionReason].filter(Boolean).join(": ")) }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.status === decision.waiting ? <TableMenu label={`Actions for ${title(item)}`} items={[
      ...(needsAnother(item, me?.id) ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveBatchHours, onSelect: () => setDeciding({ item, approving: true }) }]),
      { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectBatchHours, onSelect: () => setDeciding({ item, approving: false }) },
    ]} /> : null }),
  ]), [me?.id]);
  return <><PagedTable label="Hours of batches" query={query} schema={batchHoursSchema} table={table} columns={columns} unread="The hours could not be read." empty="No hours entered yet" />
    {deciding ? <Decide company={company} item={deciding.item} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}
