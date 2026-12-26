import { MicrobialLimitsDialog } from "@/shared/microbial/microbial-limits-dialog";
import { SpecificationLimitsDialog } from "@/shared/limits/specification-limits-dialog";
import { CoaReportingDialog } from "@/shared/coa-reporting/coa-reporting-dialog";
import { coaReportingKeys, type AnalysisKind } from "@/shared/coa-reporting/coa-reporting";
import { CoaTestsMenu } from "@/shared/coa-reporting/coa-tests-menu";
import { lazy, Suspense, useMemo, useState } from "react";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { assayReportingPermissions } from "../manifest";
const AssayReportingPanel = lazy(() => import("./assay-reporting-panel"));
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
import { productSpecificationChanged, productSpecificationsApi } from "../api/product-specifications-api";
import { testStageLabel } from "@/shared/specifications/specification-rules";
import { audit, completePath, completePermission, detailPath, editPath, listPath, specPermissions } from "../lib/product-specifications";

/** The product specification in the address with its tests, or what to show while it loads or when it cannot be read. */
function useSpecification() {
  const { id } = useParams();
  const query = productSpecificationsApi.useGetApiV1ProductSpecificationsByIdQuery(id ? { ...audit, id } : skipToken);
  const parsed = useMemo(() => query.currentData ? specificationSchema.safeParse(query.currentData) : null, [query.currentData]);
  const specification = parsed?.success ? parsed.data : null;
  const tests = useSpecificationTests(specification, "productSpecificationNumber");
  const unavailable = query.error || !specification ? <SpecificationUnavailable message={query.error ? apiErrorMessage(query.error) : "The server returned a specification the app could not read."}
    onRetry={() => void query.refetch()} back={{ label: "Product specifications", to: listPath }} />
    : tests.error ? <SpecificationUnavailable message={tests.error} onRetry={tests.retry} back={{ label: "Product specifications", to: listPath }} /> : null;
  return { specification, tests, loading: (query.isFetching && !query.currentData) || tests.loading, refreshing: query.isFetching || tests.refreshing, unavailable };
}
const itemName = (specification: Specification) => specification.item ? `${specification.item.name}${specification.item.code ? ` (${specification.item.code})` : ""}` : null;

/** Microbial limits on a product specification. */
const microbialLimitKeys = { view: "CanViewProductMicrobialLimits", edit: "CanEditProductMicrobialLimits" } as const;

/** The specification's own acceptance limits. */
const acceptanceLimitKeys = { view: "CanViewProductAcceptanceLimits", edit: "CanEditProductAcceptanceLimits" } as const;

