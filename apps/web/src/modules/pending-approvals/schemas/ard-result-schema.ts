import { reportedResultSchema } from "@/shared/ard-view/raw-data/coa-reporting";
import { z } from "zod";

const coaOutputChoiceSchema = z.object({ reportedOutputKeys: z.array(z.string()).nullish(), comparedOutputKey: z.string().nullish(),
  comparedUnit: z.union([z.literal(0), z.literal(1), z.literal(2)]).nullish() })
  .transform(({ reportedOutputKeys, comparedOutputKey, comparedUnit }) => ({ reportedOutputKeys: reportedOutputKeys ?? null,
    comparedOutputKey: comparedOutputKey ?? null, comparedUnit: comparedUnit ?? 0 }));

const text = z.string().nullish().transform((value) => value?.trim() || null);
export const ardPersonSchema = z.object({ id: z.string().nullish(), firstName: text, lastName: text }).nullish();
// `reference` is where the test's specification comes from (for example BP 2024 or In-house), printed on the COA.
const question = z.object({ label: text, type: z.number().nullish(), reference: text, options: z.array(z.object({ name: text })).nullish() });
export const ardFieldSchema = z.object({ id: z.string().nullish(), rank: z.number().nullish(), description: z.string().nullish(), question: question.nullish() });
export const ardFormSchema = z.object({ sections: z.array(z.object({ id: z.string().nullish(), name: text, description: text, value: text, groupName: text, order: z.number().nullish(),
  fields: z.array(ardFieldSchema).nullish() })).nullish() });
export const ardAnswerSchema = z.object({ coaReportedResults: z.array(reportedResultSchema).nullish(), coaReportingError: z.string().nullish(), responseId: z.string().nullish(), value: text, complies: z.boolean().nullish(), formField: ardFieldSchema.nullish(),
  createdBy: ardPersonSchema,
  attachments: z.array(z.object({ name: text, link: text })).nullish(),
  formulaGoverned: z.boolean().nullish(), formulaResultFinalized: z.boolean().nullish(), formulaExecutionId: z.string().nullish(), formulaDisplayResultsJson: z.string().nullish(),
  // The specification's choice of printed and compared formula outputs; kept so the approval COA shows what the certificate shows.
  coaOutputChoice: coaOutputChoiceSchema.nullish() });
export const ardAnswersSchema = z.array(ardAnswerSchema).nullish().transform((value) => value ?? []);
export type ArdResultField = z.infer<typeof ardFieldSchema>;
export type ArdAnswer = z.infer<typeof ardAnswerSchema>;
export type ArdPerson = z.infer<typeof ardPersonSchema>;
export interface ArdResultSection { id?: string | null | undefined; name: string | null; description: string | null; value?: string | null | undefined; groupName?: string | null | undefined; fields: readonly ArdResultField[] }
