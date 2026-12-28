import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import type { DateRange } from "react-day-picker";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { auditAudit, useAuditsQuery } from "../api/audit-api";
import { optionOf, useAuditors, useEhsOptions } from "../hooks/use-choices";
import { dayValue } from "../lib/actions";
import { auditKeys, auditPath, auditTypeLabels, type AuditType } from "../lib/audits";
import { inspectionStatusLabels, type InspectionStatus } from "../lib/inspections";
import { optionsOf } from "../lib/reports";
import { auditLinesSchema } from "../schemas/audit-schema";
import { AuditDialog } from "./audit-dialog";
import { AuditsTable } from "./audits-table";
import { EhsHeader } from "./ehs-header";

interface Filters { status: SelectOption | null; type: SelectOption | null; lead: SelectOption | null; site: SelectOption | null; due: DateRange | null; overdue: boolean }
const none: Filters = { status: null, type: null, lead: null, site: null, due: null, overdue: false };

/** Every audit this person may see: all of them, or those led by the people below them. */
export function AuditsPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false), [adding, setAdding] = useState(false);
  const search = usePageSearch("audits", busy).trim();
  const { options } = useEhsOptions();
  const people = useAuditors();
  const form = useForm<Filters>({ defaultValues: none });
  const filters = useWatch({ control: form.control }) as Filters;
  const fields = useMemo<WizardField<Filters>[]>(() => [
    { type: InputTypes.SELECT, name: "status", label: "Status", mode: "single", source: "sync", options: optionsOf(inspectionStatusLabels), placeholder: "Every status" },
    { type: InputTypes.SELECT, name: "type", label: "Type", mode: "single", source: "sync", options: optionsOf(auditTypeLabels), placeholder: "Every type" },
    { type: InputTypes.SELECT, name: "lead", label: "Lead auditor", mode: "single", source: "sync", searchable: true, options: people, placeholder: "Everybody" },
    { type: InputTypes.SELECT, name: "site", label: "Site", mode: "single", source: "sync", options: (options?.sites ?? []).map(optionOf), placeholder: "Every site" },
    { type: InputTypes.RANGE, name: "due", label: "Last day", placeholder: "Any day" },
    { type: InputTypes.SWITCH, name: "overdue", label: "Only overdue" },
  ], [options, people]);
  const from = filters.due?.from, to = filters.due?.to ?? from;
  const chosen = {
    ...(search ? { search } : {}), ...(filters.status ? { status: Number(filters.status.value) as InspectionStatus } : {}), ...(filters.type ? { type: Number(filters.type.value) as AuditType } : {}), ...(filters.lead ? { inspectorId: filters.lead.value } : {}), ...(filters.site ? { siteId: filters.site.value } : {}),
    ...(from && to ? { from: dayValue(from), to: dayValue(to) } : {}), ...(filters.overdue ? { overdue: true } : {}),
  };
  const table = useServerTable({ pageSize: 20, resetKey: JSON.stringify(chosen) });
  const query = useAuditsQuery({ ...auditAudit, ...chosen, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? auditLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const filtered = Object.values(filters).some(Boolean);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned audits this app could not read." : null;
  return <section className="page-fill">
    <EhsHeader title="EHS audits" description="Internal audits, and those by customers, suppliers and authorities.">
      <PermissionGuard require={auditKeys.create}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New audit</Button></PermissionGuard></EhsHeader>
    <div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className="md:grid-cols-3 xl:grid-cols-6" /></div>
      {filtered ? <Button type="button" size="sm" variant="outline" onClick={() => form.reset(none)}>Clear filters</Button> : null}</div>
    <AuditsTable label="EHS audits" rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(auditPath(row.id))}
      emptyTitle={filtered || search ? "No audits match" : "No audits yet"} emptyDescription={filtered || search ? "Try other filters or another search." : "Plan an audit with a lead auditor and a scope."} />
    {adding ? <AuditDialog onClose={() => setAdding(false)} /> : null}
  </section>;
}
