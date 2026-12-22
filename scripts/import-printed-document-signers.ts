import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Who signed each printed document, and the customer invoice report (2026-12-22). Imports only:
// - the optional `signers` list on the reads behind the printed documents;
// - GET report/customer-invoices (CanViewCustomerInvoicesReport) and its two response schemas.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

const signed = Object.entries(sourceSchemas).filter(([name, schema]) => schemas[name] && object(object(schema ?? null).properties ?? {}).signers && !object(object(schemas[name] ?? null).properties ?? {}).signers);
for (const [name, schema] of signed) object(object(schemas[name] ?? null).properties ?? null).signers = object(object(schema ?? null).properties ?? null).signers ?? null;
console.log(`Signers added to:\n${signed.map(([name]) => name).join("\n")}`);

const report = "/api/v1/report/customer-invoices";
const path = object(object(source.paths ?? null)[report] ?? null);
paths[report] = path;
// The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
for (const operation of Object.values(path)) {
  for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
    const header = object(parameter);
    if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
  }
}
for (const name of ["CustomerInvoicesReportDto", "CustomerInvoiceRowDto"].map((name) => `DOMAIN.Entities.Reports.${name}`)) {
  if (!sourceSchemas[name]) throw new Error(`Missing ${name}`);
  schemas[name] = sourceSchemas[name];
}
await writeFile(target, JSON.stringify(document, null, 2));
