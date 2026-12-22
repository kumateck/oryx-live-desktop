import { useMemo } from "react";
import { z } from "zod";
import { Link, useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { noteRowsSchema, useGetApiV1ProductionScheduleApprovedProductsByProductIdQuery } from "@/modules/finished-goods-notes/notes";
import { packsOf } from "@/modules/finished-goods-notes/lib/receipt";
import { productsApi } from "@/shared/api/generated/products";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMonthYear } from "@/shared/format/dates";
import { daysUntil, dueState } from "@/shared/format/due-dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { addSplits, formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { approvedProductsPath, audit } from "../approved-products";
import { batchStock, type BatchStock } from "../lib/batch-stock";
import { BatchStockTable } from "./batch-stock-table";
import { BinCard } from "./bin-card";

const { useGetApiV1ProductByProductIdQuery } = productsApi;
const text = z.string().nullish().transform((value) => value?.trim() || null);
const productSchema = z.object({ name: text, code: text });

/** Packs over every batch, each counted in its own packing style. */
function Total({ label, note, batches, of }: { label: string; note: string; batches: readonly BatchStock[]; of: "physical" | "reserved" | "available" }) {
  const counts = batches.filter((batch) => batch[of] > 0).map((batch) => ({ packs: packsOf(batch[of], batch.layout), perShipper: batch.perShipper }));
  if (counts.some((count) => count.packs === null)) return <KeyFact label={label} value="See batches" note="A packing style is incomplete" />;
  const packs = counts.reduce((sum, count) => sum + (count.packs ?? 0), 0);
  const split = addSplits(counts.map((count) => shipperSplit(Math.floor(count.packs ?? 0), count.perShipper)));
  return <KeyFact label={label} value={`${formatCount(packs)} ${packs === 1 ? "pack" : "packs"}`} note={<><span className="block">{formatShippers(split)}</span><span className="block">{note}</span></>} />;
}

function StockSummary({ batches }: { batches: readonly BatchStock[] }) {
  const held = batches.filter((batch) => batch.physical > 0);
  const next = held.find((batch) => batch.expires && batch.state !== "expired");
  return <KeyFacts>
    <Total label="In stock" note="Everything in the store" batches={held} of="physical" />
    <Total label="Reserved for orders" note="On packing lists, not yet sent" batches={held} of="reserved" />
    <Total label="Free to use" note="Can go on a new packing list" batches={held} of="available" />
    <KeyFact label="Batches in stock" value={formatCount(new Set(held.map((batch) => batch.batchId ?? batch.id)).size)} note={held.some((batch) => batch.state === "expired") ? "Some have expired" : undefined} />
    <KeyFact label="Next to expire" value={formatMonthYear(next?.expires) ?? "–"} note={next ? `Batch ${next.batchNumber ?? "–"}` : undefined} state={next ? dueState(daysUntil(next.expires)) : "none"} />
  </KeyFacts>;
}

type TabId = "batches" | "bin";
const tabs: TabItem<TabId>[] = [{ id: "batches", label: "Stock by batch" }, { id: "bin", label: "Bin card" }];

/** View Details of an approved product: what is in stock, batch by batch, and every movement on its bin card. */
export function ApprovedProductPage() {
  const { id = "" } = useParams();
  const productQuery = useGetApiV1ProductByProductIdQuery({ ...audit, productId: id }, { skip: !id });
  const stockQuery = useGetApiV1ProductionScheduleApprovedProductsByProductIdQuery({ ...audit, productId: id }, { skip: !id });
  const product = useMemo(() => { const parsed = productSchema.safeParse(productQuery.data ?? null); return parsed.success ? parsed.data : null; }, [productQuery.data]);
  const stock = useMemo(() => { const parsed = noteRowsSchema.safeParse(stockQuery.data ?? []); return parsed.success ? parsed.data : []; }, [stockQuery.data]);
  const batches = useMemo(() => batchStock(stock), [stock]);
  const [active, select] = useTabParam(tabs, "batches");
  const [params, setParams] = useSearchParams();
  const showBatch = (batchId: string | null) => setParams((current) => { const next = new URLSearchParams(current); next.set("tab", "bin"); if (batchId) next.set("batch", batchId); else next.delete("batch"); return next; }, { replace: true });
  if (productQuery.isLoading) return <DetailPageSkeleton label="Loading product" groups={2} />;
  if (!product) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Product unavailable</h1><p className="text-sm text-muted-foreground">{productQuery.error ? apiErrorMessage(productQuery.error) : "The server returned a product the app could not read."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => void productQuery.refetch()}>Retry</Button><Button asChild size="sm"><Link to={approvedProductsPath}>Approved Products</Link></Button></div></div>;
  const name = product.name ?? "Product";
  return <article className="min-w-0 space-y-4">
    <PageHeader title={name} crumbs={[{ label: "Approved Products", to: approvedProductsPath }, { label: name }]} />
    <p className="text-sm text-muted-foreground">{product.code ?? "No code"}</p>
    {stockQuery.data ? <StockSummary batches={batches} /> : null}
    <Tabs label="Product stock" tabs={tabs} active={active} onSelect={select}>
      {active === "batches" ? <BatchStockTable rows={batches} loading={stockQuery.isLoading} error={stockQuery.error ? apiErrorMessage(stockQuery.error) : null} onRetry={() => void stockQuery.refetch()} onOpen={showBatch} />
        : <BinCard productId={id} batches={batches} batchId={params.get("batch")} onBatch={showBatch} />}
    </Tabs>
  </article>;
}
