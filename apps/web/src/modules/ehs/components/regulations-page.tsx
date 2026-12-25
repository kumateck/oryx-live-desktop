import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { regulationAudit, useRegulationsQuery } from "../api/compliance-api";
import { optionOf } from "../hooks/use-choices";
import { personOption, useRegulationOptions } from "../hooks/use-compliance-options";
import { showDay } from "../lib/actions";
import { endedChoices, endedOf, regulationKeys, regulationPath, regulationStatusLabels, siteNames, type RegulationStatus } from "../lib/compliance";
import { optionsOf } from "../lib/reports";
import { regulationLinesSchema, type RegulationLine } from "../schemas/compliance-schema";
import { RegulationStatusBadge } from "./compliance-badges";
import { EhsHeader } from "./ehs-header";
import { RegulationDialog } from "./regulation-dialog";

const column = dataTableColumns<RegulationLine>();
const columns = column.columns([
  column.accessor("reference", { header: "Reference", size: 100, cell: ({ row }) => <span className="break-words font-medium">{row.original.reference}</span> }),
  column.accessor("title", { header: "Title", size: 175, cell: ({ row }) => <span className="break-words">{row.original.title}</span> }),
  column.accessor((row) => row.governingBody?.name ?? "", { id: "governingBody", header: "Governing body", size: 125, cell: ({ row }) => <span className="break-words">{row.original.governingBody?.name ?? "–"}</span> }),
  column.accessor((row) => siteNames(row.sites), { id: "sites", header: "Sites", size: 95, cell: ({ row }) => <span className="break-words">{siteNames(row.original.sites)}</span> }),
  column.accessor((row) => row.responsible ?? "", { id: "responsible", header: "Looked after by", size: 115, cell: ({ row }) => row.original.responsible ?? "–" }),
  column.accessor((row) => row.nextCheck ?? "", { id: "nextCheck", header: "Next check", size: 105, cell: ({ row }) => row.original.nextCheck ? showDay(row.original.nextCheck) : "–" }),
  column.accessor((row) => regulationStatusLabels[row.status], { id: "status", header: "Status", size: 170, cell: ({ row }) => <RegulationStatusBadge regulation={row.original} /> }),
]);

interface Filters { status: SelectOption | null; type: SelectOption | null; body: SelectOption | null; site: SelectOption | null; responsible: SelectOption | null; ended: SelectOption | null; checkDue: boolean }
const none: Filters = { status: null, type: null, body: null, site: null, responsible: null, ended: null, checkDue: false };

/** The rules the company must follow, and whether it does. */
export function RegulationsPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false), [adding, setAdding] = useState(false);
  const search = usePageSearch("regulations", busy).trim(), options = useRegulationOptions();
  const form = useForm<Filters>({ defaultValues: none });
  const filters = useWatch({ control: form.control }) as Filters;
  const fields = useMemo<WizardField<Filters>[]>(() => [
    { type: InputTypes.SELECT, name: "status", label: "Status", mode: "single", source: "sync", options: optionsOf(regulationStatusLabels), placeholder: "Every status" },
    { type: InputTypes.SELECT, name: "type", label: "Type", mode: "single", source: "sync", options: (options?.types ?? []).map(optionOf), placeholder: "Every type" },
    { type: InputTypes.SELECT, name: "body", label: "Governing body", mode: "single", source: "sync", searchable: true, options: (options?.governingBodies ?? []).map(optionOf), placeholder: "Every body" },
    { type: InputTypes.SELECT, name: "site", label: "Site", mode: "single", source: "sync", options: (options?.sites ?? []).map(optionOf), placeholder: "Every site" },
    { type: InputTypes.SELECT, name: "responsible", label: "Looked after by", mode: "single", source: "sync", searchable: true, options: (options?.people ?? []).map(personOption), placeholder: "Everybody" },
    { type: InputTypes.SELECT, name: "ended", label: "Show", mode: "single", source: "sync", options: endedChoices, placeholder: "In force" },
    { type: InputTypes.SWITCH, name: "checkDue", label: "Only due for a check" },
  ], [options]);
  const chosen = {
    ...endedOf(filters.ended?.value), ...(search ? { search } : {}), ...(filters.status ? { status: Number(filters.status.value) as RegulationStatus } : {}), ...(filters.type ? { typeId: filters.type.value } : {}), ...(filters.body ? { governingBodyId: filters.body.value } : {}),
    ...(filters.site ? { siteId: filters.site.value } : {}), ...(filters.responsible ? { responsibleId: filters.responsible.value } : {}), ...(filters.checkDue ? { checkDue: true } : {}),
  };
  const table = useServerTable({ pageSize: 20, resetKey: JSON.stringify(chosen) });
  const query = useRegulationsQuery({ ...regulationAudit, ...chosen, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? regulationLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [], filtered = Object.values(filters).some(Boolean);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned regulations this app could not read." : null;
  return <section className="page-fill">
    <EhsHeader title="Regulations" description="What the law and the authorities ask, and whether the company meets it.">
      <PermissionGuard require={regulationKeys.create}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New regulation</Button></PermissionGuard></EhsHeader>
    <div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className="md:grid-cols-4 xl:grid-cols-7" /></div>
      {filtered ? <Button type="button" size="sm" variant="outline" onClick={() => form.reset(none)}>Clear filters</Button> : null}</div>
    <ServerDataTable label="Regulations" columns={columns} getRowId={(row) => row.id} rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(regulationPath(row.id))}
      emptyTitle={filtered || search ? "No regulations match" : "No regulations yet"} emptyDescription={filtered || search ? "Try other filters or another search." : "Add the first one, with the person who looks after it."} />
    {adding ? <RegulationDialog onClose={() => setAdding(false)} onAdded={(id) => void navigate(regulationPath(id))} /> : null}
  </section>;
}
