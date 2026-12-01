import { readFile, writeFile } from "node:fs/promises";
import { object, parse } from "../deploy/customer-server/data.ts";

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");

const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const source = object(parse(await readFile(sourcePath, "utf8")));
const contract = object(parse(await readFile(target, "utf8")));
const schemas = (document: ReturnType<typeof object>) =>
  object(object(document.components ?? null).schemas ?? null);
const incoming = schemas(source);
const current = schemas(contract);
const fieldsBySchema = {
  "DOMAIN.Entities.Materials.MaterialPipelineStockDto": ["lots"],
  "DOMAIN.Entities.ProductionSchedules.ProductionScheduleProcurementDto": ["freeLots", "reservedLots"],
  "DOMAIN.Entities.ProductionSchedules.ProductionScheduleProcurementPackageDto": ["freeLots", "reservedLots"],
  "DOMAIN.Entities.Products.Production.UpcomingBatchMaterial": ["arNumber"],
  "DOMAIN.Entities.Requisitions.StockRequisitionMaterialOptionBatchDto": ["arNumber"],
  "DOMAIN.Entities.StockAdjustments.StockAdjustmentLineDetailDto": ["arNumber"],
  "DOMAIN.Entities.StockAdjustments.StockDiscrepancyDto": ["arNumber"],
};
for (const [schema, fields] of Object.entries(fieldsBySchema)) {
  const fieldsOf = (all: ReturnType<typeof object>) => object(object(all[schema] ?? null).properties ?? null);
  for (const field of fields) {
    const property = fieldsOf(incoming)[field];
    if (!property) throw new Error(`Missing ${schema}.${field}`);
    fieldsOf(current)[field] = property;
  }
}
const lot = "DOMAIN.Entities.Materials.MaterialStockLotDto";
if (!incoming[lot]) throw new Error(`Missing ${lot}`);
current[lot] = incoming[lot];
await writeFile(target, JSON.stringify(contract, null, 2));
