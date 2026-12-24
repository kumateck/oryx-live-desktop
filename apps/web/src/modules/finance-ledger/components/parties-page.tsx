import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { useCreateLedgerPartyMutation, useEditLedgerPartyMutation, useLedgerPartiesQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { partyFormSchema, partySchema, type LedgerParty, type PartyFormValues } from "../lib/open-items";
import { LedgerFrame } from "./ledger-frame";

const column = dataTableColumns<LedgerParty>();
const fields: readonly WizardField<PartyFormValues>[] = [
  { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
  { type: InputTypes.NUMBER, name: "paymentDays", label: "Payment days", min: 0, required: true, description: "Days after the date of a bill or invoice until it is due. Used when none is given." },
];

function PartyDialog({ company, party, onClose }: { company: LedgerCompany; party: LedgerParty | null; onClose: () => void }) {
  const permission = usePermissionAction(party ? ledgerKeys.editParty : ledgerKeys.createParty);
  const [create, creating] = useCreateLedgerPartyMutation(); const [edit, editing] = useEditLedgerPartyMutation();
  const [message, setMessage] = useState("");
  const form = useForm<PartyFormValues>({ resolver: zodResolver(partyFormSchema), defaultValues: { name: party?.name ?? "", paymentDays: party?.paymentDays ?? 30 } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const base = { ...ledgerAudit.parties, companyId: company.id };
    const result = party ? await edit({ ...base, id: party.id, domainEntitiesFinanceLedgerEditFinancePartyRequest: { ...values, version: party.version } }) : await create({ ...base, domainEntitiesFinanceLedgerCreateFinancePartyRequest: values });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(party ? "Name saved" : "Name added"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={party ? `Edit ${party.name}` : "New customer or supplier"} description={party ? "Items already posted show the new name too. Their due dates do not change." : "One name can be both a customer and a supplier. The two are kept apart."} form={form} fields={fields} columns=""
    submitLabel="Save" busy={creating.isLoading || editing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function PartiesTable({ company, onEdit }: { company: LedgerCompany; onEdit: (party: LedgerParty) => void }) {
  const search = usePageSearch("customers and suppliers").trim();
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${search}` });
  const query = useLedgerPartiesQuery({ ...ledgerAudit.parties, companyId: company.id, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? partySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Name", size: 420 }),
    column.accessor("paymentDays", { header: "Payment days", size: 140 }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editParty, onSelect: () => onEdit(row.original) }]} /> }),
  ]), [onEdit]);
  return <ServerDataTable label="Customers and suppliers" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The names could not be read." : null} emptyTitle={search ? "No name matches" : "No customers or suppliers yet"} />;
}

export function PartiesPage() {
  const [step, setStep] = useState<{ party: LedgerParty | null } | null>(null);
  return <LedgerFrame title="Customers and suppliers" description="The names behind open items. ORYX adds a name by itself when it posts the first bill, invoice or payment of it."
    action={() => <PermissionGuard require={ledgerKeys.createParty}><Button size="sm" onClick={() => setStep({ party: null })}><Plus />New name</Button></PermissionGuard>}>
    {(company) => <><PartiesTable company={company} onEdit={(party) => setStep({ party })} />{step ? <PartyDialog company={company} party={step.party} onClose={() => setStep(null)} /> : null}</>}
  </LedgerFrame>;
}
