import { z } from "zod";
import { formatDate } from "../format/dates";
import type { PrintSigner } from "../print/print-sheet";

/** What a person did on a document. The numbers are the server's. */
export const signerRole = { prepared: 0, checked: 1, approved: 2, received: 3, dispatched: 4, disposition: 5, closed: 6 } as const;
const optional = z.string().nullish().transform((value) => value ?? null);
export const documentSignersSchema = z.array(z.object({ role: z.number(), name: optional, signature: optional, signedAt: optional }));
/** The signers a document's read gives with it. */
export const signersField = documentSignersSchema.nullish().transform((value) => value ?? []);
export type DocumentSigner = z.infer<typeof documentSignersSchema>[number];

/** A signature line: its label, and the role that fills it. A line without a role is always signed by hand. */
export interface SignerLine { label: string; role?: number }

/** The lines of a document with the people who have signed so far. A line nobody has signed stays blank. */
export function signerLines(lines: readonly SignerLine[], signers: readonly DocumentSigner[]): PrintSigner[] {
  return lines.map(({ label, role }) => {
    const signer = role === undefined ? undefined : signers.find((item) => item.role === role);
    return signer ? { role: label, name: signer.name, signature: signer.signature, signedOn: formatDate(signer.signedAt) } : { role: label };
  });
}
