import { readFile, writeFile } from "node:fs/promises";
import { object, parse } from "../deploy/customer-server/data.ts";

// COA formula revisions (2026-12-18). Imports which approved formula revision a reported test's outputs come from and a
// newer revision awaiting approval: one owned DOMAIN.Entities.Forms schema and two optional fields on the reported-tests
// field DTO. FormulaRevisionStatus is already in the contract. No path changes.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const pending = "DOMAIN.Entities.Forms.CoaPendingFormulaRevisionDto";
if (!sourceSchemas[pending]) throw new Error(`Missing ${pending}`);
schemas[pending] = sourceSchemas[pending];
for (const field of ["outputsRevision", "pendingRevision"]) {
  const schema = "DOMAIN.Entities.Forms.CoaReportingFieldDto";
  const incoming = object(object(sourceSchemas[schema] ?? null).properties ?? null)[field];
  if (!incoming) throw new Error(`Missing ${schema}.${field}`);
  object(object(schemas[schema] ?? null).properties ?? null)[field] = incoming;
}
await writeFile(target, JSON.stringify(document, null, 2));
