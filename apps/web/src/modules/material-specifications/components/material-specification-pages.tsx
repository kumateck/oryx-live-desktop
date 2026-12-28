import { useMemo, useState } from "react";
import { BadgeCheck, ClipboardCheck, Pencil } from "lucide-react";
import { skipToken } from "@reduxjs/toolkit/query";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { KeyFact } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { DetailPageSkeleton, FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { specificationValuesApi, specificationValuesTag } from "@/shared/specifications/specification-api";
import { specificationSchema, type Specification } from "@/shared/specifications/specification-schema";
import { SpecificationCompletion } from "@/shared/specifications/specification-completion";
import { SpecificationPrintAction } from "@/shared/specifications/specification-print-action";
import { StpTestLinksPanel } from "@/shared/stp-content";
import { SpecificationDetail, SpecificationUnavailable } from "@/shared/specifications/specification-views";
import { useApproveSpecification, VerifiableSpecification } from "@/shared/specifications/use-approve-specification";
import { useSpecificationTests } from "@/shared/specifications/use-specification-tests";
import { useDispatch } from "react-redux";
import { MicrobialLimitsDialog } from "@/shared/microbial/microbial-limits-dialog";
import { SpecificationLimitsDialog } from "@/shared/limits/specification-limits-dialog";
import { CoaReportingDialog } from "@/shared/coa-reporting/coa-reporting-dialog";
import type { AnalysisKind } from "@/shared/coa-reporting/coa-reporting";
import { CoaTestsMenu } from "@/shared/coa-reporting/coa-tests-menu";
import { materialSpecificationsApi, specificationApproved } from "../api/material-specifications-api";
import { asKind, audit, completePath, completePermission, detailPath, editPath, listOf, specPermissions } from "../lib/material-specifications";

/** The specification in the address with its tests, or what to show while it loads or when it cannot be read. */
function useSpecification() {
  const { id } = useParams();
  const query = materialSpecificationsApi.useGetApiV1MaterialSpecificationsByIdQuery(id ? { ...audit, id } : skipToken);
  const parsed = useMemo(() => query.currentData ? specificationSchema.safeParse(query.currentData) : null, [query.currentData]);
  const specification = parsed?.success ? parsed.data : null;
  const tests = useSpecificationTests(specification, "materialSpecificationNumber");
  const kind = asKind(specification?.item?.kind) ?? 0;
  const unavailable = query.error || !specification ? <SpecificationUnavailable message={query.error ? apiErrorMessage(query.error) : "The server returned a specification the app could not read."}
    onRetry={() => void query.refetch()} back={{ label: "Material specifications", to: listOf(0) }} />
    : tests.error ? <SpecificationUnavailable message={tests.error} onRetry={tests.retry} back={{ label: "Material specifications", to: listOf(kind) }} /> : null;
  return { specification, tests, kind, loading: (query.isFetching && !query.currentData) || tests.loading, refreshing: query.isFetching || tests.refreshing, unavailable };
}
const itemName = (specification: Specification) => specification.item ? `${specification.item.name}${specification.item.code ? ` (${specification.item.code})` : ""}` : null;

export function MaterialSpecificationDetailPage() {
  const { specification, tests, kind, refreshing, unavailable } = useSpecification();
  const [approving, setApproving] = useState(false);
  const [limits, setLimits] = useState(false);
  const [acceptance, setAcceptance] = useState(false);
  const [coaTests, setCoaTests] = useState<AnalysisKind | null>(null);
  const dispatch = useDispatch();
  const approval = useApproveSpecification(VerifiableSpecification.Material, specificationApproved, audit);
  if (refreshing) return <DetailPageSkeleton label="Loading specification" />;
  if (!specification || unavailable) return unavailable;
  return <>
    <SpecificationDetail specification={specification} sections={tests.sections} item={specification.item?.name ?? null}
      crumbs={[{ label: "Material specifications", to: listOf(kind) }, { label: specification.number }]}
      facts={<><KeyFact label="Material" value={specification.item?.name ?? "–"} note={specification.item?.code ?? undefined} />
        <KeyFact label="Pharmacopoeia" value={specification.item?.pharmacopoeia ?? "–"} /></>}
      actions={<>
        {asKind(specification.item?.kind) !== null ? <SpecificationPrintAction
          kind={kind === 1 ? "packaging" : "raw"} title="Material specification" specification={specification} sections={tests.sections} /> : null}
        <PermissionGuard require={specPermissions.viewAcceptanceLimits[kind]}><Button variant="outline" onClick={() => setAcceptance(true)}>Acceptance limits</Button></PermissionGuard>
        {specification.microbialForm ? <PermissionGuard require={specPermissions.viewMicrobialLimits[kind]}><Button variant="outline" onClick={() => setLimits(true)}>Microbial limits</Button></PermissionGuard> : null}
        <CoaTestsMenu require={specPermissions.viewCoaReportedTests[kind]} microbial={Boolean(specification.microbialForm)} onOpen={setCoaTests} />
        {!specification.isVerified ? <PermissionGuard require={specPermissions.verify[kind]}><Button variant="outline" onClick={() => setApproving(true)}><BadgeCheck />Approve</Button></PermissionGuard> : null}
        <PermissionGuard require={completePermission(kind)}><Button asChild variant="outline"><Link to={completePath(specification.id)}><ClipboardCheck />Set test references</Link></Button></PermissionGuard>
        <PermissionGuard require={specPermissions.edit[kind]}><Button asChild><Link to={editPath(specification.id)}><Pencil />Edit</Link></Button></PermissionGuard>
      </>}>
      {/* The STP test each specification test is performed by (structured STP revisions). */}
      <StpTestLinksPanel specification={{ kind: "material", id: specification.id }} />
    </SpecificationDetail>
    {limits ? <MicrobialLimitsDialog subject="material" specificationId={specification.id} onClose={() => setLimits(false)} onSaved={() => dispatch(specificationApproved(specification.id))}
      keys={{ view: specPermissions.viewMicrobialLimits[kind], edit: specPermissions.editMicrobialLimits[kind] }} /> : null}
    {acceptance ? <SpecificationLimitsDialog subject="material" specificationId={specification.id} onClose={() => setAcceptance(false)} onSaved={() => dispatch(specificationApproved(specification.id))}
      keys={{ view: specPermissions.viewAcceptanceLimits[kind], edit: specPermissions.editAcceptanceLimits[kind] }} /> : null}
    {coaTests !== null ? <CoaReportingDialog subject="material" specificationId={specification.id} analysisType={coaTests} onClose={() => setCoaTests(null)} onSaved={() => dispatch(specificationApproved(specification.id))}
      keys={{ view: specPermissions.viewCoaReportedTests[kind], edit: specPermissions.editCoaReportedTests[kind] }} /> : null}
    {approving ? <ConfirmActionDialog require={specPermissions.verify[kind]} destructive={false} title={`Approve ${specification.number}?`}
      description="Approving marks the specification as checked. Analysts test against it from then on." confirmLabel="Approve" busyLabel="Approving…" onClose={() => setApproving(false)}
      onConfirm={async () => { const error = await approval.approve(specification.id); if (!error) { setApproving(false); toast.success("Specification approved"); } return error; }} /> : null}
  </>;
}

export function CompleteMaterialSpecificationPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { specification, tests, kind, loading, unavailable } = useSpecification();
  const [save] = specificationValuesApi.usePostApiV1FormResponsesSectionMutation();
  if (loading) return <FormPageSkeleton label="Loading specification" />;
  if (!specification || unavailable) return unavailable;
  if (tests.noTemplate) return <SpecificationUnavailable message="This specification has no template, so it has no tests. Edit it and choose a template." onRetry={tests.retry} back={{ label: specification.number, to: detailPath(specification.id) }} />;
  return <SpecificationCompletion key={specification.id} specification={specification} sections={tests.sections} item={itemName(specification)} require={completePermission(kind)} cancelTo={detailPath(specification.id)}
    crumbs={[{ label: "Material specifications", to: listOf(kind) }, { label: specification.number, to: detailPath(specification.id) }, { label: "Test references" }]}
    onSubmit={async (body) => {
      const result = await save({ ...audit, materialSpecificationId: specification.id, body });
      if ("error" in result) return apiErrorMessage(result.error);
      if (specification.specificationNumber) dispatch(specificationValuesApi.util.invalidateTags([specificationValuesTag(specification.specificationNumber)]));
      toast.success("Test references saved");
      void navigate(detailPath(specification.id));
      return null;
    }} />;
}
