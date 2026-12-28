import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { licenceAudit, useLicencesQuery } from "../api/compliance-api";
import { optionOf } from "../hooks/use-choices";
import { personOption, useLicenceOptions } from "../hooks/use-compliance-options";
import { endedChoices, endedOf, licenceKeys, licencePath, licenceStatusLabels, type LicenceStatus } from "../lib/compliance";
import { optionsOf } from "../lib/reports";
import { licenceLinesSchema } from "../schemas/compliance-schema";
import { EhsHeader } from "./ehs-header";
import { LicenceDialog } from "./licence-dialog";
import { LicencesTable } from "./licences-table";

interface Filters { status: SelectOption | null; issuedBy: SelectOption | null; site: SelectOption | null; responsible: SelectOption | null; ended: SelectOption | null }
const none: Filters = { status: null, issuedBy: null, site: null, responsible: null, ended: null };

/** The licences and permits of the company, the one that ends first at the top. */
export function LicencesPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false), [adding, setAdding] = useState(false);
  const search = usePageSearch("licences and permits", busy).trim(), options = useLicenceOptions();
  const form = useForm<Filters>({ defaultValues: none });
  const filters = useWatch({ control: form.control }) as Filters;
  const fields = useMemo<WizardField<Filters>[]>(() => [
    { type: InputTypes.SELECT, name: "status", label: "Status", mode: "single", source: "sync", options: optionsOf(licenceStatusLabels), placeholder: "Every status" },
    { type: InputTypes.SELECT, name: "issuedBy", label: "Issued by", mode: "single", source: "sync", searchable: true, options: (options?.governingBodies ?? []).map(optionOf), placeholder: "Every body" },
    { type: InputTypes.SELECT, name: "site", label: "Site", mode: "single", source: "sync", options: (options?.sites ?? []).map(optionOf), placeholder: "Every site" },
    { type: InputTypes.SELECT, name: "responsible", label: "Looked after by", mode: "single", source: "sync", searchable: true, options: (options?.people ?? []).map(personOption), placeholder: "Everybody" },
    { type: InputTypes.SELECT, name: "ended", label: "Show", mode: "single", source: "sync", options: endedChoices, placeholder: "In force" },
  ], [options]);
  const chosen = {
    ...endedOf(filters.ended?.value), ...(search ? { search } : {}), ...(filters.status ? { status: Number(filters.status.value) as LicenceStatus } : {}), ...(filters.issuedBy ? { issuedById: filters.issuedBy.value } : {}),
    ...(filters.site ? { siteId: filters.site.value } : {}), ...(filters.responsible ? { responsibleId: filters.responsible.value } : {}),
  };
  const table = useServerTable({ pageSize: 20, resetKey: JSON.stringify(chosen) });
  const query = useLicencesQuery({ ...licenceAudit, ...chosen, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? licenceLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [], filtered = Object.values(filters).some(Boolean);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned licences this app could not read." : null;
  return <section className="page-fill">
    <EhsHeader title="Licences and permits" description="What the authorities granted to the company, and until when. These are not permits to work.">
      <PermissionGuard require={licenceKeys.create}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New licence</Button></PermissionGuard></EhsHeader>
    <div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className="md:grid-cols-3 xl:grid-cols-5" /></div>
      {filtered ? <Button type="button" size="sm" variant="outline" onClick={() => form.reset(none)}>Clear filters</Button> : null}</div>
    <LicencesTable label="Licences and permits" rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(licencePath(row.id))}
      emptyTitle={filtered || search ? "No licences match" : "No licences yet"} emptyDescription={filtered || search ? "Try other filters or another search." : "Add a licence or permit, then record the days it counts."} />
    {adding ? <LicenceDialog onClose={() => setAdding(false)} onAdded={(id) => void navigate(licencePath(id))} /> : null}
  </section>;
}
