import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// CRM quotations and production orders (2026-12-20). Imports only the /api/v1/crm operations and the schemas they use.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const added = ["/quotations", "/quotations/{id}", "/quotations/{id}/copy", "/quotations/{id}/hold", "/quotations/{id}/release",
  "/production-orders", "/production-orders/my-department"].map((path) => "/api/v1/crm" + path);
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
const prefix = "DOMAIN.Entities.Customers.";
const names = ["CrmQuotationStatus", "CrmQuotationRowDto", "CrmQuotationDto", "CrmQuotationLineDto", "CrmQuotationHoldDto", "CrmProductionOrderRefDto",
  "SaveCrmQuotationRequest", "SaveCrmQuotationLineRequest", "CrmQuotationNoteRequest", "CrmProductionProductDto", "CrmProductionRequestDto"].map((name) => prefix + name);
const page = Object.keys(sourceSchemas).find((name) => name.startsWith("APP.Utils.Paginateable`1") && name.includes(`${prefix}CrmQuotationRowDto,`));
if (!page) throw new Error("Missing the page of CrmQuotationRowDto");
for (const name of [...names, page]) {
  const schema = sourceSchemas[name];
  if (!schema) throw new Error(`Missing ${name}`);
  schemas[name] = schema;
}
await writeFile(target, JSON.stringify(document, null, 2));
console.log(`Imported ${added.length} paths`);
