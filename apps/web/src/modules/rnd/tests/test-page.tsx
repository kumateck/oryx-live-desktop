import { useState } from "react";
import { Check, FlaskConical, PackageCheck, Pencil, Send, Settings2, TestTube, Undo2, X } from "lucide-react";
import { Link, useParams } from "react-router";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { PageHeader } from "@/shared/navigation/page-header";
import { PrintButton } from "@/shared/print/print-button";
import { Facts, History, Loaded, Panel, Status } from "../components/record";
import { ConfirmStep, ReasonStep, useOpenDialog } from "../components/steps";
import { RowList, cols } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type TestLine, type TestRequest } from "../lib/api";
import { TestStatus, sampleTypes, testStatuses } from "../lib/labels";
import { paths } from "../lib/paths";
import { amount } from "../lib/values";
import { everyResult, latestResult, resultDefs, testDefs, who, type ResultLine } from "./test-columns";
import { DecideDialog, ReceiveDialog, ResultDialog, SampleDialog, canCancel } from "./test-dialogs";
import { testTone } from "./test-list";
import { TestPrint } from "./test-print";

const link = "underline underline-offset-2";

type Step = "sample" | "receive" | "submit" | "back" | "decide" | "cancel";
function TestView({ request }: { request: TestRequest }) {
  const access = useAccess(), { open, show, close } = useOpenDialog<Step>();
  const [recording, setRecording] = useState<TestLine | null>(null);
  const [submit] = rndApi.usePostApiV1RndTestRequestsByIdSubmitMutation(), [back] = rndApi.usePostApiV1RndTestRequestsByIdSendBackMutation(), [cancel] = rndApi.usePostApiV1RndTestRequestsByIdCancelMutation();
  const { status } = request, id = request.id ?? "", name = request.code ?? "Test request", testing = status === TestStatus.received || status === TestStatus.testing, results = everyResult(request);
  return <section className="page-fill">
    <PageHeader title={name} crumbs={[{ label: "R&D test requests", to: paths.tests }, { label: name }]} actions={<><PrintButton preview={(done) => <TestPrint request={request} onClose={done} />} /><DropdownButton label="Sample actions" icon={Settings2} items={[
      status === TestStatus.requested && { id: "sample", label: "Take the sample", icon: TestTube, require: keys.collectSample, onSelect: () => show("sample") }, status === TestStatus.sampled && { id: "receive", label: "Receive in QC", icon: PackageCheck, require: keys.receiveSample, onSelect: () => show("receive") },
      status === TestStatus.testing && { id: "submit", label: "Submit results for decision", icon: Send, require: keys.recordResult, onSelect: () => show("submit") }, status === TestStatus.submitted && { id: "decide", label: "Decide and sign", icon: Check, require: keys.decideTest, onSelect: () => show("decide") },
      status === TestStatus.submitted && { id: "back", label: "Send back to the analyst", icon: Undo2, require: keys.decideTest, onSelect: () => show("back") }, canCancel(request) && { id: "cancel", label: "Cancel request", icon: X, destructive: true, separated: true, require: keys.cancelTest, onSelect: () => show("cancel") }]} /></>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Status words={testStatuses} value={status} tone={testTone(status)} />{request.holdsTrial && (status ?? TestStatus.requested) <= TestStatus.submitted ? <span className="text-muted-foreground">The trial waits for this decision.</span> : null}</div>
    <Facts facts={[["AR number", request.arNumber], ["Batch", access.allows(keys.viewTrials) ? <Link key="batch" className={link} to={paths.trial(request.rndTrialBatchId)}>{request.batchCode}</Link> : request.batchCode], ["Project", request.projectTitle],
      ["Taken at", request.rndStabilityStudyId ? access.allows(keys.viewStability) ? <Link key="study" className={link} to={paths.study(request.rndStabilityStudyId)}>Stability study {request.studyCode}</Link> : `Stability study ${request.studyCode ?? ""}` : request.stageName], ["Sample", request.sampleType === undefined ? null : sampleTypes[request.sampleType]], ["Why it is tested", request.purpose],
      ["Asked by", who(request.requestedBy, request.requestedAt)], ["Sample taken by", who(request.sampledBy, request.sampledAt)], ["Amount taken", request.sampleQuantity ? `${amount(request.sampleQuantity, request.sampleUnit) ?? ""} from ${request.containersSampled ?? 1} container${request.containersSampled === 1 ? "" : "s"}` : null], ["Sampling note", request.samplingNote],
      ["Received in QC by", who(request.receivedBy, request.receivedAt)], ["Submitted by", who(request.submittedBy, request.submittedAt)], ["Decided by", who(request.decidedBy, request.decidedAt)], ["Reason", request.decisionNote]]} />
    <Panel title="Tests"><RowList label="Tests" rows={request.tests} rowId={(row) => row.id ?? ""} empty="No tests." columns={cols<TestLine>(testDefs, testing ? (row) => ({ label: row.name ?? "test", items: [{ id: "record", label: latestResult(row) ? "Correct result" : "Record result", icon: latestResult(row) ? Pencil : FlaskConical, require: keys.recordResult, onSelect: () => setRecording(row) }] }) : undefined)} /></Panel>
    {results.length > (request.tests?.length ?? 0) ? <Panel title="Every result entered"><RowList label="Every result entered" rows={results} rowId={(row) => row.id ?? ""} empty="" columns={cols<ResultLine>(resultDefs)} /></Panel> : null}
    <History signatures={request.signatures} events={request.events} />
    {recording ? <ResultDialog request={request} test={recording} onClose={() => setRecording(null)} /> : null}{open === "sample" ? <SampleDialog request={request} onClose={close} /> : null}{open === "receive" ? <ReceiveDialog request={request} onClose={close} /> : null}{open === "decide" ? <DecideDialog request={request} onClose={close} /> : null}
    {open === "submit" ? <ConfirmStep require={keys.recordResult} title={`Submit the results of ${name}?`} description="Every test needs a result. They can no longer be changed unless QC sends them back." confirmLabel="Submit results" done="Results submitted" onClose={close} run={() => submit({ ...audit, id })} /> : null}
    {open === "back" ? <ReasonStep require={keys.decideTest} title={`Send ${name} back?`} description="The analyst can then correct the results." label="What must be looked at" confirmLabel="Send back" done="Sent back to the analyst" onClose={close} run={(reason) => back({ ...audit, id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} /> : null}
    {open === "cancel" ? <ReasonStep require={keys.cancelTest} title={`Cancel ${name}?`} description="A request can be cancelled until testing begins." confirmLabel="Cancel request" done="Request cancelled" onClose={close} run={(reason) => cancel({ ...audit, id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} /> : null}
  </section>;
}
export function TestRequestPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndTestRequestsByIdQuery({ ...audit, id })} title="Test request" list={{ label: "R&D test requests", to: paths.tests }}>{(request) => <TestView key={request.id} request={request} />}</Loaded>;
}
