import { readFile, writeFile } from "node:fs/promises";
import { object, parse } from "../deploy/customer-server/data.ts";

// COA output choices (2026-12-17). Imports the specification's choice of which formula outputs print on the certificate
// and which is compared with the specification: three owned DOMAIN.Entities.Forms schemas, the enum, the new fields on the
// reported-tests field DTO and save request, and `coaOutputChoice` on each worksheet answer. No path changes.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
export const coaOutputSchemas = ["CoaOutputChoiceDto", "CoaOutputChoiceRequest", "CoaOutputOptionDto", "CoaUnitConversion"]
  .map((name) => `DOMAIN.Entities.Forms.${name}`);
for (const name of coaOutputSchemas) {
  if (!sourceSchemas[name]) throw new Error(`Missing ${name}`);
  schemas[name] = sourceSchemas[name];
}
const fields: [string, string][] = [
  ["DOMAIN.Entities.Forms.CoaReportingFieldDto", "outputs"],
  ["DOMAIN.Entities.Forms.CoaReportingFieldDto", "outputsError"],
  ["DOMAIN.Entities.Forms.CoaReportingFieldDto", "outputChoice"],
  ["DOMAIN.Entities.Forms.SaveCoaReportingRequest", "outputs"],
  ["DOMAIN.Entities.Forms.FormResponseDto", "coaOutputChoice"],
];
for (const [schema, field] of fields) {
  const incoming = object(object(sourceSchemas[schema] ?? null).properties ?? null)[field];
  if (!incoming) throw new Error(`Missing ${schema}.${field}`);
  object(object(schemas[schema] ?? null).properties ?? null)[field] = incoming;
}
await writeFile(target, JSON.stringify(document, null, 2));
