import { useState } from "react";
import { Check, FilePlus2, Pencil, Save, Send, Settings2, Undo2, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton, type ActionEntry } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { formatDateTime } from "@/shared/format/dates";
import { RecordProblem } from "@/shared/hr/record-problem";
import { send } from "@/shared/hr/hr-records";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { PrintButton } from "@/shared/print/print-button";
import { SignDialog } from "../components/action-form";
import { Facts, History, Loaded, Status } from "../components/record";
import { ConfirmStep, ReasonStep, useOpenDialog } from "../components/steps";
import { RowList, cols } from "../components/tables";
import { DocumentKind, documentKeys, documentLabel } from "../lib/access";
import { audit, type DocumentContent, type DocumentSummary, type RndDocument } from "../lib/api";
import { DocumentStatus, documentStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { readAfterSave } from "../lib/read-after-save";
import { DocumentPrint } from "./document-print";
import { documentTone } from "./documents-panel";
import { DocumentEditor } from "./editors";

const tabs = [{ id: "content", label: "Document" }, { id: "versions", label: "Versions" }, { id: "history", label: "Signatures and history" }] as const;
const versionColumns = cols<DocumentSummary>([
  { id: "version", header: "Version", size: 100, text: (row) => row.version }, { id: "why", header: "Why it was made", text: (row) => row.changeReason ?? "First version" }, { id: "author", header: "Author", text: (row) => row.author?.name },
  { id: "approved", header: "Approved", text: (row) => [row.approvedBy?.name, formatDateTime(row.approvedAt)].filter(Boolean).join(", ") }, { id: "status", header: "Status", size: 140, text: (row) => word(documentStatuses, row.status), cell: (row) => <Status words={documentStatuses} value={row.status} tone={documentTone(row.status)} /> }]);

interface Draft { title: string; content: DocumentContent; loadedHash: string; changed: boolean }
type Step = "submit" | "back" | "review" | "approve" | "version" | "withdraw";

/** What can be done to a document from where it stands. A version a trial has used is fixed, so it only moves forward. */
export function documentSteps(document: RndDocument, kind: DocumentKind, show: (step: Step) => void): ActionEntry[] {
  const own = documentKeys(kind), { status } = document, locked = Boolean(document.lockedAt);
  const draft = status === DocumentStatus.draft, review = status === DocumentStatus.review, reviewed = status === DocumentStatus.reviewed;
  const latest = !document.versions?.some((item) => (item.version ?? 0) > (document.version ?? 0) && item.status !== DocumentStatus.withdrawn);
  return [
    draft && { id: "submit", label: "Send for review", icon: Send, require: own.edit, onSelect: () => show("submit") },
    review && { id: "review", label: "Review and sign", icon: Check, require: own.review, onSelect: () => show("review") },
    reviewed && { id: "approve", label: "Approve and sign", icon: Check, require: own.approve, onSelect: () => show("approve") },
    (review || reviewed) && { id: "back", label: "Send back to the author", icon: Undo2, require: own.review, onSelect: () => show("back") },
    latest && (status === DocumentStatus.approved || locked) && { id: "version", label: "New version", icon: FilePlus2, require: own.create, onSelect: () => show("version") },
    (draft || review || reviewed) && !locked && { id: "withdraw", label: "Withdraw", icon: X, destructive: true, separated: true, require: own.edit, onSelect: () => show("withdraw") },
  ];
}

function DocumentSteps({ document, kind, open, close }: { document: RndDocument; kind: DocumentKind; open: Step | null; close: () => void }) {
  const navigate = useNavigate();
  const own = documentKeys(kind), id = document.id ?? "", name = `${document.code ?? ""} version ${document.version ?? 1}`;
  const [submit] = rndApi.usePostApiV1RndDocumentsByIdSubmitMutation(), [back] = rndApi.usePostApiV1RndDocumentsByIdSendBackMutation(), [review] = rndApi.usePostApiV1RndDocumentsByIdReviewMutation();
  const [approve] = rndApi.usePostApiV1RndDocumentsByIdApproveMutation(), [version] = rndApi.usePostApiV1RndDocumentsByIdVersionsMutation(), [withdraw] = rndApi.usePostApiV1RndDocumentsByIdWithdrawMutation();
  const signed = (values: { comment: string; password: string }) => ({ ...audit, id, domainEntitiesRndDocumentsSignRndRequest: { comment: values.comment.trim() || null, password: values.password } });
  switch (open) {
    case "submit": return <ConfirmStep require={own.edit} title={`Send ${name} for review?`} description="The server checks that nothing is missing. The document cannot change while it is reviewed." confirmLabel="Send for review" done="Sent for review" onClose={close} run={() => submit({ ...audit, id })} />;
    case "review": return <SignDialog require={own.review} title={`Review ${name}`} description="Your signature means you read this document and it is correct and complete. The author cannot review it." submitLabel="Sign review" done="Review signed" onClose={close} run={(values) => review(signed(values))} />;
    case "approve": return <SignDialog require={own.approve} title={`Approve ${name}`} description="Your signature puts this version in use and replaces the earlier one. The author and the reviewer cannot approve it." submitLabel="Sign approval" done="Document approved" onClose={close} run={(values) => approve(signed(values))} />;
    case "back": return <ReasonStep require={own.review} title={`Send ${name} back?`} description="It becomes a draft again so the author can change it." label="What must be changed" confirmLabel="Send back" done="Sent back to the author" onClose={close} run={(reason) => back({ ...audit, id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} />;
    case "withdraw": return <ReasonStep require={own.edit} title={`Withdraw ${name}?`} description="It stays on record but can no longer be used." confirmLabel="Withdraw" done="Document withdrawn" onClose={close} run={(reason) => withdraw({ ...audit, id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} />;
    case "version": return <ReasonStep require={own.create} title={`New version of ${document.code ?? "this document"}`} description={`It starts as a copy of version ${document.version ?? 1}, which stays in use until the new one is approved.`} label="What changes and why" confirmLabel="Create version" done="New version created" onClose={close}
      run={async (reason) => { const made = await version({ ...audit, id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } }); if (made.data) void navigate(paths.document(made.data)); return made; }} />;
    default: return null;
  }
}

type ReadDocument = Parameters<typeof readAfterSave<RndDocument>>[0];
function DocumentView({ document, refetch }: { document: RndDocument; refetch: ReadDocument }) {
  const kind = document.kind ?? DocumentKind.design, own = documentKeys(kind);
  const [tab, selectTab] = useTabParam(tabs, "content");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false), [message, setMessage] = useState("");
  const [save] = rndApi.usePutApiV1RndDocumentsByIdMutation();
  const permission = usePermissionAction(own.edit);
  const { open, show, close } = useOpenDialog<Step>();
  const editable = document.status === DocumentStatus.draft && !document.lockedAt;
  const start = (from: RndDocument) => setDraft({ title: from.title ?? "", content: from.content ?? {}, loadedHash: from.contentHash ?? "", changed: false });
  // After a save the stored document is read back, so later edits start from exactly what the server holds.
  const store = async (then: "keep" | "close") => {
    if (!draft || saving) return;
    setSaving(true);
    const failure = await send(permission.check, () => save({ ...audit, id: document.id ?? "", domainEntitiesRndDocumentsSaveRndDocumentRequest: { title: draft.title, rndFormulationId: document.rndFormulationId ?? null, content: draft.content, loadedHash: draft.loadedHash } }), "Document saved");
    setMessage(failure ?? "");
    if (!failure) {
      const stored = await readAfterSave(refetch, (record) => record.contentHash !== draft.loadedHash);
      if (stored && then === "keep") start(stored);
      else if (stored) setDraft(null);
      else { setDraft({ ...draft, changed: false }); setMessage("Your work was saved, but the saved copy could not be read back. Reload this page before you change anything else."); }
    }
    setSaving(false);
  };
  const title = document.title ?? documentLabel(kind);
  return <section className="page-fill">
    <UnsavedChangesGuard when={Boolean(draft?.changed)} />
    <PageHeader title={title} crumbs={[{ label: "Projects", to: paths.projects }, { label: document.projectCode ?? "Project", to: paths.project(document.rndProjectId) }, { label: document.code ?? title }]} actions={draft ? <>
      <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => { setDraft(null); setMessage(""); }}>{draft.changed ? "Discard changes" : "Stop editing"}</Button>
      <Button type="button" size="sm" variant="outline" disabled={saving || !draft.changed} onClick={() => void store("keep")}><Save />Save</Button>
      <Button type="button" size="sm" disabled={saving || !draft.changed} onClick={() => void store("close")}>Save and close</Button></> : <>
      <PrintButton preview={(done) => <DocumentPrint document={document} kind={kind} onClose={done} />} />
      {editable && permission.allowed ? <Button type="button" size="sm" variant="outline" onClick={() => { start(document); selectTab("content"); }}><Pencil />Edit</Button> : null}
      <DropdownButton label="Document actions" icon={Settings2} items={documentSteps(document, kind, show)} /></>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Status words={documentStatuses} value={document.status} tone={documentTone(document.status)} /><span className="text-muted-foreground">{documentLabel(kind)} {document.code}, version {document.version}</span>
      {document.lockedAt ? <span className="text-muted-foreground">Used by a trial, so this version cannot change.</span> : null}{draft?.changed ? <span role="status">Changes are not saved yet.</span> : null}</div>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
    <Tabs label="Document" tabs={tabs} active={tab} onSelect={selectTab}>
      {tab === "content" ? <div className="min-w-0 space-y-6">
        {draft ? <div className="max-w-2xl space-y-1.5"><Label htmlFor="document-title">Title</Label><Input id="document-title" value={draft.title} maxLength={255} onChange={(event) => setDraft({ ...draft, title: event.target.value, changed: true })} /></div>
          : <Facts facts={[["Project", <Link key="project" className="underline underline-offset-2" to={paths.project(document.rndProjectId)}>{document.projectTitle}</Link>], ...(kind === DocumentKind.procedure ? [["Formula", `Version ${document.formulaVersion ?? "?"}`] as const] : []), ["Author", document.author?.name],
            ...(document.changeReason ? [["Why this version was made", document.changeReason] as const] : []), ["Reviewed by", document.reviewedBy?.name ?? "Not reviewed"], ["Approved by", document.approvedBy?.name ?? "Not approved"]]} />}
        <DocumentEditor kind={kind} content={draft?.content ?? document.content ?? {}} projectId={document.rndProjectId ?? ""} transferId={document.rndTechnologyTransferId} onChange={draft && !saving ? (content) => setDraft({ ...draft, content, changed: true }) : undefined} />
      </div> : null}
      {tab === "versions" ? <RowList label="Versions" rows={document.versions} columns={versionColumns} rowId={(row) => row.id ?? ""} empty="No versions." to={(row) => paths.document(row.id)} /> : null}
      {tab === "history" ? <History signatures={document.signatures} events={document.events} /> : null}
    </Tabs>
    <DocumentSteps document={document} kind={kind} open={open} close={close} />
  </section>;
}

export function DocumentPage() {
  const { id = "" } = useParams();
  const access = useAccess();
  const query = rndApi.useGetApiV1RndDocumentsByIdQuery({ ...audit, id });
  return <Loaded query={query} title="Document" list={{ label: "Projects", to: paths.projects }}>{(document) => access.allows(documentKeys(document.kind ?? DocumentKind.design).view)
    ? <DocumentView key={document.id} document={document} refetch={query.refetch} /> : <RecordProblem title="Document" list={{ label: "Projects", to: paths.projects }} message="You do not have permission to see this kind of document." />}</Loaded>;
}
