import { readFile, writeFile } from "node:fs/promises";
import { object, parse } from "../deploy/customer-server/data.ts";

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");

const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const source = object(parse(await readFile(sourcePath, "utf8")));
const contract = object(parse(await readFile(target, "utf8")));
const schema = "DOMAIN.Entities.AnalyticalTestRequests.AnalyticalTestRequestDto";
const properties = (document: ReturnType<typeof object>) =>
  object(object(object(object(document.components ?? null).schemas ?? null)[schema] ?? null).properties ?? null);

const incoming = properties(source);
const current = properties(contract);
for (const field of ["chemicalArdId", "worksheetFormulaDefinitions"]) {
  if (!incoming[field]) throw new Error(`Missing ${schema}.${field}`);
  current[field] = incoming[field];
}
await writeFile(target, JSON.stringify(contract, null, 2));
