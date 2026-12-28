import { useAccess } from "@/shared/auth/use-access";
import { useGetProductReleaseTestsQuery } from "../../api/product-api";
import { useParsedQuery } from "../../hooks/use-parsed-query";
import { productReleaseTestPermissions } from "../../lib/product-access";
import { gapMessage } from "../../lib/release-tests";
import { releaseTestsSchema, type ReleaseTests } from "../../schemas/release-tests-schema";

export function ReleaseTestGaps({ gaps }: { gaps: ReleaseTests["gaps"] }) {
  if (gaps.length === 0) return null;
  return <div role="alert" className="space-y-1 rounded-md border border-destructive/50 p-3 text-sm">
    <p className="font-medium">New batches of this product cannot get every required test yet</p>
    <ul className="list-disc space-y-1 ps-5">{gaps.map((gap) => <li key={`${gap.stage}:${gap.kind}:${gap.analysisType ?? ""}`}>{gapMessage(gap)}</li>)}</ul>
  </div>;
}

/** The same warning beside the procedure, for people who may see the required tests. It never blocks the procedure. */
export function ProcedureTestGaps({ productId }: { productId: string }) {
  const permitted = useAccess().allows({ kind: "all", permissions: [productReleaseTestPermissions.view] });
  const result = useParsedQuery(useGetProductReleaseTestsQuery({ productId, module: "Quality Assurance", subModule: "Products" },
    { skip: !permitted, refetchOnMountOrArgChange: true }), releaseTestsSchema);
  return permitted && result.rows ? <ReleaseTestGaps gaps={result.rows.gaps} /> : null;
}
