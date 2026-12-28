import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { DateRange } from "react-day-picker";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { useActionsQuery } from "../api/action-api";
import { reportAudit } from "../api/report-api";
import { optionOf, useEhsOptions, useResponsiblePeople } from "../hooks/use-choices";
import { actionPath, actionStatusLabels, dayValue, type ActionStatus } from "../lib/actions";
import { optionsOf } from "../lib/reports";
import { actionLinesSchema } from "../schemas/action-schema";
import { ActionsTable } from "./actions-table";
import { EhsHeader } from "./ehs-header";

interface Filters { status: SelectOption | null; responsible: SelectOption | null; site: SelectOption | null; due: DateRange | null; overdue: boolean }
const none: Filters = { status: null, responsible: null, site: null, due: null, overdue: false };

/** Every action this person may see: all of them, or those of the people below them. */
export function ActionsPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const search = usePageSearch("actions", busy).trim();
  const { options } = useEhsOptions();
  const people = useResponsiblePeople();
  const form = useForm<Filters>({ defaultValues: none });
  const filters = useWatch({ control: form.control }) as Filters;
  const fields = useMemo<WizardField<Filters>[]>(() => [
    { type: InputTypes.SELECT, name: "status", label: "Status", mode: "single", source: "sync", options: optionsOf(actionStatusLabels), placeholder: "Every status" },
    { type: InputTypes.SELECT, name: "responsible", label: "Responsible", mode: "single", source: "sync", searchable: true, options: people, placeholder: "Everybody" },
    { type: InputTypes.SELECT, name: "site", label: "Site", mode: "single", source: "sync", options: (options?.sites ?? []).map(optionOf), placeholder: "Every site" },
    { type: InputTypes.RANGE, name: "due", label: "Due", placeholder: "Any day" },
    { type: InputTypes.SWITCH, name: "overdue", label: "Only overdue" },
  ], [options, people]);
  const from = filters.due?.from, to = filters.due?.to ?? from;
  const chosen = {
    ...(search ? { search } : {}), ...(filters.status ? { status: Number(filters.status.value) as ActionStatus } : {}), ...(filters.responsible ? { responsibleId: filters.responsible.value } : {}), ...(filters.site ? { siteId: filters.site.value } : {}),
    ...(from && to ? { from: dayValue(from), to: dayValue(to) } : {}), ...(filters.overdue ? { overdue: true } : {}),
  };
  const table = useServerTable({ pageSize: 20, resetKey: JSON.stringify(chosen) });
  const query = useActionsQuery({ ...reportAudit, ...chosen, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? actionLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const filtered = Object.values(filters).some(Boolean);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned actions this app could not read." : null;
  return <section className="page-fill">
    <EhsHeader title="EHS actions" description="What must be done, by whom and when. New actions are given on the record they follow from." />
    <div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className="md:grid-cols-3 xl:grid-cols-5" /></div>
      {filtered ? <Button type="button" size="sm" variant="outline" onClick={() => form.reset(none)}>Clear filters</Button> : null}</div>
    <ActionsTable label="EHS actions" rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(actionPath(row.id))}
      emptyTitle={filtered || search ? "No actions match" : "No actions yet"} emptyDescription={filtered || search ? "Try other filters or another search." : "They appear here once the EHS team gives somebody an action."} />
  </section>;
}