export function ProductSpecificationDetailPage() {
  const { specification, tests, refreshing, unavailable } = useSpecification();
  const [approving, setApproving] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [limits, setLimits] = useState(false);
  const [acceptance, setAcceptance] = useState(false);
  const [coaTests, setCoaTests] = useState<AnalysisKind | null>(null);
  const dispatch = useDispatch();
  const approval = useApproveSpecification(VerifiableSpecification.Product, productSpecificationChanged, audit);
  if (refreshing) return <DetailPageSkeleton label="Loading specification" />;
  if (!specification || unavailable) return unavailable;
  return <>
    <SpecificationDetail specification={specification} sections={tests.sections} item={specification.item?.name ?? null}
      crumbs={[{ label: "Product specifications", to: listPath }, { label: specification.number }]}
      facts={<><KeyFact label="Product" value={specification.item?.name ?? "–"} note={specification.item?.code ?? undefined} />
        <KeyFact label="Stage" value={testStageLabel(specification.testStage)} note={specification.item?.genericName ?? undefined} /></>}
      actions={<>
        <SpecificationPrintAction kind="product" title="Product specification" specification={specification} sections={tests.sections} />
        <PermissionGuard require={assayReportingPermissions.view}><Button variant="outline" onClick={() => setReporting(true)}>COA assay reporting</Button></PermissionGuard>
        <PermissionGuard require={acceptanceLimitKeys.view}><Button variant="outline" onClick={() => setAcceptance(true)}>Acceptance limits</Button></PermissionGuard>
        {specification.microbialForm ? <PermissionGuard require={microbialLimitKeys.view}><Button variant="outline" onClick={() => setLimits(true)}>Microbial limits</Button></PermissionGuard> : null}
        <CoaTestsMenu require={coaReportingKeys.product.view} microbial={Boolean(specification.microbialForm)} onOpen={setCoaTests} />
        {!specification.isVerified ? <PermissionGuard require={specPermissions.verify}><Button variant="outline" onClick={() => setApproving(true)}><BadgeCheck />Approve</Button></PermissionGuard> : null}
        <PermissionGuard require={completePermission}><Button asChild variant="outline"><Link to={completePath(specification.id)}><ClipboardCheck />Set test references</Link></Button></PermissionGuard>
        <PermissionGuard require={specPermissions.edit}><Button asChild><Link to={editPath(specification.id)}><Pencil />Edit</Link></Button></PermissionGuard>
      </>}>
      {/* The STP test each specification test is performed by (structured STP revisions). */}
      <StpTestLinksPanel specification={{ kind: "product", id: specification.id }} />
    </SpecificationDetail>
    {limits ? <MicrobialLimitsDialog subject="product" specificationId={specification.id} keys={microbialLimitKeys} onClose={() => setLimits(false)}
      onSaved={() => dispatch(productSpecificationChanged(specification.id))} /> : null}
    {acceptance ? <SpecificationLimitsDialog subject="product" specificationId={specification.id} keys={acceptanceLimitKeys} onClose={() => setAcceptance(false)}
      onSaved={() => dispatch(productSpecificationChanged(specification.id))} /> : null}
    {coaTests !== null ? <CoaReportingDialog subject="product" specificationId={specification.id} analysisType={coaTests} keys={coaReportingKeys.product} onClose={() => setCoaTests(null)} onSaved={() => dispatch(productSpecificationChanged(specification.id))} /> : null}
    {reporting ? <PermissionGuard require={assayReportingPermissions.view}><Suspense fallback={<Skeleton className="h-32" />}>
      <AssayReportingPanel specificationId={specification.id} onClose={() => setReporting(false)} />
    </Suspense></PermissionGuard> : null}
    {approving ? <ConfirmActionDialog require={specPermissions.verify} destructive={false} title={`Approve ${specification.number}?`}
      description="Approving marks the specification as checked. Analysts test against it from then on." confirmLabel="Approve" busyLabel="Approving…" onClose={() => setApproving(false)}
      onConfirm={async () => { const error = await approval.approve(specification.id); if (!error) { setApproving(false); toast.success("Specification approved"); } return error; }} /> : null}
  </>;
}

export function CompleteProductSpecificationPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { specification, tests, loading, unavailable } = useSpecification();
  const [save] = specificationValuesApi.usePostApiV1FormResponsesSectionMutation();
  if (loading) return <FormPageSkeleton label="Loading specification" />;
  if (!specification || unavailable) return unavailable;
  if (tests.noTemplate) return <SpecificationUnavailable message="This specification has no template, so it has no tests. Edit it and choose a template." onRetry={tests.retry} back={{ label: specification.number, to: detailPath(specification.id) }} />;
  return <SpecificationCompletion key={specification.id} specification={specification} sections={tests.sections} item={itemName(specification)} require={completePermission} cancelTo={detailPath(specification.id)}
    crumbs={[{ label: "Product specifications", to: listPath }, { label: specification.number, to: detailPath(specification.id) }, { label: "Test references" }]}
    onSubmit={async (body) => {
      const result = await save({ ...audit, productSpecificationId: specification.id, body });
      if ("error" in result) return apiErrorMessage(result.error);
      if (specification.specificationNumber) dispatch(specificationValuesApi.util.invalidateTags([specificationValuesTag(specification.specificationNumber)]));
      toast.success("Test references saved");
      void navigate(detailPath(specification.id));
      return null;
    }} />;
}
