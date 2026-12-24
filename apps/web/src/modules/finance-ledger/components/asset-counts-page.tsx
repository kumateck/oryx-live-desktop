import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAssetCountsQuery, useStartAssetCountMutation } from "../api/ledger-api";
import { countPath, countSchema, type AssetCount } from "../lib/assets";
import { dateText, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { LedgerFrame } from "./ledger-frame";

const column = dataTableColumns<AssetCount>();
const startSchema = z.object({ name: z.string().trim().min(1, "Give the count a name").max(200, "Keep this within 200 characters"), date: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the day"), location: z.string().trim().max(200, "Keep this within 200 characters") });
type StartValues = z.infer<typeof startSchema>;
const startFields: WizardField<StartValues>[] = [{ type: InputTypes.TEXT, name: "name", label: "Name", required: true, placeholder: "For example, Year-end count" }, { type: InputTypes.DATE, name: "date", label: "Day of the count", required: true }, { type: InputTypes.TEXT, name: "location", label: "Only this place", description: "As it is written in the register. Empty counts everything.", className: "md:col-span-2" }];

function StartDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.startCount); const [start, starting] = useStartAssetCountMutation(); const [message, setMessage] = useState("");
  const form = useForm<StartValues>({ resolver: zodResolver(startSchema), defaultValues: { name: "", date: new Date(), location: "" } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await start({ ...ledgerAudit.counts, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceAssetCountRequest: { name: values.name, date: dateText(values.date), location: values.location || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Count started"); onClose(); if (typeof result.data === "string") void navigate(countPath(result.data, company.id));
  });
  return <FormDialog allowed={permission.allowed} title="Start a count" description="Makes the list of every asset that should be there. No amount changes." form={form} fields={startFields} submitLabel="Start" busy={starting.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function CountsTable({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const query = useAssetCountsQuery({ ...ledgerAudit.counts, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? countSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string | number) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([column.accessor("date", { header: "Date", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }), column.accessor("name", { header: "Count", size: 230, cell: ({ row }) => <Link className="whitespace-normal break-words underline" to={countPath(row.original.id, company.id)}>{row.original.name}</Link> }),
      column.accessor("location", { header: "Place", size: 140, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.location ?? "Everywhere"}</div> }), column.accessor("counted", { header: () => right("Counted"), size: 100, cell: ({ row }) => right(`${row.original.counted} of ${row.original.total}`) }),
      column.accessor("missing", { header: () => right("Missing"), size: 80, cell: ({ row }) => right(row.original.missing) }), column.accessor("elsewhere", { header: () => right("Elsewhere"), size: 90, cell: ({ row }) => right(row.original.elsewhere) }),
      column.accessor("status", { header: "Status", size: 110, cell: ({ row }) => <Badge variant={row.original.status ? "default" : "secondary"}>{row.original.status ? "Approved" : "Counting"}</Badge> })]);
  }, [company.id]);
  return <ServerDataTable label="Asset counts" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The counts could not be read." : null} onRowOpen={(row) => void navigate(countPath(row.id, company.id))} emptyTitle="No counts yet" />;
}

/** Walks through the company to see that each asset is there. */
export function AssetCountsPage() {
  const [starting, setStarting] = useState(false);
  return <LedgerFrame title="Asset counts" description="See that each asset is there, where the register says it is. Someone who did not count approves it." action={() => <PermissionGuard require={ledgerKeys.startCount}><Button size="sm" onClick={() => setStarting(true)}><Plus />Start a count</Button></PermissionGuard>}>
    {(company) => <><CountsTable company={company} />{starting ? <StartDialog company={company} onClose={() => setStarting(false)} /> : null}</>}
  </LedgerFrame>;
}
