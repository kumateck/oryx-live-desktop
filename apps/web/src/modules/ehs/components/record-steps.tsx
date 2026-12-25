import { useState } from "react";
import { Ban, Check, RotateCcw, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { ReasonDialog } from "@/shared/actions/reason-dialog";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useClosingSteps } from "../api/closing-api";
import { reportAudit } from "../api/report-api";
import { awaitingClosure, closed, inProgress, reported, reportKinds } from "../lib/reports";
import type { Report } from "../schemas/report-schema";
import { MissingList } from "./record-closing";

type StepName = "ask" | "close" | "return" | "reopen" | "cancel";
/** A step belongs to what was on the screen when its button was pressed. */
interface Step { name: StepName; version: number; missing: readonly string[] }

/** The buttons for ending a record or opening it again, for this person and this moment. */
export function useRecordSteps(report: Report) {
  const { has } = useAccess();
  const { keys, one } = reportKinds[report.kind];
  const [step, setStep] = useState<Step | null>(null);
  const go = (name: StepName) => () => setStep({ name, version: report.version, missing: report.missingToClose });
  const decides = report.status === awaitingClosure && report.mayDecideClosure && has(keys.close);
  const buttons = [
    ...((report.status === reported || report.status === inProgress) && has(keys.cancel) ? [<Button key="cancel" type="button" size="sm" variant="outline" onClick={go("cancel")}><Ban />Cancel {one}</Button>] : []),
    ...(report.status === inProgress && has(keys.askToClose) ? [<Button key="ask" type="button" size="sm" variant="outline" onClick={go("ask")}><Check />Ask to close</Button>] : []),
    ...(decides ? [<Button key="return" type="button" size="sm" variant="outline" onClick={go("return")}><Undo2 />Return</Button>, <Button key="close" type="button" size="sm" onClick={go("close")}><Check />Close {one}</Button>] : []),
    ...(report.status === closed && has(keys.reopen) ? [<Button key="reopen" type="button" size="sm" variant="outline" onClick={go("reopen")}><RotateCcw />Open again</Button>] : []),
  ];
  return { buttons, step, end: () => setStep(null) };
}

function NotReady({ number, missing, onClose }: { number: string; missing: readonly string[]; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent>
    <DialogHeader><DialogTitle>{number} is not ready to be closed</DialogTitle></DialogHeader>
    <DialogBody className="space-y-3"><DialogDescription>This is still missing:</DialogDescription><MissingList items={missing} /></DialogBody>
    <DialogFooter><Button type="button" onClick={onClose}>OK</Button></DialogFooter>
  </DialogContent></Dialog>;
}

export function RecordStepDialog({ report, step, onClose }: { report: Report; step: Step | null; onClose: () => void }) {
  const { keys, one } = reportKinds[report.kind], { number } = report;
  const send = useClosingSteps(report.kind);
  if (!step) return null;
  const finished = (result: { error?: unknown }, text: string) => { if (result.error) return apiErrorMessage(result.error); toast.success(text); return null; };
  const plain = { ...reportAudit, id: report.id, domainEntitiesEhsEhsVersionRequest: { version: step.version } };
  const because = (reason: string) => ({ ...reportAudit, id: report.id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } });
  if (step.name === "ask" && step.missing.length) return <NotReady number={number} missing={step.missing} onClose={onClose} />;
  if (step.name === "ask") return <ConfirmActionDialog title={`Ask to close ${number}`} description="Nothing in it can be changed until somebody has decided. They close it, or return it with a reason." confirmLabel="Ask to close" busyLabel="Asking…" destructive={false} require={keys.askToClose} onClose={onClose}
    onConfirm={async () => finished(await send.ask(plain), `${number} waits to be closed`)} />;
  // With several stages in the approval settings, this may be one signature of more.
  if (step.name === "close") return <ConfirmActionDialog title={`Close ${number}`} description={`You accept that this ${one} is complete. Once closed, nothing in it can be changed.`} confirmLabel={`Close ${one}`} busyLabel="Closing…" destructive={false} require={keys.close} onClose={onClose}
    onConfirm={async () => finished(await send.close(plain), `Your decision on ${number} is saved`)} />;
  if (step.name === "return") return <ReasonDialog title={`Return ${number}`} description="The EHS team can change it again and reads your reason." label="What is still missing?" confirmLabel="Return" busyLabel="Returning…" require={keys.close} onClose={onClose}
    onConfirm={async (reason) => finished(await send.giveBack(because(reason)), `${number} returned`)} />;
  if (step.name === "reopen") return <ReasonDialog title={`Open ${number} again`} description="The EHS team can change it again, and it must be closed once more. Its closed actions stay closed." label="Reason" confirmLabel="Open again" busyLabel="Opening…" require={keys.reopen} onClose={onClose}
    onConfirm={async (reason) => finished(await send.reopen(because(reason)), `${number} is open again`)} />;
  return <ReasonDialog title={`Cancel ${number}`} description="Use this for a duplicate or a report that is not genuine. It stays in the list as cancelled with your reason, and its unfinished actions are cancelled too. This cannot be undone." label="Reason" confirmLabel={`Cancel ${one}`} busyLabel="Cancelling…" require={keys.cancel} onClose={onClose}
    onConfirm={async (reason) => finished(await send.cancel(because(reason)), `${number} cancelled`)} />;
}
