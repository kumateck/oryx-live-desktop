import { useMemo, useState } from "react";
import { Ban, Printer, ThumbsDown, ThumbsUp } from "lucide-react";
import { useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu, type ActionItem } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveCreditNoteMutation, useCancelCreditNoteMutation, useCreditNoteQuery, useRejectCreditNoteMutation } from "../api/credit-note-api";
import { costingAudit } from "../lib/costing";
import { creditNoteDetailSchema, creditNoteKeys, creditNoteStatus, creditNotesPath, type CreditNoteDetail } from "../lib/credit-notes";
import { CreditNoteBody, CreditNotePrint } from "./credit-note-print";
import { CreditNoteStatusBadge } from "./credit-notes-page";

const crumbs = [{ label: "Credit notes", to: creditNotesPath }];
type Step = "approve" | "reject" | "cancel";

/** One decision on a credit note, sent with the version the user saw. */
function StepDialog({ step, note, onClose }: { step: Step; note: CreditNoteDetail; onClose: () => void }) {
  const [approve] = useApproveCreditNoteMutation();
  const [reject] = useRejectCreditNoteMutation();
  const [cancel] = useCancelCreditNoteMutation();
  const base = { ...costingAudit, id: note.id };
  if (step === "approve") return <ConfirmActionDialog title="Approve credit note?" confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={creditNoteKeys.approve}
    description="Your saved signature goes on the credit note as the manager's, and it gets the next number of the year." onClose={onClose} onConfirm={async () => {
      const result = await approve({ ...base, domainEntitiesCostingDecideCreditNoteRequest: { version: note.version, comments: null } });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Approval recorded"); return null;
    }} />;
  if (step === "reject") return <ReasonDialog title="Reject credit note?" label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" require={creditNoteKeys.reject}
    description="The person who prepared it is told why. It gets no number, and its batches can go on another credit note." onClose={onClose} onConfirm={async (reason) => {
      const result = await reject({ ...base, domainEntitiesCostingDecideCreditNoteRequest: { version: note.version, comments: reason } });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Credit note rejected"); return null;
    }} />;
  return <ReasonDialog title={`Cancel credit note${note.number ? ` ${note.number}` : ""}?`} label="Reason" maxLength={500} confirmLabel="Cancel credit note" busyLabel="Cancelling…" require={creditNoteKeys.cancel}
    description={`${note.number ? "It keeps its number. " : ""}Its batches can go on another credit note.`} onClose={onClose} onConfirm={async (reason) => {
      const result = await cancel({ ...base, domainEntitiesCostingCancelCreditNoteRequest: { version: note.version, reason } });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Credit note cancelled"); return null;
    }} />;
}

/** One credit note as it prints, with the manager's decision beside the title. */
export function CreditNoteDetailPage() {
  const { id = "" } = useParams();
  const query = useCreditNoteQuery({ ...costingAudit, id }, { skip: !id, refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? creditNoteDetailSchema.safeParse(query.currentData) : null, [query.currentData]);
  const [step, setStep] = useState<Step | null>(null);
  const [printing, setPrinting] = useState(false);
  if (query.isLoading) return <DetailPageSkeleton label="Loading credit note" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Credit note" crumbs={crumbs} />
    <div role="alert" className="flex items-center gap-2 text-sm text-destructive">{query.error ? apiErrorMessage(query.error) : "The credit note could not be read."}
      <Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div></article>;
  const note = parsed.data;
  const title = note.number ? `Credit note ${note.number}` : "Credit note";
  const waiting = note.status === creditNoteStatus.awaitingApproval;
  const menu: ActionItem[] = waiting || note.status === creditNoteStatus.approved
    ? [{ id: "cancel", label: "Cancel credit note", icon: Ban, destructive: true, require: creditNoteKeys.cancel, onSelect: () => setStep("cancel") }] : [];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[...crumbs, { label: note.number ?? note.customerName ?? "Credit note" }]} actions={<>
      {waiting ? <><PermissionGuard require={creditNoteKeys.approve}><Button size="sm" onClick={() => setStep("approve")}><ThumbsUp />Approve</Button></PermissionGuard>
        <PermissionGuard require={creditNoteKeys.reject}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setStep("reject")}><ThumbsDown />Reject</Button></PermissionGuard></> : null}
      <Button size="sm" variant="outline" onClick={() => setPrinting(true)}><Printer />Print</Button>
      {menu.length ? <TableMenu label={`Actions for ${title}`} items={menu} /> : null}</>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><CreditNoteStatusBadge status={note.status} />
      <span className="text-muted-foreground">Prepared by {note.createdBy ?? "–"} on {formatDate(note.createdAt)}</span></div>
    {note.rejectedAt ? <p role="status" className="text-sm text-destructive">Rejected on {formatDate(note.rejectedAt)}: {note.rejectionReason}</p> : null}
    {note.cancelledAt ? <p role="status" className="text-sm text-destructive">Cancelled on {formatDate(note.cancelledAt)}: {note.cancellationReason}</p> : null}
    <div className="overflow-x-auto rounded-md bg-muted/60 p-3"><article aria-label="Credit note" className="print-sheet print-sheet-on-page"><CreditNoteBody note={note} /></article></div>
    {step ? <StepDialog step={step} note={note} onClose={() => setStep(null)} /> : null}
    {printing ? <CreditNotePrint note={note} onClose={() => setPrinting(false)} /> : null}
  </article>;
}
