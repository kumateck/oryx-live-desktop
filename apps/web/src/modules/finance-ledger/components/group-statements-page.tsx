import { useState } from "react";
import { BookCheck, FileSpreadsheet } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useGroupStatementsQuery } from "../api/group-api";
import { useGroupExport } from "../hooks/use-group-export";
import { useRead } from "../hooks/use-read";
import { groupReportSchema, readDays, statementTabs } from "../lib/group-statements";
import type { FinanceGroup } from "../lib/groups";
import { ledgerAudit, ledgerKeys } from "../lib/ledger";
import { RowsSkeleton } from "./figures";
import { GroupFrame } from "./group-frame";
import { GroupProblems } from "./group-problems";
import { PrepareReportDialog } from "./group-report-dialogs";
import { GroupReportView } from "./group-report-view";
import { GroupVersions } from "./group-versions";
import { ProblemNote } from "./ledger-frame";
import { StatementDay } from "./statement-dates";
import { ViewButtons } from "./view-buttons";

export function GroupExportButton({ group, days, reportId = null }: { group: string; days: { from: string; to: string }; reportId?: string | null }) {
  const { allowed, busy, save } = useGroupExport(group);
  return allowed ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void save(days, reportId)}>{busy ? <Spinner /> : <FileSpreadsheet />}{busy ? "Exporting…" : "Export Excel"}</Button> : null;
}

function Statements({ group }: { group: FinanceGroup }) {
  const [params, setParams] = useSearchParams(); const days = readDays(params); const view = statementTabs.find((item) => item.view === params.get("view"))?.view ?? "profit-and-loss"; const [preparing, setPreparing] = useState(false);
  const query = useGroupStatementsQuery({ ...ledgerAudit.groupStatements, groupId: group.id, ...days }, { skip: view === "versions", refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, groupReportSchema, "The combined statements could not be read.");
  const change = (next: Partial<typeof days>) => setParams((now) => { const address = new URLSearchParams(now); address.set("group", group.id); address.set("from", next.from ?? days.from); address.set("to", next.to ?? days.to); return address; }, { replace: true });
  return <><div className="flex flex-wrap items-end justify-between gap-3"><ViewButtons label="Statement" views={statementTabs} current={view} />
    {view === "versions" ? null : <div className="flex flex-wrap items-end gap-3"><StatementDay id="group-from" label="From" value={days.from} last={days.to} onChange={(from) => change({ from })} /><StatementDay id="group-to" label="To" value={days.to} first={days.from} onChange={(to) => change({ to })} />
      <GroupExportButton group={group.id} days={days} />{data?.canPublish ? <PermissionGuard require={ledgerKeys.prepareGroupReport}><Button size="sm" onClick={() => setPreparing(true)}><BookCheck />Save a version</Button></PermissionGuard> : null}</div>}</div>
    {view === "versions" ? <GroupVersions group={group} /> : problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : !data ? <RowsSkeleton label="Working out the combined statements" /> : <><GroupProblems report={data} /><GroupReportView report={data} view={view} /></>}
    {preparing ? <PrepareReportDialog group={group.id} days={days} onClose={() => setPreparing(false)} /> : null}</>;
}

/** The combined statements of a group: what each company brings, what is taken out, and the group figure. */
export function GroupStatementsPage() {
  return <GroupFrame title="Combined statements" description="Each figure is the sum of the companies plus the listed adjustments. Companies you may not open are one sum.">{(group) => <Statements key={group.id} group={group} />}</GroupFrame>;
}
