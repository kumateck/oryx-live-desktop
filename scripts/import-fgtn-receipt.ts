import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// FGTN receipt dispositions and adjustment (2026-12-20): the receipt and adjust operations, and the schemas they changed or added.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const base = "/api/v1/production-schedule/finished-goods-transfer-note/{id}";
const added = [`${base}/receipt`];
for (const name of added) {
  const path = object(object(source.paths ?? null)[name] ?? null);
  if (Object.keys(path).length === 0) throw new Error(`Missing ${name}`);
  for (const operation of Object.values(path)) {
    for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
  paths[name] = path;
}
const names = ["DOMAIN.Entities.FinishedGoods.FinishedGoodsReceiptAdjustmentDto", "DOMAIN.Entities.Materials.Batch.ApprovedProductStockDto",
  "DOMAIN.Entities.Materials.Batch.FinishedGoodsTransferNoteDto", "DOMAIN.Entities.ProductionSchedules.AdjustTransferNoteReceiptRequest",
  "DOMAIN.Entities.ProductionSchedules.ApproveTransferNoteRequest"];
for (const name of names) {
  const schema = sourceSchemas[name];
  if (!schema) throw new Error(`Missing ${name}`);
  schemas[name] = schema;
}
// Every schema the imported ones refer to must already be in the contract.
const missing = new Set<string>();
const visit = (value: Json) => {
  if (Array.isArray(value)) { value.forEach(visit); return; }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (key === "$ref" && typeof item === "string") { const name = item.replace("#/components/schemas/", ""); if (!schemas[name]) missing.add(name); }
      else visit(item);
    }
  }
};
names.forEach((name) => visit(schemas[name] ?? null)); added.forEach((name) => visit(paths[name] ?? null));
if (missing.size > 0) throw new Error(`Missing referenced schemas: ${[...missing].join(", ")}`);
await writeFile(target, JSON.stringify(document, null, 2));
console.log(`Imported ${added.length} paths`);
