import { MissingApprovalNotice } from "@/shared/approvals/missing-approval-notice";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { coaSections } from "@/shared/ard-view/raw-data/coa-sections";
import { CertificateChangeRequestNotice, PendingCertificateEditButton } from "@/shared/ard-view/pending-certificate-actions";
import { TestCorrectionPanel } from "@/shared/qc/test-correction-panel";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { certificateSignatories } from "@/shared/ard-view/certificate-signatures";
import { CertificatePreview } from "@/shared/ard-view/certificate-preview";
import { AtrRequestSection } from "@/shared/qc/atr-request-section";
import { certificateOwnLimits, judgeByLimits, withOwnLimits } from "@/shared/ard-view/raw-data/certificate-limits";
import { buildCoaCompliancePayload, recordedCoaCompliance, undecidedMessage, undecidedTests, type CoaComplianceItem } from "@/shared/ard-view/raw-data/coa-compliance";
import { ProductSummary } from "@/shared/ard-view/templates/sumary/product";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { AssignmentSheet, type FieldAssignment } from "@/shared/qc/assignment-sheet";
import { ReassignPanel } from "@/shared/qc/assignment-views";
import { WorksheetProgress } from "@/shared/qc/worksheet-progress";
import { assignedFieldIds } from "@/shared/qc/assignments";
import { issueNumber, useNextSerial } from "@/shared/qc/qc-numbers";
import { TestEntry, TestEntryEmpty } from "@/shared/qc/test-entry";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { atrFormsApi } from "../api/atr-api";
import { useAtrWorksheet } from "../hooks/use-atr-worksheet";
import { atrApprovalDocument, atrAudit, atrListPath, atrPermissions, atrPrintsFilled, atrStepPath, stageLabels } from "../lib/atr";
import { AtrWorksheet, AtrWorksheetPreview } from "./atr-worksheet";
import { BulkResultsLoader } from "./bulk-results-loader";
import { TestFormulaActions } from "@/modules/questions/formula-repair";
import { formFields } from "@/shared/form-response/form-model";

type Sheet = ReturnType<typeof useAtrWorksheet>;
/** Saving a draft refreshes only the saved response through its cache tags (atr-api.ts), so entry needs no page reload. */
const noReload = () => {};
const useAtrId = () => useParams().id ?? "";

function Frame({ sheet, title, children }: { sheet: Sheet; title: string; children: ReactNode }) {
  if (sheet.loading) return <DetailPageSkeleton label="Loading test request" />;
  if (sheet.error || !sheet.atr) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center"><h1 className="text-lg font-semibold">Test request unavailable</h1>
    <p className="text-sm text-muted-foreground">{sheet.error ?? "The request could not be found."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={sheet.retry}>Retry</Button><Button asChild size="sm"><Link to={atrListPath(1)}>Test requests</Link></Button></div></div>;
  const atr = sheet.atr;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`${title} · ${atr.product}`} crumbs={[{ label: "Analytical test requests", to: atrListPath(atr.status ?? 1) }, { label: `${atr.batchNumber ?? "Batch"} · ${stageLabels[atr.stage ?? -1] ?? ""}` }, { label: title }]} />
    {children}
  </article>;
}
const summary = (sheet: Sheet) => <ProductSummary title="Product analytical worksheet" data={sheet.rawAtr ?? undefined} specNumber={sheet.ard?.specNumber ?? undefined} stpNumber={sheet.ard?.productStandardTestProcedure?.stpNumber ?? undefined} />;
const back = (sheet: Sheet) => atrListPath(sheet.atr?.status ?? 1);

