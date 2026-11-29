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

for (const variant of ["production", "qa"]) {
  const path = `/api/v1/product/{productId}/packing/history/${variant}`;
  const get = object(object(sourcePaths[path] ?? null).get ?? null);
  if (!Array.isArray(get.parameters)) throw new Error(`Missing audit parameters for ${path}`);
  for (const value of get.parameters) {
    const parameter = object(value);
    if (parameter.in === "header" && !parameter.schema) parameter.schema = { type: "string" };
  }
  paths[path] = { get };
}

const schemas = object(object(contract.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const prefix = "DOMAIN.Entities.Products.";
for (const name of ["ProductPackingRevisionDto", "ProductPackingRevisionUnit"]) {
  schemas[prefix + name] = object(sourceSchemas[prefix + name] ?? null);
}
for (const [name, fields] of [
  ["CreateProductPacking", ["changeReason", "expectedRevisionNumber"]],
  ["ProductPackingDto", ["currentRevisionNumber"]],
] as const) {
  const properties = object(object(schemas[prefix + name] ?? null).properties ?? null);
  const sourceProperties = object(object(sourceSchemas[prefix + name] ?? null).properties ?? null);
  for (const field of fields) properties[field] = object(sourceProperties[field] ?? null);
}

const ascii = (text: string) => text.replace(/[^\x00-\x7f]/g, character =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
const originalLines = new Map(original.split("\n").map(line => [ascii(line), line]));
const json = JSON.stringify(contract, null, 2).split("\n").map(line => originalLines.get(ascii(line)) ?? line).join("\n");
await writeFile(target, json);
console.log(contractDigest(contract));
