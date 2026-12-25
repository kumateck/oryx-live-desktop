import { useMemo, useState } from "react";
import { Ban, Check, MessageSquarePlus, Pencil, Play, Undo2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { ReasonDialog } from "@/shared/actions/reason-dialog";
import { AttachmentOpener } from "@/shared/attachments/attachment-opener";
import { useAccess } from "@/shared/auth/use-access";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useActionQuery, useCancelActionMutation, useCloseActionMutation, useReturnActionMutation, useStartActionMutation } from "../api/action-api";
import { reportAudit, useEhsFile } from "../api/report-api";
import { actionDone, actionKeys, actionOpen, actionsPath, isOver, isWork, recordPath, showDay } from "../lib/actions";
import { ehsPermissions } from "../lib/ehs";
import { incident, inProgress, myWorkPath, reportKinds } from "../lib/reports";
import { actionSchema, type Action } from "../schemas/action-schema";
import { ActionStatusBadge } from "./action-badges";
import { ActionDialog } from "./action-dialog";
import { CommentDialog } from "./comment-dialog";
import { RecordProblem } from "./record-problem";
import { ReportFiles } from "./report-files";
import { HistoryLines } from "./report-history";

type Step = "start" | "done" | "comment" | "edit" | "close" | "return" | "cancel";

function Comments({ action }: { action: Action }) {
  const fileOf = useEhsFile();
  return <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">Comments ({action.comments.length})</h2>
    {action.comments.length ? <ol className="divide-y">{action.comments.map((comment) => <li key={comment.id} className="space-y-1.5 py-2.5 text-sm">
      <p className="flex flex-wrap justify-between gap-x-4 text-muted-foreground"><span className="font-medium text-foreground">{comment.by ?? "Unnamed"}</span><span>{formatDateTime(comment.at)}</span></p>
      <p className="whitespace-pre-wrap break-words">{comment.text}</p>
      {comment.files.length ? <ul className="flex flex-wrap gap-x-4 gap-y-1">{comment.files.map((file) => <li key={file.id} className="flex items-center gap-1.5"><AttachmentOpener file={fileOf(file)} />{file.showsInjury ? <Badge variant="destructive">Shows an injury</Badge> : null}</li>)}</ul> : null}
    </li>)}</ol> : <p className="text-sm text-muted-foreground">Nobody has commented yet.</p>}
  </section>;
}

function useSteps(action: Action) {
  const { has } = useAccess();
  const open = action.reportStatus === inProgress, own = open && action.isMine && has(ehsPermissions.ownWork) && isWork(action.status), team = open && action.seesRecord && !isOver(action.status);
  return {
    start: own && action.status === actionOpen, done: own, edit: team && isWork(action.status) && has(actionKeys.edit),
    comment: own ? "own" as const : team && has(actionKeys.edit) ? "team" as const : null,
    check: team && action.status === actionDone && action.mayCheck && has(actionKeys.check), cancel: team && has(actionKeys.cancel),
  };
}

