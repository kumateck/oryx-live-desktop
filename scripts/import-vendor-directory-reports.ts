import { readFile, writeFile } from "node:fs/promises";
import { object, parse } from "../deploy/customer-server/data.ts";

const sourceFile = process.argv[2];
if (!sourceFile) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourceFile, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const sourcePaths = object(source.paths ?? null);
const paths = object(document.paths ?? null);

for (const path of ["/api/v1/report/supplier-directory", "/api/v1/report/manufacturer-directory", "/api/v1/approved-vendor-list/current/print"]) {
  const item = object(sourcePaths[path] ?? null);
  const get = object(item.get ?? null);
  if (Array.isArray(get.parameters)) {
    for (const parameter of get.parameters) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
  paths[path] = item;
}

const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
for (const name of ["SupplierDirectoryRow", "ManufacturerDirectoryRow"]) {
  const key = `DOMAIN.Entities.Reports.Procurement.${name}`;
  schemas[key] = object(sourceSchemas[key] ?? null);
}

await writeFile(target, JSON.stringify(document, null, 2));
