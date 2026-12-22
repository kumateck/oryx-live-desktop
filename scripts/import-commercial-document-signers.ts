import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// What the PFI, invoice and packing list print (2026-12-22). Imports response schemas only; no path changes:
// packs per shipper, terms of payment, the people who signed with their saved signatures, and the customer's email.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

const schemaNames = ["CommercialLineDto", "CommercialTransactionSummaryDto", "CommercialTransactionDetailDto", "CommercialTransactionPackingListDto"]
  .map((name) => `DOMAIN.Entities.CommercialTransactions.${name}`)
  .concat("DOMAIN.Entities.Reviews.DocumentSignerDto", "DOMAIN.Entities.Reviews.DocumentSignerRole", "DOMAIN.Entities.RndTrialBatches.RndSignatureDto");

for (const name of schemaNames) {
  if (!sourceSchemas[name]) throw new Error(`Missing ${name}`);
  schemas[name] = sourceSchemas[name];
}
await writeFile(target, JSON.stringify(document, null, 2));
