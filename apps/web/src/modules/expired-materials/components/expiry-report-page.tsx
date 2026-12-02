import { StockBatchLocation } from "@/shared/warehouse/stock-batch-location";
import { Link, useNavigate } from "react-router";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { usePageSearch } from "@/shared/search/page-search";
import { batchNumber } from "@/modules/stock-issue/lib/stock-issue";
import { expiryApi as materialsApi } from "../api/expiry-api";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { monthRangeDays, type MonthRange } from "@/shared/date-pickers/date-utils";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMonthYear } from "@/shared/format/dates";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { KindSwitch } from "@/shared/reference-data/kind-switch";
import type { MaterialKind } from "@/shared/reference-data/kind-tabs";
import { toLargestUnit } from "@/shared/units/quantity";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiDay, daysToExpiry, expiryRowsSchema, type ExpiryBatch } from "../expiry";
import { disposalPath, disposalRegisterAccess } from "../lib/disposals";

const { useGetApiV1MaterialBatchesExpiredQuery, useGetApiV1MaterialBatchesAboutToExpireQuery } = materialsApi;
const show = (value: number, unit: string | null) => toLargestUnit(value, unit, "calculated")?.text ?? String(value);
const kinds = [{ value: 0 as const }, { value: 1 as const }];
interface Filter { range: MonthRange | null }
/** Widens both reports from the reader's own department to every department, as quality control needs. */
const acrossDepartments = "CanViewExpiryAcrossDepartments";
const fields: WizardField<Filter>[] = [{ type: InputTypes.MONTH_RANGE, name: "range", label: "Expiring from month to month" }];
const column = dataTableColumns<ExpiryBatch>();
const columns = column.columns([
  column.accessor("materialName", { header: "Material", cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.materialName}</div><div className="text-xs text-muted-foreground">{row.original.materialCode ?? "No code"}</div></div> }),
  column.accessor((row) => row.departments.map((department) => department.name).join(", "), { id: "department", header: "Department", cell: ({ row }) => row.original.departments.length
    ? <div className="max-w-48 space-y-1">{row.original.departments.map((department) => <div key={department.id} className="break-words">{department.name}</div>)}</div>
    : <span className="text-muted-foreground">Not recorded</span> }),
  column.accessor((row) => row.batchNumber ?? "", { id: "batch", header: "Batch", cell: ({ row }) => <div><div className="break-all">{batchNumber(row.original.batchNumber)}</div><StockBatchLocation locations={row.original.shelves} /><div className="text-xs text-muted-foreground">AR {row.original.arNumber ?? "not recorded"}</div></div> }),
  column.accessor((row) => row.made ?? "", { id: "made", header: "Manufactured", cell: ({ row }) => formatMonthYear(row.original.made) ?? "–" }),
  column.accessor((row) => row.expires ?? "", { id: "expires", header: "Valid until", cell: ({ row }) => { const days = daysToExpiry(row.original.expires);
    return <div><div>{formatMonthYear(row.original.expires) ?? "–"}</div>{row.original.extended ? <div className="text-xs text-muted-foreground">Retest extension · expiry {formatMonthYear(row.original.originalExpiry) ?? "not recorded"}</div> : null}{days === null ? null : <div className={`text-xs ${days <= 0 ? "font-medium text-destructive" : "text-muted-foreground"}`}>{days < 0 ? `${-days} ${days === -1 ? "day" : "days"} ago` : days === 0 ? "Today" : `In ${days} ${days === 1 ? "day" : "days"}`}</div>}</div>; } }),
  column.accessor("remaining", { header: "Remaining", cell: ({ row }) => <div><div className="font-medium">{show(row.original.remaining, row.original.unit)}</div><div className="text-xs text-muted-foreground">of {show(row.original.total, row.original.unit)}</div></div> }),
]);

/** Batches whose expiry date falls in a period: already expired, or coming up. Raw and packaging are listed apart. */
export function ExpiryReportPage({ mode }: { mode: "expired" | "soon" }) {
  const navigate = useNavigate();
  const title = mode === "expired" ? "Expired materials" : "About to expire materials";
  const audit = { module: "Warehouse", subModule: mode === "expired" ? "Expired Materials" : "About To Expire Materials" };
  const [kind, setKind] = useState<MaterialKind>(0);
  // Every date by default: a month filter hid batches that expired before this month, so the list looked empty.
  const form = useForm<Filter>({ defaultValues: { range: null } });
  const range = useWatch({ control: form.control, name: "range" });
  // Whole months: from the first day of the first month to the last day of the last.
  const days = monthRangeDays(range);
  const from = days?.from ?? null;
  const to = days?.to ?? null;
  const search = usePageSearch("materials by code or name");
  const table = useServerTable({ pageSize: 50, resetKey: `${kind}|${from?.getTime()}|${to?.getTime()}|${search}` });
  const arg = { ...audit, ...(from && to ? { startDate: apiDay(from), endDate: apiDay(to) } : {}), searchQuery: search, materialKind: kind, page: table.page, pageSize: table.pageSize };
  const expired = useGetApiV1MaterialBatchesExpiredQuery(arg, { skip: mode !== "expired" });
  const soon = useGetApiV1MaterialBatchesAboutToExpireQuery(arg, { skip: mode !== "soon" });
  const query = mode === "expired" ? expired : soon;
  const parsed = useMemo(() => query.data ? expiryRowsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  return <section className="page-fill">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3"><h1 className="text-xl font-semibold">{title}</h1>
        {mode === "expired" ? <PermissionGuard require={disposalRegisterAccess}><Button asChild variant="outline" size="sm"><Link to={disposalPath}>Material disposals</Link></Button></PermissionGuard> : null}</div>
      <div className="flex flex-wrap items-end gap-3"><div className="w-72 max-w-full"><FormWizard form={form} fields={fields} /></div>{range ? <Button variant="outline" onClick={() => form.setValue("range", null)}>Clear dates</Button> : null}<KindSwitch tabs={kinds} kind={kind} onSelect={setKind} /></div>
    </div>
    <p className="text-sm text-muted-foreground">Search by material code or name in the header. <PermissionGuard require={acrossDepartments} fallback="Stock in your department's stores. ">Stock in every department's stores. </PermissionGuard>{from ? "Dates and search are combined." : mode === "expired" ? "Showing expired materials across all dates." : "Showing materials due within three months."}</p>
    <ServerDataTable label={title} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      onRowOpen={(row) => void navigate(`/warehouse/${mode === "expired" ? "expired-materials" : "about-to-expire-materials"}/${encodeURIComponent(row.id)}?kind=${kind}`)}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned batches the app could not read." : null}
      emptyTitle={search ? "No materials match this search" : "No batches match these filters"} emptyDescription="Try another material code or name, or clear the dates." />
  </section>;
}