export function AtrAssignPage() {
  const id = useAtrId();
  const navigate = useNavigate();
  const sheet = useAtrWorksheet(id);
  const [assign, assigning] = atrFormsApi.usePostApiV1FormAssigneesMutation();
  const permission = usePermissionAction(atrPermissions.assign);
  const nextSerial = useNextSerial();
  const submit = async (assignments: FieldAssignment[]): Promise<string | null> => {
    const denied = permission.check();
    if (denied) return denied;
    const atr = sheet.atr;
    if (!sheet.form || !atr?.bmrId || !atr.stepId) return "This request has no test form or production step.";
    const year = new Date().getFullYear();
    const serial = await nextSerial("AtrIssueNumber", `${String(year).slice(-2)}/`);
    const deniedAfterSerial = permission.check();
    if (deniedAfterSerial) return deniedAfterSerial;
    const result = await assign({ ...atrAudit, domainEntitiesFormsRequestCreateFormAssigneeRequest: { formId: sheet.form.id, batchManufacturingRecordId: atr.bmrId, productionActivityStepId: atr.stepId,
      ...(atr.stage === 0 || atr.stage === 1 || atr.stage === 2 ? { stage: atr.stage } : {}), formFieldAssignees: assignments, ...(serial === null ? {} : { issueNumber: issueNumber(year, serial) }) } });
    if ("error" in result) {
      if (apiErrorCode(result.error) === "FormAssignee.NotFound") { toast.error("Analysts are already assigned to this test. Reassign them instead."); void navigate(atrStepPath(id, "reassign")); return null; }
      return apiErrorMessage(result.error);
    }
    toast.success("Test assigned");
    void navigate(back(sheet));
    return null;
  };
  return <Frame sheet={sheet} title="Assign test">{sheet.form ? <AssignmentSheet key={id} analystPermission={atrPermissions.start} form={sheet.form} summary={summary(sheet)} require={atrPermissions.assign} saving={assigning.isLoading} onSubmit={submit} onCancel={() => void navigate(back(sheet))} />
    : <TestEntryEmpty kind="no-form" details={[{ label: "Product", value: sheet.atr?.product ?? null }, { label: "Stage", value: stageLabels[sheet.atr?.stage ?? -1] ?? null }]} onBack={() => void navigate(back(sheet))} />}</Frame>;
}

export function AtrReassignPage() {
  const sheet = useAtrWorksheet(useAtrId());
  return <Frame sheet={sheet} title="Reassign analysts">{summary(sheet)}
    {sheet.assignees ? <ReassignPanel assignees={sheet.assignees} require={atrPermissions.reassign} audit={atrAudit} onDone={sheet.reload} /> : <p className="text-sm text-muted-foreground">No analysts are assigned to this test yet.</p>}</Frame>;
}

export function AtrTestPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const sheet = useAtrWorksheet(useAtrId(), { enteringTest: true });
  const mine = useMemo(() => assignedFieldIds(sheet.assignees, user?.id ?? null), [sheet.assignees, user?.id]);
  const details = [{ label: "Form", value: sheet.form?.name ?? null }, { label: "You", value: user?.name ?? null }, { label: "Product", value: [sheet.atr?.product, sheet.atr?.productCode].filter(Boolean).join(" · ") }];
  return <Frame sheet={sheet} title="Enter results">
    {sheet.responseId ? <TestCorrectionPanel responseId={sheet.responseId} kind="product" canReturn={false} onReturned={sheet.reload} /> : null}
    {!sheet.form || !sheet.context ? <TestEntryEmpty kind="no-form" details={details} onBack={() => void navigate(back(sheet))} />
      : mine.size === 0 ? <>{summary(sheet)}<TestEntryEmpty kind="not-assigned" details={details} onBack={() => void navigate(back(sheet))} /></>
      : <TestEntry progressTo={atrStepPath(sheet.atr?.id ?? "", "progress")} form={sheet.form} mine={mine} stored={sheet.stored} context={sheet.context} audit={atrAudit} require={atrPermissions.start} summary={summary(sheet)} onReload={noReload} onDone={() => void navigate(back(sheet))}
        prefill={(controls) => sheet.form ? <BulkResultsLoader atr={sheet.atr} form={sheet.form} mine={mine} controls={controls} /> : null}
        formulaActions={(disabled, onRepaired) => <TestFormulaActions testId={sheet.atr?.id ?? ""} fields={sheet.form ? formFields(sheet.form).filter(field => mine.has(field.id)) : []}
          responses={sheet.responses} disabled={disabled} onRepaired={onRepaired} onReload={sheet.reload} />} />}
  </Frame>;
}

