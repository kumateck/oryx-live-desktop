import { useMemo, useState } from "react";
import { Pencil, SlidersHorizontal } from "lucide-react";
import { useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { useServerTable } from "@/shared/datatable";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveClassRulesMutation, useAssetClassesQuery, useClassRulesQuery, useRejectClassRulesMutation } from "../api/ledger-api";
import { useAssetOptions } from "../hooks/use-asset-options";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { useRead } from "../hooks/use-read";
import { classRuleRows } from "../lib/asset-rule-forms";
import { assetClassSchema, assetKindLabel, type AssetClass } from "../lib/assets";
import { ledgerAudit, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { ClassNameDialog, ClassRulesDialog } from "./asset-class-dialog";
import { ProblemNote } from "./ledger-frame";
import { RulesHistory, RulesNow, type RulesText } from "./rules-view";

const classesSchema = assetClassSchema.array();

function ClassRules({ company, item }: { company: LedgerCompany; item: AssetClass }) {
  const { has } = useAccess(); const { choices } = useAssetOptions(company, has(ledgerKeys.viewAssets)); const [approve] = useApproveClassRulesMutation(); const [reject] = useRejectClassRulesMutation();
  const text = useMemo<RulesText>(() => ({ rows: classRuleRows((key) => choices.taxClasses.find((one) => one.value === key)?.label ?? `Class ${key}`), usual: null }), [choices]); const table = useServerTable({ pageSize: 20, resetKey: item.id }); const base = { ...ledgerAudit.assetClasses, companyId: company.id };
  const history = useClassRulesQuery({ ...base, id: item.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  return <RulesNow set={item.rules} text={text} decide={{ name: `Rules of ${item.name}`, approveKey: ledgerKeys.approveClassRules, rejectKey: ledgerKeys.rejectClassRules, approve: (ruleId) => approve({ ...base, ruleId }), reject: (ruleId, reason) => reject({ ...base, ruleId, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }) }}><RulesHistory table={table} query={history} text={text} /></RulesNow>;
}

function ClassDetail({ company, id }: { company: LedgerCompany; id: string }) {
  const [open, setOpen] = useState<"rules" | "name" | null>(null); const crumbs = [{ label: "Asset classes", to: ledgerPath("asset-classes", company.id) }];
  const query = useAssetClassesQuery({ ...ledgerAudit.assetClasses, companyId: company.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, classesSchema, "The class could not be read."); const item = data?.find((one) => one.id === id);
  if (problem) return <article className="space-y-4"><PageHeader title="Class" crumbs={crumbs} /><ProblemNote message={problem} onRetry={() => void query.refetch()} /></article>;
  if (!data) return <DetailPageSkeleton label="Loading class" />;
  if (!item) return <article className="space-y-4"><PageHeader title="Class" crumbs={crumbs} /><ProblemNote message="This class was not found." /></article>;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={item.name} crumbs={[...crumbs, { label: item.name }]} actions={<div className="flex gap-2"><PermissionGuard require={ledgerKeys.editAssetClass}><Button size="sm" variant="outline" onClick={() => setOpen("name")}><Pencil />Edit</Button></PermissionGuard>
      {item.closed || item.rules.waiting ? null : <PermissionGuard require={ledgerKeys.changeClassRules}><Button size="sm" onClick={() => setOpen("rules")}><SlidersHorizontal />Change the rules</Button></PermissionGuard>}</div>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={item.closed ? "outline" : "secondary"}>{item.closed ? "Closed" : "Open"}</Badge><span className="text-muted-foreground">{assetKindLabel(item.kind)} · {item.assets} {item.assets === 1 ? "asset" : "assets"}</span></div>
    <ClassRules company={company} item={item} />
    {open === "rules" ? <ClassRulesDialog company={company} from={item} onClose={() => setOpen(null)} /> : open === "name" ? <ClassNameDialog company={company} from={item} onClose={() => setOpen(null)} /> : null}
  </article>;
}

export function AssetClassPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading class" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <ClassDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
