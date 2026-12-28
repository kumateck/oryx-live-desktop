import { z } from "zod";
import { recordFile } from "@/shared/training/training-api";
import { choice, longText, option, text } from "./report-schema";

const own = {
  id: z.string(), skillId: z.string(), certificate: z.string().nullish().transform((value) => value?.trim() || "Unnamed certificate"), completedOn: z.string(), expiresOn: text, documentNumber: text, issuedBy: text,
  state: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]), files: z.array(recordFile).nullish().transform((value) => value ?? []),
};
export const ownCertificatesSchema = z.array(z.object(own));
export type OwnCertificate = z.output<typeof ownCertificatesSchema>[number];
export const certificatesSchema = z.array(z.object({
  ...own, employeeId: z.string(), name: z.string().nullish().transform((value) => value?.trim() || "Unnamed"), department: text, left: z.boolean(), trainer: text, note: text, recordedBy: text, withdrawnReason: text,
}));
export type Certificate = z.output<typeof certificatesSchema>[number];
export const certificateOptionsSchema = z.object({
  certificates: z.array(choice.extend({ validMonths: z.number().int().nullish().transform((value) => value ?? null), usuallyIssuedBy: text })), departments: z.array(choice),
});

// What people fill in. The server checks the same, and is the one that counts.
export const certificateFormSchema = z.object({
  certificate: option.nullable().refine((value): boolean => value !== null, "Choose the certificate"), people: z.array(option).min(1, "Choose who has it").max(200, "Choose at most 200 people"),
  completedOn: z.date({ error: "Choose the day it was given" }).nullable().refine((value): boolean => value !== null, "Choose the day it was given"), expiresOn: z.date().nullable(),
  documentNumber: longText(100), issuedBy: longText(200), trainer: longText(200), note: longText(1000), files: z.array(z.instanceof(File)),
}).refine((values) => !values.completedOn || !values.expiresOn || values.expiresOn >= values.completedOn, { path: ["expiresOn"], message: "The last day cannot be before the day it was given" });
export type CertificateValues = z.infer<typeof certificateFormSchema>;
