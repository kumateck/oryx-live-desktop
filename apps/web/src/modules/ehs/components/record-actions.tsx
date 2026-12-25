import { useMemo, useState } from "react";
import { ListPlus } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useReportActionsQuery } from "../api/action-api";
import { reportAudit } from "../api/report-api";
import { actionKeys, actionPath } from "../lib/actions";
import { inProgress } from "../lib/reports";
import { actionLinesSchema } from "../schemas/action-schema";
import type { Report } from "../schemas/report-schema";
import { ActionStatusBadge, DueDate } from "./action-badges";
import { ActionDialog } from "./action-dialog";

/** The actions of one record; each opens on its own page. */
export function RecordActions({ report }: { report: Report }) {
  const { has } = useAccess();
  const query = useReportActionsQuery({ ...reportAudit, reportId: report.id });
  const [giving, setGiving] = useState(false);
  const actions = useMemo(() => { const parsed = actionLinesSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <FormPageSkeleton label="Loading the actions" sections={[4]} />;
  if (!actions) return <div role="alert" className="space-y-2 text-sm"><p>{query.error ? apiErrorMessage(query.error) : "The server returned actions this app could not read."}</p><Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  return <section className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">Actions ({actions.length})</h2>
      {report.status === inProgress && has(actionKeys.give) ? <Button type="button" size="sm" variant="outline" onClick={() => setGiving(true)}><ListPlus />Give an action</Button> : null}</div>
    {actions.length ? <ul className="divide-y rounded-lg border">{actions.map((action) => <li key={action.id} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 p-3 text-sm">
      <span className="min-w-0 flex-1 break-words"><Link to={actionPath(action.id)} className="font-medium underline-offset-4 hover:underline">{action.title}</Link><span className="block text-muted-foreground">{[action.number, action.responsible].filter(Boolean).join(" · ")}</span></span>
      <DueDate {...action} /><ActionStatusBadge status={action.status} />
    </li>)}</ul> : <p className="text-sm text-muted-foreground">No actions are given yet.</p>}
    {giving ? <ActionDialog reportId={report.id} recordNumber={report.number} onClose={() => setGiving(false)} /> : null}
  </section>;
}
