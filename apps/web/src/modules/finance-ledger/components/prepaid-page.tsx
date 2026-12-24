import { useMemo, useState } from "react";
import { CircleStop, History } from "lucide-react";
import { useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { TableMenu } from "@/shared/actions";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { usePrepaidCostsQuery } from "../api/ledger-api";
import { expenseKind, prepaidSchema, type PrepaidCost } from "../lib/expenses";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { BookTabs } from "./book-tabs";
import { DocumentsTable } from "./documents-table";
import { EndDialog } from "./end-dialog";
import { LedgerFrame } from "./ledger-frame";
import { MovesTable } from "./moves-table";

const column = dataTableColumns<PrepaidCost>();
type Step = { kind: "history" | "end"; cost: PrepaidCost };
const monthName = (date: string) => localDay(date).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

function PrepaidTable({ company, onStep }: { company: LedgerCompany; onStep: (step: Step) => void }) {
  const [params] = useSearchParams(); const symbol = company.ledgerCurrency.symbol;
  const [asOf, setAsOf] = useState(() => dateText(dayInBooks(company))); const [usedToo, setUsedToo] = useState(params.get("used") === "yes");
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${asOf}|${usedToo}` });
  const query = usePrepaidCostsQuery({ ...ledgerAudit.prepaid, companyId: company.id, asOf, usedToo, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? prepaidSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const money = (name: "total" | "used" | "left", header: string) => column.accessor(name, { header: () => <div className="text-right">{header}</div>, size: 115, cell: ({ row }) => <div className="text-right tabular-nums">{formatMoney(row.original[name], symbol)}</div> });
    return column.columns([
      column.accessor((row) => row.name ?? "", { id: "name", header: "Cost", size: 215, cell: ({ row: { original: cost } }) => <div className="whitespace-normal break-words"><div>{cost.name}{cost.isStopped ? <Badge variant="outline" className="ml-2">Ended</Badge> : null}</div><div className="text-xs text-muted-foreground">{[cost.supplier, cost.document].filter(Boolean).join(" · ")}</div></div> }),
      column.accessor((row) => row.account ?? "", { id: "account", header: "Becomes a cost on", size: 150, cell: ({ row }) => <span className="whitespace-normal break-words">{[row.original.account, row.original.project].filter(Boolean).join(" · ")}</span> }),
      column.accessor("firstMonth", { header: "Months", size: 125, cell: ({ row }) => `${row.original.months} from ${monthName(row.original.firstMonth)}` }),
      money("total", "Paid ahead"), money("used", "Used"), money("left", "Left"),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: cost } }) => <TableMenu label={`Actions for ${cost.name ?? "this cost"}`} items={[
        { id: "history", label: "History", icon: History, require: ledgerKeys.viewPrepaid, onSelect: () => onStep({ kind: "history", cost }) },
        ...(cost.isStopped || cost.left === 0 ? [] : [{ id: "end", label: "End early", icon: CircleStop, require: ledgerKeys.createPrepaidEnd, onSelect: () => onStep({ kind: "end", cost }) }])]} /> }),
    ]);
  }, [onStep, symbol]);
  return <>
    <div className="flex flex-wrap items-end justify-end gap-4">
      <div className="flex h-9 items-center gap-2"><Checkbox id="used-too" checked={usedToo} onCheckedChange={(checked) => setUsedToo(checked === true)} /><Label htmlFor="used-too">Show used up costs too</Label></div>
      <div className="w-44 space-y-1 text-sm"><span aria-hidden="true">At the end of</span><DatePicker id="prepaid-as-of" label="At the end of" value={localDay(asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) setAsOf(dateText(day)); }} /></div></div>
    <ServerDataTable label="Costs paid ahead" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The costs could not be read." : null} emptyTitle={`Nothing paid ahead on ${ledgerDate(asOf)}`} />
  </>;
}

/** Costs paid for months to come. ORYX moves each month's part to the cost account by itself. */
export function PrepaidCostsPage() {
  const [step, setStep] = useState<Step | null>(null); const close = () => setStep(null);
  return <LedgerFrame title="Costs paid ahead" description="Insurance, rent and other costs paid for months to come. ORYX books each month's part by itself at the end of the month." keepView>
    {(company) => <><BookTabs label="Costs paid ahead" tabs={[
      { value: "costs", label: "Costs", content: () => <PrepaidTable company={company} onStep={setStep} /> },
      { value: "ends", label: "Ended early", content: () => <DocumentsTable company={company} book="prepaid-ends" label="Costs ended early" emptyTitle="No cost was ended early" /> },
    ]} />
      {step?.kind === "end" ? <EndDialog company={company} kind={expenseKind.prepaidEnd} prepaid={step.cost} onClose={close} /> : null}
      {step?.kind === "history" ? <Dialog open onOpenChange={(open) => { if (!open) close(); }}><DialogContent className="sm:max-w-5xl"><DialogHeader><DialogTitle>History of {step.cost.name}</DialogTitle><DialogDescription>What was paid ahead and what each month used, from the books.</DialogDescription></DialogHeader><DialogBody><MovesTable company={company} source="prepaid" id={step.cost.id} /></DialogBody></DialogContent></Dialog> : null}</>}
  </LedgerFrame>;
}