export function AtrProgressPage() {
  const id = useAtrId();
  const sheet = useAtrWorksheet(id, { fresh: true });
  return <Frame sheet={sheet} title="Test progress">
    {sheet.responseId ? <TestCorrectionPanel responseId={sheet.responseId} kind="product" canReturn={false} onReturned={sheet.reload} /> : null}
    {summary(sheet)}
    <WorksheetProgress form={sheet.form} stored={sheet.stored} responses={sheet.responses}
      assignments={sheet.assignees} submitted={atrPrintsFilled(sheet.atr?.status ?? null)}
      preview={(close) => <AtrWorksheetPreview sheet={sheet} filled onClose={close} />} />
  </Frame>;
}

/** QC checking a product test: the analytical raw data, its print, and the certificate of analysis generated from it. */
export function AtrResultsPage() {
  const navigate = useNavigate();
  const sheet = useAtrWorksheet(useAtrId());
  const [generate, generating] = atrFormsApi.usePostApiV1FormGenerateCertificateProductByBatchManufacturingRecordIdAndProductionActivityStepIdMutation();
  const permission = usePermissionAction(atrPermissions.check);
  const [printing, setPrinting] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [message, setMessage] = useState("");
  // The certificate shows only the tests reported on it; the worksheet below keeps them all.
  const sections = useMemo(() => withOwnLimits(coaSections(sheet.rawForm?.sections ?? [], sheet.responseDetail?.coaHiddenFieldIds), certificateOwnLimits(sheet.responseDetail?.acceptance)), [sheet.rawForm, sheet.responseDetail]);
  const submitted = Boolean(sheet.responseDetail?.checkedAt);
  const pendingResponseId = sheet.certificate.label === "Pending approval" ? sheet.responseId : null;
  const rechecked = useMemo(() => judgeByLimits(buildCoaCompliancePayload(sections, sheet.responses), submitted ? sheet.responseDetail?.acceptanceNow : sheet.responseDetail?.acceptance), [sections, sheet.responses, sheet.responseDetail, submitted]);
  const inferred = useMemo(() => submitted ? judgeByLimits(recordedCoaCompliance(sections, sheet.responses), sheet.responseDetail?.acceptance)
    : rechecked, [sections, sheet.responses, sheet.responseDetail, submitted, rechecked]);
  const [compliance, setCompliance] = useState<CoaComplianceItem[]>([]);
  useEffect(() => { setCompliance(inferred); }, [inferred]);
  const atr = sheet.atr;
  const issue = async () => {
    setMessage("");
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const undecided = undecidedTests(compliance);
    if (undecided) { setMessage(undecidedMessage(undecided)); return; }
    if (!atr?.bmrId || !atr.stepId) { setMessage("This request has no production step."); return; }
    const result = await generate({ ...atrAudit, batchManufacturingRecordId: atr.bmrId, productionActivityStepId: atr.stepId,
      body: compliance.flatMap((item) => item.formSectionId ? [{ formSectionId: item.formSectionId, complies: item.complies ?? false }] : []) });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Certificate of analysis submitted for approval");
    void navigate(back(sheet));
  };
  const worksheet = <AtrWorksheet atr={sheet.rawAtr} specNumber={sheet.ard?.specNumber ?? null} stpNumber={sheet.ard?.productStandardTestProcedure?.stpNumber ?? null} form={sheet.rawForm} responses={sheet.responses} blank={false} />;
  return <Frame sheet={sheet} title="Analytical raw data">
    {atr && sheet.certificate.canGenerate ? <MissingApprovalNotice type={atrApprovalDocument(atr)} /> : null}
    <div className="flex flex-wrap items-center justify-end gap-2"><Button type="button" variant="outline" disabled={!sheet.rawForm} onClick={() => setPrinting(true)}>Print</Button>
      <PendingCertificateEditButton response={sheet.responseDetail} sections={sections} compliance={inferred} rechecked={rechecked} onSaved={sheet.reload} />
      <PermissionGuard require={atrPermissions.check}><Button type="button" disabled={!sheet.rawForm} onClick={() => { sheet.reload(); setPreviewing(true); }}>
        {sheet.certificate.canGenerate ? "Preview certificate" : `View certificate · ${sheet.certificate.label}`}</Button></PermissionGuard>
      {pendingResponseId ? <ApprovalAssignee modelType="Response" modelId={pendingResponseId} /> : null}</div>
    {sheet.responseId ? <TestCorrectionPanel responseId={sheet.responseId} kind="product" canReturn={atr?.status === 4 && sheet.certificate.canGenerate}
      onReturned={() => { toast.success("Test returned to the analyst for correction"); void navigate(atrListPath(3)); }} /> : null}
    {sheet.formMissing ? <p className="text-sm text-muted-foreground">This product has no test form for this stage.</p> : worksheet}
    {printing ? <PrintPreviewDialog title="Product analytical raw data" onClose={() => setPrinting(false)}>{worksheet}</PrintPreviewDialog> : null}
    {previewing && atr ? <Dialog open onOpenChange={(open) => { if (!open && !generating.isLoading) setPreviewing(false); }}><DialogContent className="sm:max-w-5xl">
      <DialogHeader><DialogTitle>Certificate of analysis</DialogTitle><DialogDescription className="flex flex-wrap items-center gap-2">
        <span>{sheet.certificate.canGenerate ? "Check each test's compliance, then submit the certificate for approval." : sheet.certificate.label}</span>
        {pendingResponseId ? <ApprovalAssignee modelType="Response" modelId={pendingResponseId} /> : null}</DialogDescription></DialogHeader>
      <DialogBody><CertificateChangeRequestNotice response={sheet.responseDetail} />
        <CertificatePreview kind="Product" sections={sections} responses={sheet.responses} compliance={compliance}
          editable={sheet.certificate.canGenerate} notes={sheet.responseDetail?.certificateNotes}
        signatories={certificateSignatories(sheet.responses, sheet.responseDetail)}
        facts={{ received: atr.acknowledgedAt, batchNumber: atr.batchNumber, made: atr.made, expires: atr.expires, arNumber: atr.arNumber, sampled: atr.sampledAt, analysed: atr.testedAt, subject: `${atr.product}${atr.productCode ? ` · ${atr.productCode}` : ""}` }}
        extra={[{ label: "Composition", value: atr.composition }, { label: "Pack style", value: atr.packing }, { label: "Shelf life", value: atr.shelfLife }]}
        onCompliance={(sectionId, complies) => { if (sheet.certificate.canGenerate) setCompliance((list) => list.map((item) => item.formSectionId === sectionId ? { ...item, complies, requiresReview: false } : item)); }} />
        {message ? <p role="alert" className="mt-2 text-sm text-destructive">{message}</p> : null}
        <div className="mt-6 border-t pt-4"><AtrRequestSection data={sheet.rawAtr} response={sheet.responseDetail} /></div></DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={generating.isLoading} onClick={() => setPreviewing(false)}>Close</Button>
        <PendingCertificateEditButton response={sheet.responseDetail} sections={sections} compliance={inferred} rechecked={rechecked} onSaved={sheet.reload} />
        {sheet.certificate.canGenerate ? <Button type="button" disabled={generating.isLoading || compliance.length === 0} onClick={() => void issue()}>{generating.isLoading ? <><Spinner />Submitting…</> : "Generate certificate"}</Button> : null}</DialogFooter>
    </DialogContent></Dialog> : null}
  </Frame>;
}
