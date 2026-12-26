import { z } from "zod";

const stages = { intermediate: z.boolean(), bulk: z.boolean(), finished: z.boolean() };
const revision = z.object({ number: z.number().int(), ...stages, reason: z.string().nullish(), changedAt: z.string(),
  changedBy: z.object({ name: z.string().nullish() }).nullish() });

export const releaseTestsSchema = z.object({
  /** 0 while the product uses the standard list. */
  number: z.number().int(), ...stages, finishedMicrobialRequired: z.boolean(),
  gaps: z.array(z.object({ stage: z.number().int(), kind: z.number().int(), analysisType: z.number().int().nullish() })),
  history: z.array(revision),
});
export type ReleaseTests = z.infer<typeof releaseTestsSchema>;

export const releaseTestsFormSchema = z.object({
  ...stages,
  reason: z.string().trim().min(3, "Give the reason for this change").max(500, "Keep the reason within 500 characters"),
}).refine((values) => values.intermediate || values.bulk || values.finished, { path: ["finished"], message: "At least one stage must be tested before a batch can be released" });
export type ReleaseTestsForm = z.infer<typeof releaseTestsFormSchema>;
