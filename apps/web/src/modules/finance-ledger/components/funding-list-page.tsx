import { useMemo, useState } from "react";
import { CalendarCheck, Plus } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { useFundingList } from "../hooks/use-funding";
import { fundingPath, fundingRowSchema, fundingStatus, fundingStatusLabel, kindLabel, registers, type FundingRow, type Register } from "../lib/funding";
import { ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { FundingDialog } from "./funding-dialog";
import { FundingStatusBadge } from "./funding-parts";
import { MonthEndDialog } from "./funding-step-dialogs";
import { LedgerFrame } from "./ledger-frame";

const column = dataTableColumns<FundingRow>();
const statuses = [fundingStatus.waiting, fundingStatus.approved, fundingStatus.applied, fundingStatus.issued, fundingStatus.closed, fundingStatus.rejected] as const;

function FundingTable({ company, register }: { company: LedgerCompany; register: Register }) {
  const navigate = useNavigate(); const [params, setParams] = useSearchParams();
  const status = statuses.find((item) => String(item) === params.get("status")) ?? null;
  const search = usePageSearch(register.title.toLowerCase());
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${status ?? ""}|${search}` });
  const query = useFundingList(register, { companyId: company.id, page: table.page, pageSize: table.pageSize, searchQuery: search, ...(status === null ? {} : { status }) });
  const parsed = useMemo(() => query.currentData ? fundingRowSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const loans = register === registers.loans;
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("number", { header: "Number", size: 190, cell: ({ row: { original: row } }) => <div className="whitespace-normal break-words"><div className="font-medium">{row.number}</div><div className="text-xs text-muted-foreground">{loans || register === registers.credits ? `${kindLabel(row.kind)} · ` : ""}{row.purpose}</div></div> }),
      column.accessor((row) => row.bank ?? "", { id: "bank", header: loans ? "Lender" : "Bank and beneficiary", size: 160, cell: ({ row: { original: row } }) => <div className="whitespace-normal break-words"><div>{row.bank}</div>{row.beneficiary ? <div className="text-xs text-muted-foreground">{row.beneficiary}</div> : null}</div> }),
      column.accessor("amount", { header: () => right("Amount"), size: 140, cell: ({ row }) => right(formatMoney(row.original.amount, row.original.currency.symbol)) }),
      column.accessor("open", { header: () => right(register.open), size: 140, cell: ({ row }) => right(formatMoney(row.original.open, row.original.currency.symbol)) }),
      column.accessor("endDate", { header: "Ends", size: 112, cell: ({ row }) => ledgerDate(row.original.endDate) }),
      column.accessor("status", { header: "Status", size: 145, cell: ({ row }) => <FundingStatusBadge status={row.original.status} /> }),
    ]);
  }, [loans, register]);
  return <>
    <Select value={status === null ? "all" : String(status)} onValueChange={(value) => setParams({ company: company.id, ...(value === "all" ? {} : { status: value }) }, { replace: true })}>
      <SelectTrigger size="sm" aria-label="Status" className="w-48"><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="all">Every status</SelectItem>{statuses.filter((item) => !loans || (item !== fundingStatus.applied && item !== fundingStatus.issued)).map((item) => <SelectItem key={item} value={String(item)}>{fundingStatusLabel(item)}</SelectItem>)}</SelectContent></Select>
    <ServerDataTable label={register.title} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(fundingPath(register, row.id, company.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The list could not be read." : null} emptyTitle={register.empty} />
  </>;
}

/** One register: loans, trade credit or guarantees. */
export function FundingListPage({ register }: { register: Register }) {
  const [step, setStep] = useState<"add" | "month-end" | null>(null); const close = () => setStep(null);
  return <LedgerFrame title={register.title} description={register.description} action={() => <>
    {register === registers.loans ? <PermissionGuard require={ledgerKeys.postInterest}><Button size="sm" variant="outline" onClick={() => setStep("month-end")}><CalendarCheck />Post the month end</Button></PermissionGuard> : null}
    <PermissionGuard require={register.keys.create}><Button size="sm" onClick={() => setStep("add")}><Plus />New {register.one}</Button></PermissionGuard></>}>
    {(company) => <><FundingTable key={company.id} company={company} register={register} />
      {step === "add" ? <FundingDialog company={company} register={register} onClose={close} /> : null}
      {step === "month-end" ? <MonthEndDialog company={company} onClose={close} /> : null}</>}
  </LedgerFrame>;
}
