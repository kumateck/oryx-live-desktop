import type { RequestBatch, RequestProduct } from "./packing-lists";

/** One packing list line: packs of one batch of a requested product, entered as shippers and loose packs. */
export interface PackingLine { key: string; productId: string; noteId: string | null; shippers: number; loose: number }

export const linePacks = (line: PackingLine, perShipper: number) => line.shippers * Math.max(perShipper, 0) + line.loose;

let counter = 0;
export const newLineKey = () => `line-${++counter}`;

/** Splits packs into whole shippers and loose packs. */
export function split(packs: number, perShipper: number) {
  if (perShipper <= 0) return { shippers: 0, loose: packs };
  return { shippers: Math.floor(packs / perShipper), loose: packs % perShipper };
}

const expiry = (batch: RequestBatch) => batch.expiryDate ? new Date(batch.expiryDate).getTime() : Number.MAX_SAFE_INTEGER;

/** Auto-allocate FEFO: each product's requested packs from its batches in expiry order, up to what is available. */
export function autoAllocate(products: readonly RequestProduct[]): PackingLine[] {
  return products.flatMap((product) => {
    let still = Math.min(product.requested, product.available);
    return [...product.batches].sort((a, b) => expiry(a) - expiry(b)).flatMap((batch) => {
      if (still <= 0 || batch.availablePacks <= 0) return [];
      const packs = Math.min(still, batch.availablePacks);
      still -= packs;
      return [{ key: newLineKey(), productId: product.productId, noteId: batch.finishedGoodsTransferNoteId, ...split(packs, product.packsPerShipper) }];
    });
  });
}

/** Product subtotal preview: per product its lines, shippers, loose and total packs, with the list's summary. */
export function subtotals(lines: readonly PackingLine[], products: readonly RequestProduct[]) {
  const rows = products.flatMap((product) => {
    const mine = lines.filter((line) => line.productId === product.productId);
    if (mine.length === 0) return [];
    const packs = mine.reduce((sum, line) => sum + linePacks(line, product.packsPerShipper), 0);
    return [{ productId: product.productId, product: product.productName ?? "Unnamed product", lines: mine.length, ...split(packs, product.packsPerShipper), packs, requested: product.requested }];
  });
  return { rows, summary: rows.reduce((sum, row) => ({ products: sum.products + 1, lines: sum.lines + row.lines, shippers: sum.shippers + row.shippers, loose: sum.loose + row.loose, packs: sum.packs + row.packs }),
    { products: 0, lines: 0, shippers: 0, loose: 0, packs: 0 }) };
}

/**
 * Why the lines cannot be saved: a line without a batch or packs, or more than a batch holds. The request is no limit: the
 * customer can agree to more packs than were ordered, and the lines show the difference.
 */
export function lineProblems(lines: readonly PackingLine[], products: readonly RequestProduct[]): string[] {
  const problems: string[] = [];
  if (lines.length === 0) problems.push("Add at least one batch.");
  for (const [index, line] of lines.entries()) {
    const product = products.find((item) => item.productId === line.productId);
    if (!product) { problems.push(`Batch ${index + 1}: choose a requested product.`); continue; }
    if (!line.noteId) problems.push(`Batch ${index + 1}: choose the batch number.`);
    if (!Number.isInteger(line.shippers) || !Number.isInteger(line.loose) || line.shippers < 0 || line.loose < 0 || linePacks(line, product.packsPerShipper) <= 0)
      problems.push(`Batch ${index + 1}: enter whole shippers and loose packs.`);
  }
  for (const product of products) {
    const mine = lines.filter((line) => line.productId === product.productId);
    for (const batch of product.batches) {
      const used = mine.filter((line) => line.noteId === batch.finishedGoodsTransferNoteId).reduce((sum, line) => sum + linePacks(line, product.packsPerShipper), 0);
      if (used > batch.availablePacks) problems.push(`Batch ${batch.batchNumber ?? ""}: ${used} packs is more than the ${batch.availablePacks} available.`);
    }
  }
  return problems;
}

/** How the packs on the list compare with what is still requested. */
export const againstRequest = (packs: number, requested: number) => packs > requested ? `${(packs - requested).toLocaleString()} more`
  : packs < requested ? `${(requested - packs).toLocaleString()} fewer` : "As requested";

/** Whether the chosen batches skip an earlier-expiring batch with packs left over: the server then needs a FEFO exception reason. */
export function skipsFefo(lines: readonly PackingLine[], products: readonly RequestProduct[]) {
  return products.some((product) => {
    const chosen = new Set(lines.filter((line) => line.productId === product.productId && line.noteId).map((line) => line.noteId));
    if (chosen.size === 0) return false;
    const latest = Math.max(...product.batches.filter((batch) => chosen.has(batch.finishedGoodsTransferNoteId)).map(expiry));
    return product.batches.some((batch) => !chosen.has(batch.finishedGoodsTransferNoteId) && batch.availablePacks > 0 && expiry(batch) < latest);
  });
}
