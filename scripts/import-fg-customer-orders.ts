import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Department production orders (2026-12-15). Imports only:
// - POST production-schedule/batch-plan with its three ScheduleBatchPlan schemas;
// - the department-production-orders paths (sources, preview, generate, list and detail) and their schemas.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

export const fgCustomerPaths = ["/api/v1/production-schedule/batch-plan", "/api/v1/department-production-orders/sources",
  "/api/v1/department-production-orders/preview", "/api/v1/department-production-orders", "/api/v1/department-production-orders/{id}"];
export const fgCustomerSchemas = [
  "DOMAIN.Entities.ProductionSchedules.ScheduleBatchPlanRequest", "DOMAIN.Entities.ProductionSchedules.ScheduleBatchPlanLineRequest",
  "DOMAIN.Entities.ProductionSchedules.ScheduleBatchPlanLineDto",
  ...["DepartmentOrderCustomerDto", "DepartmentOrderDemandDto", "DepartmentOrderLineDto", "DepartmentOrderNamedDto", "DepartmentOrderProductDto",
    "DepartmentOrderSourceDto", "DepartmentOrderSourceLineDto", "DepartmentProductionOrderDto", "DepartmentProductionOrderGenerationDto",
    "DepartmentProductionOrderListDto", "DepartmentProductionOrderSourcesDto", "GenerateDepartmentProductionOrdersRequest"].map((name) => `DOMAIN.Entities.ProductionOrders.${name}`),
];
// The paged list's wrapper is named after its item type.
const pagedList = Object.keys(sourceSchemas).find((name) => name.startsWith("APP.Utils.Paginateable`1") && name.includes("DepartmentProductionOrderListDto"));
if (!pagedList) throw new Error("Missing the paged department production order list schema");
fgCustomerSchemas.push(pagedList);

for (const name of fgCustomerPaths) {
  const path = sourcePaths[name];
  if (!path) throw new Error(`Missing ${name}`);
  paths[name] = path;
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const operation of Object.values(object(path))) {
    for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
}
for (const name of fgCustomerSchemas) {
  if (!sourceSchemas[name]) throw new Error(`Missing ${name}`);
  schemas[name] = sourceSchemas[name];
}
await writeFile(target, JSON.stringify(document, null, 2));
