import { Ban, CircleCheck, Eye, FileText, Flag, Play, Plus, Settings2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { PageHeader } from "@/shared/navigation/page-header";
import { SignDialog } from "../components/action-form";
import { Facts, History, Loaded, Panel, Status } from "../components/record";
import { ConfirmStep, ReasonStep, useOpenDialog } from "../components/steps";
import { RowList, Two, cols } from "../components/tables";
import { RaiseDeviationDialog } from "../deviations/deviation-dialogs";
import { NewDocumentDialog, documentTone } from "../documents/documents-panel";
import { DocumentKind, documentKeys, documentLabel, keys } from "../lib/access";
import { audit, type DocumentSummary, type DraftRow, type Transfer } from "../lib/api";
import { DocumentStatus, TransferStatus, documentStatuses, draftKinds, draftStatuses, outcomes, scales, transferStatuses, trialPurposes, trialStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { textOrNull } from "../lib/values";
import { who } from "../tests/test-columns";
import { NewTrialDialog } from "../trials/new-trial-dialog";
import { trialTone } from "../trials/trials-panel";
import { transferTone } from "./transfer-lists";

type TransferTrial = NonNullable<Transfer["trials"]>[number];
const link = "underline underline-offset-2";
const asDocumentKind = (value: number | undefined) => Object.values(DocumentKind).find((kind) => kind === value) ?? DocumentKind.transferProtocol;
const documentColumns = cols<DocumentSummary>([{ id: "title", header: "Document", text: (row) => row.title, cell: (row) => <Two main={row.title} sub={`${documentLabel(asDocumentKind(row.kind))}, ${row.code ?? ""} version ${row.version ?? 1}`} /> }, { id: "status", header: "Status", size: 150, text: (row) => word(documentStatuses, row.status), cell: (row) => <Status words={documentStatuses} value={row.status} tone={documentTone(row.status)} /> }],
  (row) => ({ label: row.code ?? "this document", items: [{ id: "open", label: "Open", icon: Eye, to: paths.document(row.id), require: documentKeys(asDocumentKind(row.kind)).view }] }));
const trialColumns = cols<TransferTrial>([{ id: "code", header: "Batch", text: (row) => row.batchCode }, { id: "purpose", header: "Purpose and scale", text: (row) => `${word(trialPurposes, row.purpose)}, ${word(scales, row.scaleType).toLowerCase()}` }, { id: "outcome", header: "Outcome", text: (row) => row.outcome === null || row.outcome === undefined ? null : word(outcomes, row.outcome) },
  { id: "review", header: "Record", text: (row) => row.recordReviewedAt ? "Reviewed" : "Not reviewed" }, { id: "status", header: "Status", size: 150, text: (row) => word(trialStatuses, row.status), cell: (row) => <Status words={trialStatuses} value={row.status} tone={trialTone(row.status)} /> }],
(row) => ({ label: row.batchCode ?? "this batch", items: [{ id: "open", label: "Open", icon: Eye, to: paths.trial(row.id), require: keys.viewTrials }] }));
const draftColumns = cols<DraftRow>([{ id: "kind", header: "Draft", text: (row) => word(draftKinds, row.kind) }, { id: "product", header: "Product", text: (row) => [row.productCode, row.productName].filter(Boolean).join(" · ") }, { id: "status", header: "Status", size: 190, text: (row) => word(draftStatuses, row.status) }],
  (row) => ({ label: word(draftKinds, row.kind), items: [{ id: "open", label: "Open", icon: Eye, to: paths.draft(row.id), require: keys.viewDrafts }] }));

function TransferView({ transfer }: { transfer: Transfer }) {
  const access = useAccess(), { open, show, close } = useOpenDialog<"start" | "complete" | "cancel" | "document" | "batch" | "deviation">();
  const [start] = rndApi.usePostApiV1RndTransfersByIdStartMutation(), [complete] = rndApi.usePostApiV1RndTransfersByIdCompleteMutation(), [cancel] = rndApi.usePostApiV1RndTransfersByIdCancelMutation();
  const { status } = transfer, id = transfer.id ?? "", projectId = transfer.rndProjectId ?? "", name = transfer.code ?? "Transfer", preparing = status === TransferStatus.preparing, running = status === TransferStatus.running;
  const kind = preparing ? DocumentKind.transferProtocol : DocumentKind.transferReport;
  const hasDocument = (transfer.documents ?? []).some((row) => row.kind === kind && (row.status ?? 0) <= DocumentStatus.approved), procedure = `${transfer.procedureTitle ?? ""}, version ${transfer.procedureVersion ?? 1}`;
  return <section className="page-fill">
    <PageHeader title={name} crumbs={[{ label: "Technology transfers", to: paths.transfers }, { label: name }]} actions={<DropdownButton label="Transfer actions" icon={Settings2} items={[
      preparing && { id: "start", label: "Start transfer", icon: Play, require: keys.startTransfer, onSelect: () => show("start") }, running && { id: "complete", label: "Complete and sign", icon: CircleCheck, require: keys.completeTransfer, onSelect: () => show("complete") }, (preparing || running) && { id: "deviation", label: "Raise a deviation", icon: Flag, require: keys.raiseDeviation, onSelect: () => show("deviation") },
      (preparing || running) && { id: "cancel", label: "Cancel transfer", icon: Ban, destructive: true, separated: true, require: keys.cancelTransfer, onSelect: () => show("cancel") }]} />} />
    <div><Status words={transferStatuses} value={status} tone={transferTone(status)} /></div>
    {transfer.outstanding?.length ? <Panel title={preparing ? "Before it can start" : "Before it can be completed"}><ul className="list-disc space-y-1 pl-5 text-sm">{transfer.outstanding.map((line) => <li key={line}>{line}</li>)}</ul></Panel> : null}
    <Facts facts={[["Project", access.allows(keys.viewProjects) ? <Link key="project" className={link} to={paths.project(projectId, "transfer")}>Open project</Link> : null], ["Formula", access.allows(keys.viewFormulas) ? <Link key="formula" className={link} to={paths.formula(projectId, transfer.rndFormulationId)}>Version {transfer.formulaVersion}</Link> : `Version ${transfer.formulaVersion ?? ""}`],
      ["Procedure", access.allows(documentKeys(DocumentKind.procedure).view) ? <Link key="procedure" className={link} to={paths.document(transfer.procedureId)}>{procedure}</Link> : procedure], ["Started by", who(transfer.executionStartedBy, transfer.executionStartedAt)], ["Completed by", who(transfer.completedBy, transfer.completedAt)], ...(transfer.cancelReason ? [["Why it was cancelled", transfer.cancelReason] as const] : [])]} />
    <Panel title="Protocol and report" aside={(preparing || running) && !hasDocument ? <PermissionGuard require={documentKeys(kind).create}><Button type="button" size="sm" onClick={() => show("document")}><FileText />Write the {documentLabel(kind).toLowerCase()}</Button></PermissionGuard> : null}>
      <RowList label="Protocol and report" rows={transfer.documents} columns={documentColumns} rowId={(row) => row.id ?? ""} empty={preparing ? "Write the transfer protocol first." : "No documents."} /></Panel>
    <Panel title="Transfer batches" aside={running ? <PermissionGuard require={keys.createTrial}><Button type="button" size="sm" onClick={() => show("batch")}><Plus />New transfer batch</Button></PermissionGuard> : null}><RowList label="Transfer batches" rows={transfer.trials} columns={trialColumns} rowId={(row) => row.id ?? ""} empty={preparing ? "Batches are made once the transfer has started." : "No batches yet."} /></Panel>
    {transfer.drafts?.length ? <Panel title="Sent to Production"><RowList label="Sent to Production" rows={transfer.drafts} columns={draftColumns} rowId={(row) => row.id ?? ""} empty="" /></Panel> : null}
    <History signatures={transfer.signatures} events={transfer.events} />
    {open === "document" ? <NewDocumentDialog kind={kind} projectId={projectId} transferId={id} suggestedTitle={`${name} ${documentLabel(kind).toLowerCase()}`} onClose={close} /> : null}
    {open === "batch" ? <NewTrialDialog projectId={projectId} transfer={{ transferId: id, formulaId: transfer.rndFormulationId ?? "", formulaVersion: transfer.formulaVersion ?? 1 }} onClose={close} /> : null}
    {open === "deviation" ? <RaiseDeviationDialog projectId={projectId} subject={{ transferId: id }} about={name} onClose={close} /> : null}
    {open === "start" ? <ConfirmStep require={keys.startTransfer} title={`Start ${name}?`} description="Transfer batches can be made once it has started." confirmLabel="Start transfer" done="Transfer started" onClose={close} run={() => start({ ...audit, id })} /> : null}
    {open === "complete" ? <SignDialog require={keys.completeTransfer} title={`Complete ${name}`} description="Your signature means the protocol was followed and its criteria were met. A bill of materials and a procedure go to Production for approval." submitLabel="Sign and complete" done="Transfer completed" onClose={close} run={(values) => complete({ ...audit, id, domainEntitiesRndDocumentsSignRndRequest: { comment: textOrNull(values.comment), password: values.password } })} /> : null}
    {open === "cancel" ? <ReasonStep require={keys.cancelTransfer} title={`Cancel ${name}?`} description="End or abort its batches first. The record is kept." confirmLabel="Cancel transfer" done="Transfer cancelled" onClose={close} run={(reason) => cancel({ ...audit, id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} /> : null}
  </section>;
}
export function TransferPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndTransfersByIdQuery({ ...audit, id })} title="Technology transfer" list={{ label: "Technology transfers", to: paths.transfers }}>{(transfer) => <TransferView key={transfer.id} transfer={transfer} />}</Loaded>;
}
