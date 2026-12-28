import { useMemo, useState } from "react";
import { ArrowRight, FileCheck2, Stamp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableMenu } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useTaxLinesQuery } from "../api/ledger-api";
import { entriesAccess } from "../lib/access";
import { entryPath, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { lineViewNumber, percent, taxKind, taxLineSchema, taxLineViews, type TaxChoice, type TaxLine } from "../lib/tax";
import { CertificateDialog, EvidenceDialog } from "./tax-line-dialogs";

const column = dataTableColumns<TaxLine>();
function Proof({ line }: { line: TaxLine }) {
  if (line.evidence) return <>{line.evidence}{line.evidenceDate ? <div className="text-xs text-muted-foreground">{ledgerDate(line.evidenceDate)}</div> : null}</>;
  if (line.reversed || !line.amount || line.kind === taxKind.sale) return "–";
  return <span className="text-muted-foreground">Missing{line.claimBy ? <span className="block text-xs">Claim by {ledgerDate(line.claimBy)}</span> : null}</span>;
}

/** Every document with tax, one row for each tax or levy on it. */
export function TaxLinesTable({ company, choice }: { company: LedgerCompany; choice: TaxChoice }) {
  const search = usePageSearch("names, documents or numbers").trim(); const [step, setStep] = useState<{ kind: "evidence" | "certificate"; line: TaxLine } | null>(null); const symbol = company.taxCurrency?.symbol ?? null;
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${choice.from}|${choice.to}|${choice.list}|${search}` });
  const query = useTaxLinesQuery({ ...ledgerAudit.tax, companyId: company.id, from: choice.from, asOf: choice.to, view: lineViewNumber(choice.list), page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? taxLineSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("date", { header: "Date", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }),
      column.accessor((row) => row.document ?? "", { id: "document", header: "Document", size: 190, cell: ({ row: { original: line } }) => <div className="whitespace-normal break-words">{line.document ?? "–"}{line.party ? <div className="text-xs text-muted-foreground">{line.party}{line.taxNumber ? `, ${line.taxNumber}` : ""}</div> : null}{line.reversed ? <Badge variant="outline">Reversed</Badge> : null}</div> }),
      column.accessor("part", { header: "Tax", size: 160, cell: ({ row: { original: line } }) => <div className="whitespace-normal break-words">{line.part} {percent(line.rate)}<div className="text-xs text-muted-foreground">{line.codeName}</div>{line.reason ? <div className="text-xs text-muted-foreground">{line.reason}</div> : null}</div> }),
      column.accessor("base", { header: () => right("Value"), size: 125, cell: ({ row: { original: line } }) => right(statementAmount(line.base, line.currency)) }),
      column.accessor("amount", { header: () => right("Tax"), size: 140, cell: ({ row: { original: line } }) => <div className="text-right tabular-nums">{statementAmount(line.amount, line.currency)}{line.currency === symbol ? null : <div className="text-xs text-muted-foreground">{statementAmount(line.taxAmount, symbol)} on the return</div>}</div> }),
      column.accessor((row) => row.evidence ?? "", { id: "proof", header: "Invoice or certificate", size: 125, cell: ({ row }) => <div className="whitespace-normal break-words"><Proof line={row.original} /></div> }),
      column.display({ id: "actions", header: "", size: 45, cell: ({ row: { original: line } }) => { const open = !line.evidence && !line.reversed && line.amount !== 0; return <TableMenu label={`Actions for ${line.document ?? "the document"}, ${line.part}`} items={[
        open && (line.kind === taxKind.purchase || line.kind === taxKind.import || line.kind === taxKind.withheldByCustomer) && { id: "evidence", label: line.kind === taxKind.withheldByCustomer ? "Certificate received" : "Tax invoice received", icon: FileCheck2, require: ledgerKeys.editTaxEvidence, onSelect: () => setStep({ kind: "evidence", line }) },
        open && line.kind === taxKind.withheldFromSupplier && { id: "certificate", label: "Give certificate", icon: Stamp, require: ledgerKeys.issueTaxCertificate, onSelect: () => setStep({ kind: "certificate", line }) },
        { id: "entry", label: "Open entry", icon: ArrowRight, require: entriesAccess, to: entryPath(line.entryId, company.id) }]} />; } }),
    ]);
  }, [company.id, symbol]);
  const list = taxLineViews.find((item) => item.value === choice.list)?.label ?? taxLineViews[0].label;
  return <><ServerDataTable label={list} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The documents could not be read." : null} emptyTitle={search ? "No document matches" : "Nothing in these days"} />
    {step?.kind === "evidence" ? <EvidenceDialog company={company} line={step.line} onClose={() => setStep(null)} /> : null}{step?.kind === "certificate" ? <CertificateDialog company={company} line={step.line} onClose={() => setStep(null)} /> : null}</>;
}
