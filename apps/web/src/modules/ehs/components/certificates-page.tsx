import { useEffect, useMemo, useState } from "react";
import { Ban, Paperclip, Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { certificateAudit, useCertificateOptions, useCertificatesQuery, useWithdrawCertificateMutation } from "../api/certificate-api";
import { optionOf } from "../hooks/use-choices";
import { certificateKeys, certificateStateLabels, counts, withdrawn, type CertificateState } from "../lib/certificates";
import { fileKeys, optionsOf } from "../lib/reports";
import { certificatesSchema, type Certificate } from "../schemas/certificate-schema";
import { CertificateDialog } from "./certificate-dialog";
import { CertificateDocument, CertificateFiles, CertificateStateBadge, lastDay } from "./certificate-parts";
import { EhsHeader } from "./ehs-header";

interface Filters { certificate: SelectOption | null; department: SelectOption | null; state: SelectOption | null }
const empty: Filters = { certificate: null, department: null, state: null }, none: Certificate[] = [];
const column = dataTableColumns<Certificate>(), of = (row: Certificate) => `${row.name}, ${row.certificate}`;

/** Who holds which safety certificate, what ends soon first. The records are HR's training records. */
export function CertificatesPage() {
  const [busy, setBusy] = useState(false), [recording, setRecording] = useState(false), [filing, setFiling] = useState<Certificate | null>(null), [ending, setEnding] = useState<Certificate | null>(null);
  const search = usePageSearch("certificates", busy).trim(), { options } = useCertificateOptions(), { has } = useAccess();
  const [withdraw] = useWithdrawCertificateMutation(), withdrawing = usePermissionAction(certificateKeys.withdraw);
  const addable = has(certificateKeys.record) && has(fileKeys.add);
  const form = useForm<Filters>({ defaultValues: empty }), filters = useWatch({ control: form.control }) as Filters;
  const fields = useMemo<WizardField<Filters>[]>(() => [
    { type: InputTypes.SELECT, name: "certificate", label: "Certificate", mode: "single", source: "sync", searchable: true, options: (options?.certificates ?? []).map(optionOf), placeholder: "Every certificate" },
    { type: InputTypes.SELECT, name: "department", label: "Department", mode: "single", source: "sync", searchable: true, options: (options?.departments ?? []).map(optionOf), placeholder: "Every department" },
    { type: InputTypes.SELECT, name: "state", label: "Status", mode: "single", source: "sync", options: optionsOf(certificateStateLabels), placeholder: "Every status" },
  ], [options]);
  const chosen = { ...(search ? { searchQuery: search } : {}), ...(filters.certificate ? { skillId: filters.certificate.value } : {}), ...(filters.department ? { departmentId: filters.department.value } : {}), ...(filters.state ? { state: Number(filters.state.value) as CertificateState } : {}) };
  const table = useServerTable({ pageSize: 20, resetKey: JSON.stringify(chosen) });
  const query = useCertificatesQuery({ ...certificateAudit, ...chosen, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? certificatesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : none, filtered = Object.values(filters).some(Boolean);
  // The list is read again after a file is added, so what is shown follows it.
  const shown = filing ? rows.find((row) => row.id === filing.id) ?? filing : null;
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Person", size: 140, enableSorting: false, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.name}</span>{row.original.left ? <Badge variant="outline" className="ml-1.5">Left</Badge> : null}
      {row.original.department ? <span className="block text-muted-foreground">{row.original.department}</span> : null}</span> }),
    column.accessor("certificate", { header: "Certificate", size: 120, enableSorting: false }),
    column.accessor("completedOn", { header: "Given on", size: 100, enableSorting: false, cell: ({ row }) => formatDate(row.original.completedOn) ?? "–" }),
    column.accessor((row) => row.expiresOn ?? "", { id: "expiresOn", header: "Last valid day", size: 112, enableSorting: false, cell: ({ row }) => lastDay(row.original) }),
    column.accessor((row) => certificateStateLabels[row.state], { id: "state", header: "Status", size: 110, enableSorting: false, cell: ({ row }) => <span className="space-y-1"><CertificateStateBadge state={row.original.state} />
      {row.original.withdrawnReason ? <span className="block break-words text-muted-foreground">{row.original.withdrawnReason}</span> : null}</span> }),
    column.accessor((row) => [row.documentNumber, row.issuedBy].filter(Boolean).join(" · "), { id: "document", header: "Number and issuer", size: 138, enableSorting: false, cell: ({ row }) => <CertificateDocument row={row.original} label={`Files of ${of(row.original)}`} onOpen={() => setFiling(row.original)} /> }),
    column.accessor((row) => [row.trainer, row.note].filter(Boolean).join(". "), { id: "trainer", header: "Trainer and note", size: 110, enableSorting: false }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${of(row.original)}`} items={[
      ...(row.original.state !== withdrawn && addable ? [{ id: "files", label: "Add files", icon: Paperclip, require: fileKeys.add, onSelect: () => setFiling(row.original) }] : []),
      ...(counts(row.original.state) ? [{ id: "withdraw", label: "Withdraw", icon: Ban, require: certificateKeys.withdraw, destructive: true, onSelect: () => setEnding(row.original) }] : [])]} /> }),
  ]), [addable]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned certificates this app could not read." : null;
  return <section className="page-fill">
    <EhsHeader title="Safety certificates" description="Who holds which certificate, and what ends soon.">
      <PermissionGuard require={certificateKeys.record}><Button type="button" size="sm" onClick={() => setRecording(true)}><Plus />Record a certificate</Button></PermissionGuard></EhsHeader>
    <div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className="md:grid-cols-3" /></div>
      {filtered ? <Button type="button" size="sm" variant="outline" onClick={() => form.reset(empty)}>Clear filters</Button> : null}</div>
    <ServerDataTable label="Safety certificates" columns={columns} rows={rows} getRowId={(row) => row.id} {...pageMeta(query.data, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()}
      emptyTitle={filtered || search ? "No certificates match" : "No certificates yet"} emptyDescription={filtered || search ? "Try other filters or another search." : "HR marks the skills that are safety certificates. Their training records then appear here."} />
    {recording ? <CertificateDialog onClose={() => setRecording(false)} /> : null}
    {shown ? <CertificateFiles row={shown} title={`${shown.certificate}: ${shown.name}`} addable={addable && shown.state !== withdrawn} onClose={() => setFiling(null)} /> : null}
    {ending ? <ReasonDialog require={certificateKeys.withdraw} title="Withdraw this certificate?" description={`${ending.name} no longer counts as holding ${ending.certificate}, also for HR and for signing batch steps. The record stays, with your reason.`} label="Reason" confirmLabel="Withdraw certificate" busyLabel="Withdrawing…"
      onClose={() => setEnding(null)} onConfirm={async (reason) => {
        const denied = withdrawing.check();
        if (denied) return denied;
        const result = await withdraw({ ...certificateAudit, id: ending.id, domainEntitiesStaffTrainingWithdrawTrainingRecordRequest: { reason } });
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Certificate withdrawn");
        return null;
      }} /> : null}
  </section>;
}
