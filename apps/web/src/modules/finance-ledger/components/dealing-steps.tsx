import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import { InputTypes } from "@/shared/forms/input-types";
import { useAcceptDealingMutation, useAnswerDealingCancellationMutation, useAnswerDealingMutation, useApproveDealingMutation, useAskDealingCancellationMutation, useDisputeDealingMutation, useWithdrawDealingMutation } from "../api/group-api";
import { useCostAccountLoader } from "../hooks/use-dealing-choices";
import { dealingKind, dealingName, stepInfo, type Dealing, type DealingStep } from "../lib/dealings";
import { chosen, dateText, dayInBooks, ledgerAudit, ledgerKeys, localDay, reversalFormSchema, type LedgerCompany, type ReversalFormValues } from "../lib/ledger";

interface StepProps { dealing: Dealing; company: LedgerCompany; onClose: () => void }
const base = ({ dealing, company }: StepProps) => ({ ...ledgerAudit.dealings, companyId: company.id, id: dealing.id });
const both = "ORYX posts it in the books of both companies at once, or in neither.";

function CancelDialog(props: StepProps) {
  const { dealing, company, onClose } = props; const permission = usePermissionAction(ledgerKeys.askCancellation); const [ask, asking] = useAskDealingCancellationMutation(); const [message, setMessage] = useState(""); const earliest = localDay(dealing.date); const today = dayInBooks(company);
  const form = useForm<ReversalFormValues>({ resolver: zodResolver(reversalFormSchema), defaultValues: { date: today < earliest ? earliest : today, reason: "" } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage(""); const result = await ask({ ...base(props), domainEntitiesFinanceLedgerCancelFinanceDealingRequest: { version: dealing.version, date: dateText(values.date), reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Sent to the other company"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Ask to cancel ${dealingName(dealing.number)}`} description="It stays in both books until the other company agrees. Then both sides are taken back together." form={form} columns="" submitLabel="Ask to cancel" busy={asking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    fields={[{ type: InputTypes.DATE, name: "date", label: "Date of the cancellation", required: true, minDate: earliest, maxDate: localDay(company.lastDate) }, { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true }]} />;
}

const costSchema = z.object({ account: chosen("Choose the cost account") });
/** A cost the other company paid stays a cost of the group, so the one that owes says which cost it is. */
function AcceptCostDialog(props: StepProps) {
  const { dealing, company, onClose } = props; const permission = usePermissionAction(ledgerKeys.acceptDealing); const [accept, accepting] = useAcceptDealingMutation(); const [message, setMessage] = useState(""); const accounts = useCostAccountLoader(company);
  const form = useForm<z.infer<typeof costSchema>>({ resolver: zodResolver(costSchema), defaultValues: { account: null } });
  const submit = form.handleSubmit(async ({ account }) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!account) return;
    setMessage(""); const result = await accept({ ...base(props), domainEntitiesFinanceLedgerAcceptFinanceDealingRequest: { version: dealing.version, costAccountId: account.value } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Accepted and posted in both books"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Accept ${dealingName(dealing.number)}`} description={`${dealing.otherCompany} paid this for your company. ${both}`} form={form} columns="" submitLabel="Accept" busy={accepting.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    fields={[{ type: InputTypes.SELECT, name: "account", label: "Cost account", mode: "single", source: "async", loadOptions: accounts, required: true, description: "The other company does not see which one you choose." }]} />;
}

/** One step on a dealing. The version makes sure that nobody decides about something that changed meanwhile. */
export function DealingStepDialog({ step, ...props }: StepProps & { step: DealingStep }) {
  const { dealing, onClose } = props; const { version } = dealing; const name = dealingName(dealing.number); const { key } = stepInfo[step];
  const [approve] = useApproveDealingMutation(); const [accept] = useAcceptDealingMutation(); const [dispute] = useDisputeDealingMutation(); const [answer] = useAnswerDealingMutation(); const [withdraw] = useWithdrawDealingMutation(); const [reply] = useAnswerDealingCancellationMutation();
  const done = (result: { data?: string } | { error: Parameters<typeof apiErrorMessage>[0] }, words: string) => { if ("error" in result) return apiErrorMessage(result.error); toast.success(words); return null; };
  if (step === "cancel") return <CancelDialog {...props} />;
  if (step === "accept" && dealing.kind === dealingKind.paidOnBehalf && !dealing.isClaim) return <AcceptCostDialog {...props} />;
  if (step === "approve") return <ConfirmActionDialog title={`Approve ${name}?`} description={`${dealing.otherCompany} then sees it and accepts or disputes it. Nothing is posted yet.`} confirmLabel="Approve and send" busyLabel="Sending…" destructive={false} require={key} onClose={onClose} onConfirm={async () => done(await approve({ ...base(props), domainEntitiesFinanceLedgerFinanceDealingStepRequest: { version } }), "Sent to the other company")} />;
  if (step === "accept") return <ConfirmActionDialog title={`Accept ${name}?`} description={both} confirmLabel="Accept" busyLabel="Posting…" destructive={false} require={key} onClose={onClose} onConfirm={async () => done(await accept({ ...base(props), domainEntitiesFinanceLedgerAcceptFinanceDealingRequest: { version } }), "Accepted and posted in both books")} />;
  if (step === "agree") return <ConfirmActionDialog title={`Agree to cancel ${name}?`} description="Both books get the opposite entry at once, on the day that was asked for." confirmLabel="Agree" busyLabel="Cancelling…" destructive require={key} onClose={onClose} onConfirm={async () => done(await reply({ ...base(props), domainEntitiesFinanceLedgerAnswerFinanceDealingCancellationRequest: { version, agree: true } }), "Cancelled in both books")} />;
  const texts = { dispute: ["Dispute", "It goes back to the other company with your reason. Nothing is posted.", "What is wrong"], answer: ["Answer the dispute about", "The other company sees your answer and decides again. If the dealing is wrong, withdraw it and prepare a new one.", "Your answer"],
    withdraw: ["Withdraw", "Nothing was posted, and it cannot be sent again.", "Reason"], refuse: ["Keep", "The dealing stays in both books, and the other company sees your reason.", "Reason"] } as const;
  const [verb, description, label] = texts[step];
  return <ReasonDialog title={`${verb} ${name}?`} description={description} label={label} confirmLabel={stepInfo[step].label} busyLabel="Saving…" maxLength={500} require={key} onClose={onClose} onConfirm={async (reason) => {
    const request = { ...base(props), domainEntitiesFinanceLedgerFinanceDealingStepRequest: { version, reason } };
    return step === "dispute" ? done(await dispute(request), "Sent back") : step === "answer" ? done(await answer(request), "Sent again") : step === "withdraw" ? done(await withdraw(request), "Withdrawn")
      : done(await reply({ ...base(props), domainEntitiesFinanceLedgerAnswerFinanceDealingCancellationRequest: { version, agree: false, reason } }), "The dealing stays");
  }} />;
}
