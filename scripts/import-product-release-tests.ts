import { readFile, writeFile } from "node:fs/promises";
import { contractDigest, object, parse } from "../deploy/customer-server/data.ts";

const exportPath = process.argv[2];
if (!exportPath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const source = object(parse(await readFile(exportPath, "utf8")));
const original = await readFile(target, "utf8");
const contract = object(parse(original));
const paths = object(contract.paths ?? null);
const sourcePaths = object(source.paths ?? null);

const path = "/api/v1/product/{productId}/release-tests";
const item = object(sourcePaths[path] ?? null);
for (const method of ["get", "put"]) {
  const operation = object(item[method] ?? null);
  if (!Array.isArray(operation.parameters)) throw new Error("Missing parameters for " + path);
  for (const value of operation.parameters) {
    const parameter = object(value);
    if (parameter.in === "header" && !parameter.schema) parameter.schema = { type: "string" };
  }
}
paths[path] = item;

const schemas = object(object(contract.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
for (const key of ["ProductReleaseTestsDto", "ProductReleaseTestRevisionDto", "ReleaseTestGapDto", "ReleaseTestGapKind", "UpdateProductReleaseTestsRequest"]
  .map((name) => "DOMAIN.Entities.Products." + name)) schemas[key] = object(sourceSchemas[key] ?? null);
// Only the two people are taken from the step's records; its other fields belong to other imports.
const records = "DOMAIN.Entities.Products.Production.ProductionStepRecordsDto";
const fields = object(object(schemas[records] ?? null).properties ?? null), sourceFields = object(object(sourceSchemas[records] ?? null).properties ?? null);
for (const field of ["startedBy", "completedBy"]) fields[field] = object(sourceFields[field] ?? null);

const ascii = (text: string) => text.replace(/[^\x00-\x7f]/g, character =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
const originalLines = new Map(original.split("\n").map(line => [ascii(line), line]));
const json = JSON.stringify(contract, null, 2).split("\n").map(line => originalLines.get(ascii(line)) ?? line).join("\n");
await writeFile(target, json);
console.log(contractDigest(contract));