function OneAction({ action, own }: { action: Action; own: boolean }) {
  const may = useSteps(action);
  const [step, setStep] = useState<{ name: Step; version: number } | null>(null);
  const [start] = useStartActionMutation(), [closeAction] = useCloseActionMutation(), [returnAction] = useReturnActionMutation(), [cancelAction] = useCancelActionMutation();
  // A step belongs to what was on the screen when its button was pressed.
  const go = (name: Step) => () => setStep({ name, version: action.version });
  const end = () => setStep(null), id = action.id;
  const finished = (result: { error?: unknown }, text: string) => { if (result.error) return apiErrorMessage(result.error); toast.success(text); return null; };
  const back = own ? { label: "My EHS work", to: myWorkPath } : { label: "EHS actions", to: actionsPath };
  const buttons = [
    ...(may.cancel ? [<Button key="cancel" type="button" size="sm" variant="outline" onClick={go("cancel")}><Ban />Cancel action</Button>] : []),
    ...(may.edit ? [<Button key="edit" type="button" size="sm" variant="outline" onClick={go("edit")}><Pencil />Edit</Button>] : []),
    ...(may.comment ? [<Button key="comment" type="button" size="sm" variant="outline" onClick={go("comment")}><MessageSquarePlus />Comment</Button>] : []),
    ...(may.start ? [<Button key="start" type="button" size="sm" variant="outline" onClick={go("start")}><Play />Start</Button>] : []),
    ...(may.done ? [<Button key="done" type="button" size="sm" onClick={go("done")}><Check />Done</Button>] : []),
    ...(may.check ? [<Button key="return" type="button" size="sm" variant="outline" onClick={go("return")}><Undo2 />Return</Button>, <Button key="close" type="button" size="sm" onClick={go("close")}><Check />Close action</Button>] : []),
  ];
  const record = action.reportNumber && action.reportKind !== null && action.reportId && action.seesRecord ? <Link to={recordPath(action.reportKind, action.reportId)} className="underline underline-offset-4">{action.reportNumber}</Link> : action.reportNumber;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={action.title} crumbs={[back, { label: action.number }]} actions={buttons.length ? buttons : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{action.number}</span><ActionStatusBadge status={action.status} />{action.overdue ? <Badge variant="destructive">Overdue</Badge> : null}
      {action.status === actionDone && action.isMine && !action.mayCheck ? <p className="text-muted-foreground">Somebody else checks your work now.</p> : null}</div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">Description</h2><p className={`whitespace-pre-wrap break-words text-sm ${action.description ? "" : "text-muted-foreground"}`}>{action.description ?? "–"}</p></section>
        <Comments action={action} />
        <ReportFiles owner="Action" recordId={id} kind={action.reportKind ?? incident} files={action.files} open={may.comment !== null} />
        <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">History</h2><HistoryLines lines={action.history} named={false} /></section>
      </div>
      <DetailGroup title="Facts">
        <DetailItem label="Responsible" value={action.responsible} /><DetailItem label="Due" value={showDay(action.dueDate)} />
        <DetailItem label={action.reportKind === null ? "Record" : reportKinds[action.reportKind].title.slice(0, -1)} value={record} /><DetailItem label="What happened" value={action.reportTitle} /><DetailItem label="Site" value={action.site} />
        {action.finding ? <DetailItem label="Finding" value={action.finding} /> : null}
        <DetailItem label="Given by" value={action.givenBy} /><DetailItem label="Given" value={formatDateTime(action.givenAt)} />
        {action.doneAt ? <DetailItem label="Done" value={formatDateTime(action.doneAt)} /> : null}{action.closedAt ? <DetailItem label="Closed" value={[formatDateTime(action.closedAt), action.closedBy].filter(Boolean).join(" · ")} /> : null}
      </DetailGroup>
    </div>
    {step?.name === "edit" && action.reportId ? <ActionDialog reportId={action.reportId} recordNumber={action.reportNumber ?? ""} action={action} onClose={end} /> : null}
    {step?.name === "comment" && may.comment ? <CommentDialog action={action} as={may.comment} onClose={end} /> : null}
    {step?.name === "done" ? <CommentDialog action={action} as="done" onClose={end} /> : null}
    {step?.name === "start" ? <ConfirmActionDialog title={`Start ${action.number}`} description="The EHS team sees that you are working on it." confirmLabel="Start" busyLabel="Starting…" destructive={false} require={ehsPermissions.ownWork} onClose={end}
      onConfirm={async () => finished(await start({ ...reportAudit, id, domainEntitiesEhsEhsVersionRequest: { version: step.version } }), `${action.number} started`)} /> : null}
    {step?.name === "close" ? <ConfirmActionDialog title={`Close ${action.number}`} description="You accept that this is done. It cannot be changed afterwards." confirmLabel="Close action" busyLabel="Closing…" destructive={false} require={actionKeys.check} onClose={end}
      onConfirm={async () => finished(await closeAction({ ...reportAudit, id, domainEntitiesEhsEhsVersionRequest: { version: step.version } }), `${action.number} closed`)} /> : null}
    {step?.name === "return" ? <ReasonDialog title={`Return ${action.number}`} description={`${action.responsible ?? "The responsible person"} gets it back and reads your reason.`} label="What is still missing?" confirmLabel="Return" busyLabel="Returning…" require={actionKeys.check} onClose={end}
      onConfirm={async (reason) => finished(await returnAction({ ...reportAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }), `${action.number} returned`)} /> : null}
    {step?.name === "cancel" ? <ReasonDialog title={`Cancel ${action.number}`} description="Nobody has to do it any more. It stays in the list as cancelled." label="Reason" confirmLabel="Cancel action" busyLabel="Cancelling…" require={actionKeys.cancel} onClose={end}
      onConfirm={async (reason) => finished(await cancelAction({ ...reportAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }), `${action.number} cancelled`)} /> : null}
  </article>;
}

/** One action, for people who may see it; with `own` as the person who must do it reaches it from their own work. */
export function ActionPage({ own = false }: { own?: boolean }) {
  const { id = "" } = useParams();
  const query = useActionQuery({ ...reportAudit, id }, { skip: !id });
  const action = useMemo(() => { const parsed = actionSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the action" groups={3} />;
  if (!action) return <RecordProblem title="This action is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned an action this app could not read."} back={own ? { to: myWorkPath, label: "My EHS work" } : { to: actionsPath, label: "EHS actions" }} onRetry={() => void query.refetch()} />;
  return <OneAction action={action} own={own} />;
}
