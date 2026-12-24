import { useState } from "react";
import { Pencil, Plus, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAssetClassesQuery } from "../api/ledger-api";
import { useRead } from "../hooks/use-read";
import { classRulesPath, rulesOf } from "../lib/asset-rules";
import { assetClassSchema, assetKindLabel, percentText, planText, type AssetClass } from "../lib/assets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { ClassNameDialog, ClassRulesDialog } from "./asset-class-dialog";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

const classesSchema = assetClassSchema.array();

function ClassesTable({ company, onEdit, onRules }: { company: LedgerCompany; onEdit: (item: AssetClass) => void; onRules: (item: AssetClass) => void }) {
  const query = useAssetClassesQuery({ ...ledgerAudit.assetClasses, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, classesSchema, "The classes could not be read.");
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading classes" />;
  if (!data.length) return <p className="text-sm text-muted-foreground">No classes yet. Add one before the first asset.</p>;
  return <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Asset classes" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[24%]">Class</TableHead><TableHead className="w-[13%]">Kind</TableHead><TableHead className="w-[27%]">Depreciation</TableHead><TableHead className="w-[12%] text-right">Worth at the end</TableHead>
    <TableHead className="w-[12%] text-right">Assets</TableHead><TableHead className="w-[8%]">Standing</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
    <TableBody>{data.map((item) => { const values = rulesOf(item); return <TableRow key={item.id}><TableCell className="whitespace-normal break-words font-medium"><Link className="underline" to={classRulesPath(item.id, company.id)}>{item.name}</Link>{values?.factory ? <div className="text-xs font-normal text-muted-foreground">Used in production</div> : null}</TableCell><TableCell>{assetKindLabel(item.kind)}</TableCell>
      <TableCell className="whitespace-normal">{values ? <>{planText({ method: values.method, months: values.lifeMonths, yearRate: values.yearRate, units: null, residual: 0 }).replace(/, 0 in its life$/, "")}{values.fromNextMonth ? ", from the next month" : ""}</> : "No approved rules yet"}{item.rules.waiting ? <div className="text-xs text-muted-foreground">A change waits for approval</div> : null}</TableCell><TableCell className="text-right tabular-nums">{values ? percentText(values.residualShare) : "–"}</TableCell><TableCell className="text-right tabular-nums">{item.assets}</TableCell>
      <TableCell><Badge variant={item.closed ? "outline" : "secondary"}>{item.closed ? "Closed" : "Open"}</Badge></TableCell><TableCell><TableMenu label={`Actions for ${item.name}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editAssetClass, onSelect: () => onEdit(item) }, ...(item.closed || item.rules.waiting ? [] : [{ id: "rules", label: "Change the rules", icon: SlidersHorizontal, require: ledgerKeys.changeClassRules, onSelect: () => onRules(item) }])]} /></TableCell></TableRow>; })}</TableBody></Table></div>;
}

export function AssetClassesPage() {
  const [open, setOpen] = useState<{ from: AssetClass | null; name?: boolean } | null>(null);
  return <LedgerFrame title="Asset classes" description="Groups of assets that are treated alike. A class proposes the life of a new asset and changes nothing afterwards."
    action={() => <PermissionGuard require={ledgerKeys.createAssetClass}><Button size="sm" onClick={() => setOpen({ from: null })}><Plus />New class</Button></PermissionGuard>}>
    {(company) => <><ClassesTable company={company} onEdit={(from) => setOpen({ from, name: true })} onRules={(from) => setOpen({ from })} />{open?.name && open.from ? <ClassNameDialog company={company} from={open.from} onClose={() => setOpen(null)} /> : open ? <ClassRulesDialog company={company} from={open.from} onClose={() => setOpen(null)} /> : null}</>}
  </LedgerFrame>;
}
