import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { TableMenu } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { useEditTaxPartyMutation, useTaxPartiesQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { taxPartySchema, type TaxParty } from "../lib/tax";
import { dayOf, maybeDay, taxPartyFormSchema, type TaxPartyValues } from "../lib/tax-forms";
import { LedgerFrame } from "./ledger-frame";

const column = dataTableColumns<TaxParty>();
const fields: readonly WizardField<TaxPartyValues>[] = [
  { type: InputTypes.TEXT, name: "taxNumber", label: "Tax number", className: "md:col-span-2" }, { type: InputTypes.TEXT, name: "exemptionReference", label: "Exemption number", description: "From the tax office, when nothing may be kept back." }, { type: InputTypes.DATE, name: "exemptUntil", label: "Exempt until", fromYear: 2000, toYear: 2100 },
];

function DetailsDialog({ company, party, onClose }: { company: LedgerCompany; party: TaxParty; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editTaxParty); const [edit, editing] = useEditTaxPartyMutation(); const [message, setMessage] = useState("");
  const form = useForm<TaxPartyValues>({ resolver: zodResolver(taxPartyFormSchema), defaultValues: { taxNumber: party.taxNumber ?? "", exemptionReference: party.exemptionReference ?? "", exemptUntil: maybeDay(party.exemptUntil) } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } setMessage("");
    const result = await edit({ ...ledgerAudit.taxParties, companyId: company.id, partyId: party.partyId, domainEntitiesFinanceLedgerEditFinanceTaxPartyRequest: { taxNumber: values.taxNumber || null, exemptionReference: values.exemptionReference || null, exemptUntil: values.exemptUntil ? dayOf(values.exemptUntil) : null, version: party.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; } toast.success("Tax details saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Tax details of ${party.name}`} description="Used from now on. Tax already posted does not change." form={form} fields={fields} submitLabel="Save" busy={editing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function Details({ company }: { company: LedgerCompany }) {
  const [editing, setEditing] = useState<TaxParty | null>(null); const search = usePageSearch("customers and suppliers").trim(); const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${search}` });
  const query = useTaxPartiesQuery({ ...ledgerAudit.taxParties, companyId: company.id, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? taxPartySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]); const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Name", size: 320 }), column.accessor((row) => row.taxNumber ?? "–", { id: "number", header: "Tax number", size: 180 }),
    column.accessor((row) => row.exemptionReference ?? "", { id: "exemption", header: "Nothing kept back", size: 280, cell: ({ row: { original: party } }) => party.exemptUntil ? `Until ${ledgerDate(party.exemptUntil)}, number ${party.exemptionReference ?? "–"}` : "–" }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[{ id: "edit", label: "Edit tax details", icon: Pencil, require: ledgerKeys.editTaxParty, onSelect: () => setEditing(row.original) }]} /> }),
  ]), []);
  return <><ServerDataTable label="Tax details" columns={columns} rows={rows} getRowId={(row) => row.partyId} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The names could not be read." : null} emptyTitle={search ? "No name matches" : "No customers or suppliers yet"} />{editing ? <DetailsDialog company={company} party={editing} onClose={() => setEditing(null)} /> : null}</>;
}

export function TaxDetailsPage() {
  return <LedgerFrame title="Tax details of names" description="The tax number of each customer and supplier, and until when nothing may be kept back from their payments.">{(company) => <Details key={company.id} company={company} />}</LedgerFrame>;
}
