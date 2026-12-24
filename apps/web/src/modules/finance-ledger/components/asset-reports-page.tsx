import { useSearchParams } from "react-router";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAssetMovementQuery, useAssetProofQuery } from "../api/ledger-api";
import { useRead } from "../hooks/use-read";
import { movementReportSchema, proofSchema, type AssetMovementRow } from "../lib/assets";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, roleLabel, type LedgerCompany } from "../lib/ledger";
import { addressDay, statementAmount, yearStart } from "../lib/statements";
import { DayChoice } from "./day-choice";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { ViewButtons } from "./view-buttons";

const views = [{ view: "movement", label: "Movement of the period" }, { view: "proof", label: "Register beside the ledger" }] as const;
const number = (amount: number, key: string) => <TableCell key={key} className="px-1.5 text-right text-xs tabular-nums">{statementAmount(amount, null)}</TableCell>;
type Line = { key: string; label: string; amount: (row: AssetMovementRow) => number; strong?: boolean };
const lines: readonly (Line | { heading: string })[] = [{ heading: "Cost" }, { key: "co", label: "At the start", amount: (row) => row.costOpening }, { key: "ad", label: "Added", amount: (row) => row.added }, { key: "re", label: "Revalued", amount: (row) => row.revalued }, { key: "cl", label: "Sold, scrapped or ended", amount: (row) => row.costLeft }, { key: "cc", label: "At the end", amount: (row) => row.costClosing, strong: true },
  { heading: "Depreciation" }, { key: "do", label: "At the start", amount: (row) => row.depreciationOpening }, { key: "ch", label: "Charged", amount: (row) => row.charged }, { key: "im", label: "Written down", amount: (row) => row.impaired }, { key: "dl", label: "Sold, scrapped or ended", amount: (row) => row.depreciationLeft }, { key: "dc", label: "At the end", amount: (row) => row.depreciationClosing, strong: true },
  { heading: "Value" }, { key: "vo", label: "At the start", amount: (row) => row.valueOpening }, { key: "vc", label: "At the end", amount: (row) => row.valueClosing, strong: true }, { key: "uc", label: "Of which still being built", amount: (row) => row.underConstruction }];

/** Six classes fit beside each other; more go below, so nothing scrolls sideways. */
const inGroups = <T,>(rows: readonly T[], size: number) => Array.from({ length: Math.ceil(rows.length / size) }, (_, index) => rows.slice(index * size, (index + 1) * size));

function Movement({ company, from, to }: { company: LedgerCompany; from: string; to: string }) {
  const query = useAssetMovementQuery({ ...ledgerAudit.assetReports, companyId: company.id, from, to }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, movementReportSchema, "The report could not be read.");
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading the report" rows={10} />;
  if (!data.classes.length) return <p className="text-sm text-muted-foreground">There were no assets in this period.</p>;
  const groups = inGroups([...data.classes.map((row) => ({ key: row.class ?? "none", name: row.class ?? "No class", row })), { key: "total", name: "Total", row: data.total }], 6);
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">{groups.map((group) => <div key={group[0]?.key} className="rounded-lg border bg-card"><Table aria-label={`Movement of ${group.map((item) => item.name).join(", ")}`} className="table-fixed"><TableHeader><TableRow><TableHead className="w-[20%]"><span className="sr-only">What</span></TableHead>{group.map((item) => <TableHead key={item.key} className="px-1.5 text-right whitespace-normal">{item.name}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{lines.map((line) => "heading" in line ? <TableRow key={line.heading}><TableCell colSpan={group.length + 1} className="font-semibold">{line.heading}</TableCell></TableRow> : <TableRow key={line.key} className={line.strong ? "font-medium" : ""}><TableCell className="whitespace-normal text-sm">{line.label}</TableCell>{group.map((item) => number(line.amount(item.row), item.key))}</TableRow>)}</TableBody></Table></div>)}</div>;
}

function Proof({ company, asOf }: { company: LedgerCompany; asOf: string }) {
  const query = useAssetProofQuery({ ...ledgerAudit.assetReports, companyId: company.id, asOf }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, proofSchema, "The report could not be read.");
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading the report" />;
  const total = (of: "register" | "ledger" | "outside") => statementAmount(Number(data.accounts.reduce((sum, row) => sum + row[of], 0).toFixed(6)), null); const outside = data.accounts.some((row) => row.outside !== 0);
  return <><p role="status" className={data.agrees && !outside ? "text-sm text-muted-foreground" : "text-sm font-medium text-destructive"}>{!data.agrees ? "The register does not agree with the ledger. Tell your administrator." : outside ? "Entries made by hand stand on these accounts without an asset or a lease. Take them over as an asset, or reverse them." : `The register agrees with the ledger on ${ledgerDate(data.asOf)}.`}</p>
    <div className="rounded-lg border bg-card"><Table aria-label="Register beside the ledger" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[40%]">Account</TableHead><TableHead className="text-right">Register</TableHead><TableHead className="text-right">Without an asset or lease</TableHead><TableHead className="text-right">Ledger</TableHead></TableRow></TableHeader>
      <TableBody>{data.accounts.map((row) => <TableRow key={row.role}><TableCell className="whitespace-normal break-words">{row.number ? `${row.number} ${row.name ?? ""}` : <span className="text-muted-foreground">No account has the use “{roleLabel(row.role)}”</span>}</TableCell>{number(row.register, "register")}{number(row.outside, "outside")}{number(row.ledger, "ledger")}</TableRow>)}</TableBody>
      <TableFooter><TableRow><TableCell>Net</TableCell>{(["register", "outside", "ledger"] as const).map((of) => <TableCell key={of} className="px-1.5 text-right text-xs tabular-nums">{total(of)}</TableCell>)}</TableRow></TableFooter></Table></div></>;
}

function Reports({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const view = views.find((item) => item.view === params.get("view"))?.view ?? "movement";
  const to = addressDay(params.get("to")) ?? dateText(dayInBooks(company)); const asked = addressDay(params.get("from")) ?? yearStart(company, to); const from = asked <= to ? asked : yearStart(company, to);
  const change = (next: { view?: string; from?: string; to?: string }) => setParams({ company: company.id, view, from, to, ...next }, { replace: true });
  return <><div className="flex flex-wrap items-end justify-between gap-3"><ViewButtons label="Report" views={views} current={view} onChoose={(next) => change({ view: next })} />
    <div className="flex flex-wrap gap-3">{view === "movement" ? <DayChoice id="assets-from" label="From" value={from} last={to} company={company} onChange={(day) => change({ from: day })} /> : null}<DayChoice id="assets-to" label={view === "movement" ? "To" : "At the end of"} value={to} company={company} onChange={(day) => change({ to: day })} /></div></div>
    {view === "movement" ? <Movement company={company} from={from} to={to} /> : <Proof company={company} asOf={to} />}</>;
}

/** What came, went and was depreciated in a period, and the proof that the register equals the ledger. */
export function AssetReportsPage() {
  return <LedgerFrame title="Asset reports" description="From posted entries only. An amount in brackets is below zero." keepView>{(company) => <Reports key={company.id} company={company} />}</LedgerFrame>;
}
