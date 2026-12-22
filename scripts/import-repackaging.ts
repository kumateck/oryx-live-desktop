import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Repackaging, returns, loading damage, document approval and recost (2026-12-21): the operations and schemas they changed or added.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const added = ["/api/v1/finished-goods-repackaging", "/api/v1/finished-goods-repackaging/{id}",
  "/api/v1/production-schedule/finished-goods-transfer-note/{id}/return", "/api/v1/commercial-transactions/{id}/recost",
  "/api/v1/commercial-transactions/{id}/send-pfi", "/api/v1/shipping/loading-records/{id}/unload"];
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
// Loading is no longer only for approved transactions.
const readyPath = "/api/v1/shipping/ready-for-loading";
object(object(paths[readyPath] ?? null).get ?? null).summary = object(object(object(source.paths ?? null)[readyPath] ?? null).get ?? null).summary ?? "";
const list = "/api/v1/production-schedule/finished-goods-transfer-note";
const get = (from: Json) => object(object(object(from)[list] ?? null).get ?? null);
const parameters = get(paths).parameters as Json[];
for (const name of ["productDepartmentId", "returned"]) {
  const parameter = ((get(source.paths ?? null).parameters as Json[] | undefined) ?? []).find((item) => object(item).name === name);
  if (!parameter) throw new Error(`Missing ${name}`);
  if (!parameters.some((item) => object(item).name === name)) parameters.push(parameter);
}
// Recalls filter by department, as every other non-beta list does.
const recalls = (from: Json) => object(object(object(from)["/api/v1/finished-goods/recalls"] ?? null).get ?? null).parameters as Json[];
const department = recalls(source.paths ?? null).find((item) => object(item).name === "departmentId");
if (!department) throw new Error("Missing the recall department filter");
if (!recalls(paths).some((item) => object(item).name === "departmentId")) recalls(paths).push(department);
const page = Object.keys(sourceSchemas).find((name) => name.startsWith("APP.Utils.Paginateable`1[[") && name.includes("FinishedGoods.FinishedGoodsRepackagingDto,"));
if (!page) throw new Error("Missing the repackaging page schema");
const names = [page, "DOMAIN.Entities.CommercialTransactions.CommercialTransactionDetailDto", "DOMAIN.Entities.CommercialTransactions.CommercialTransactionPackingListDto",
  "DOMAIN.Entities.CommercialTransactions.CommercialTransactionRevisionDto", "DOMAIN.Entities.CommercialTransactions.CommercialTransactionStatus",
  "DOMAIN.Entities.CommercialTransactions.CommercialTransactionSummaryDto", "DOMAIN.Entities.CommercialTransactions.SendCommercialTransactionPfiRequest",
  "DOMAIN.Entities.FinishedGoods.FinishedGoodsReceiptAdjustmentDto", "DOMAIN.Entities.FinishedGoods.FinishedGoodsRepackagingDto",
  "DOMAIN.Entities.FinishedGoods.FinishedGoodsRepackagingMaterialDto", "DOMAIN.Entities.FinishedGoods.FinishedGoodsRepackagingNoteDto",
  "DOMAIN.Entities.FinishedGoods.FinishedGoodsRepackagingSource", "DOMAIN.Entities.FinishedGoods.ReturnTransferNoteRequest",
  "DOMAIN.Entities.Materials.Batch.FinishedGoodsTransferNoteDto", "DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto",
  "DOMAIN.Entities.ProductionSchedules.AdjustTransferNoteReceiptRequest", "DOMAIN.Entities.ProductionSchedules.ApproveTransferNoteRequest",
  "DOMAIN.Entities.ProductionSchedules.CreateProductionExtraPacking", "DOMAIN.Entities.Shipping.CreateLoadingRecordLine",
  "DOMAIN.Entities.Shipping.CreateLoadingRecordRequest", "DOMAIN.Entities.Shipping.LoadingRecordDto", "DOMAIN.Entities.Shipping.LoadingRecordLineDto", "DOMAIN.Entities.Shipping.UnloadRequest", "DOMAIN.Entities.Shipping.LoadingReplacementRequest",
  "DOMAIN.Entities.Shipping.OwedPacksDto", "DOMAIN.Entities.Shipping.ReadyForLoadingDto", "DOMAIN.Entities.Shipping.ReplacementStockDto"];
for (const name of names) {
  const schema = sourceSchemas[name];
  if (!schema) throw new Error(`Missing ${name}`);
  schemas[name] = schema;
}
// Only the link to the returned shippers: the transfer request has other fields the contract deliberately leaves out.
const transfer = "DOMAIN.Entities.Materials.Batch.CreateFinishedGoodsTransferNoteRequest";
const property = object(object(sourceSchemas[transfer] ?? null).properties ?? null).repackagingId;
if (!property) throw new Error("Missing repackagingId");
object(object(schemas[transfer] ?? null).properties ?? null).repackagingId = property;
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
