import { Button } from "@/components/ui/button";
import { Skeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import type { DomainEntitiesProductsProductPackingRevisionDto } from "@/shared/api/generated/products";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { formatQuantityNumber } from "@/shared/units/quantity";
import {
  useGetApiV1ProductByProductIdPackingHistoryProductionQuery,
  useGetApiV1ProductByProductIdPackingHistoryQaQuery,
} from "../../api/product-api";
import { useProductWorkspace } from "../../hooks/use-product-workspace";

const formatQuantity = (value: number | null | undefined, origin: "entered" | "calculated" = "entered") =>
  value == null ? "—" : formatQuantityNumber(value, origin);

function Revision({ revision }: { revision: DomainEntitiesProductsProductPackingRevisionDto }) {
  const date = formatDateTime(revision.changedAt);
  const unitOccurrences = new Map<string, number>();
  return <details className="rounded-md border bg-card">
    <summary className="cursor-pointer rounded-md px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-ring">
      <span className="font-medium">{revision.name || "Packing style"} · Revision {revision.revisionNumber}</span>
      {date ? <span className="ms-2 text-muted-foreground">{date}</span> : null}
      <span className="mt-1 block break-words text-muted-foreground">
        {revision.changedByName || (revision.changedById ? "Name unavailable" : "Migration baseline")} · {revision.reason}
      </span>
    </summary>
    <div className="space-y-3 border-t px-4 py-3 text-sm">
      {revision.description ? <p className="whitespace-pre-wrap break-words">{revision.description}</p> : null}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div><dt className="text-muted-foreground">Base packing unit</dt>
          <dd>{revision.basePackingUomName || revision.basePackingUomSymbol || "—"}</dd></div>
        <div><dt className="text-muted-foreground">Base packing quantity</dt><dd>{formatQuantity(revision.basePackingQuantity)}</dd></div>
        <div><dt className="text-muted-foreground">Expected yield</dt><dd>{formatQuantity(revision.expectedYield)}</dd></div>
        <div><dt className="text-muted-foreground">Packs per shipper</dt><dd>{formatQuantity(revision.packPerShipper)}</dd></div>
        <div><dt className="text-muted-foreground">Base units per pack</dt>
          <dd>{revision.unitsPerPack == null ? "Cannot convert" : formatQuantity(revision.unitsPerPack, "calculated")}</dd></div>
        <div><dt className="text-muted-foreground">Default style</dt><dd>{revision.isDefault ? "Yes" : "No"}</dd></div>
      </dl>
      {revision.units?.length ? <div>
        <h3 className="font-medium">Packing units</h3>
        <ol className="mt-1 list-decimal space-y-1 ps-5">
          {revision.units.map((unit) => {
            const identity = `${unit.uomId}:${unit.order}:${unit.quantity}`;
            const occurrence = (unitOccurrences.get(identity) ?? 0) + 1;
            unitOccurrences.set(identity, occurrence);
            return <li key={`${identity}:${occurrence}`}>
              {unit.name || unit.symbol || "Unit name unavailable"} · {formatQuantity(unit.quantity)}
            </li>;
          })}
        </ol>
      </div> : null}
    </div>
  </details>;
}

export function PackingStyleHistory({ productId }: { productId: string }) {
  const { mode } = useProductWorkspace();
  const request = { productId, module: mode === "qa" ? "Quality Assurance" : "Production", subModule: "Products" };
  const production = useGetApiV1ProductByProductIdPackingHistoryProductionQuery(request, { skip: mode !== "production" });
  const qa = useGetApiV1ProductByProductIdPackingHistoryQaQuery(request, { skip: mode !== "qa" });
  const history = mode === "qa" ? qa : production;

  if (history.isLoading) return <SkeletonRegion label="Loading packing style history" className="space-y-2">
    <Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" />
  </SkeletonRegion>;
  if (history.error) return <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
    {apiErrorMessage(history.error)} <Button type="button" size="sm" variant="outline" onClick={() => void history.refetch()}>Retry</Button>
  </div>;
  if (!history.currentData?.length) return <p className="text-sm text-muted-foreground">No packing style revisions yet.</p>;

  return <section className="space-y-2" aria-label="Packing style revisions">
    {history.currentData.map((revision) => <Revision key={`${revision.productPackingId}:${revision.revisionNumber}`} revision={revision} />)}
  </section>;
}
