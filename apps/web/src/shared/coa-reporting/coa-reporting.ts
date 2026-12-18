import { z } from "zod";

/** View and override which tests of a specification's template print on the certificate, per specification kind. */
export const coaReportingKeys = {
  product: { view: "CanViewProductCoaReportedTests", edit: "CanEditProductCoaReportedTests" },
  raw: { view: "CanViewRawMaterialCoaReportedTests", edit: "CanEditRawMaterialCoaReportedTests" },
  packaging: { view: "CanViewPackagingMaterialCoaReportedTests", edit: "CanEditPackagingMaterialCoaReportedTests" },
} as const;
export type CoaReportingKeys = { readonly view: string; readonly edit: string };

/** AnalysisType on the backend: the specification's chemical or microbial template. */
export const AnalysisKind = { Chemical: 0, Microbial: 1 } as const;
export type AnalysisKind = (typeof AnalysisKind)[keyof typeof AnalysisKind];

const text = z.string().nullish().transform((value) => value?.trim() ? value.trim() : null);

/** How the compared output is converted to the specification's unit (CoaUnitConversion on the backend). */
export const CoaUnit = { AsRecorded: 0, GramsToMilligrams: 1, MilligramsToGrams: 2 } as const;
export type CoaUnit = (typeof CoaUnit)[keyof typeof CoaUnit];
export const coaUnitLabels: Record<CoaUnit, string> = {
  [CoaUnit.AsRecorded]: "As recorded",
  [CoaUnit.GramsToMilligrams]: "Recorded in g, report in mg",
  [CoaUnit.MilligramsToGrams]: "Recorded in mg, report in g",
};
const coaUnitSchema = z.union([z.literal(0), z.literal(1), z.literal(2)]);

/** A specification's choice for one formula test: the outputs that print (null for all) and the one compared with the specification. */
export const outputChoiceSchema = z.object({
  reportedOutputKeys: z.array(z.string()).nullish().transform((value) => value?.length ? value : null),
  comparedOutputKey: text,
  comparedUnit: coaUnitSchema.nullish().transform((value) => value ?? CoaUnit.AsRecorded),
});
export type OutputChoice = z.infer<typeof outputChoiceSchema>;
export const defaultOutputChoice: OutputChoice = { reportedOutputKeys: null, comparedOutputKey: null, comparedUnit: CoaUnit.AsRecorded };
const outputSchema = z.object({ key: z.string(), label: text, unit: text });
/** FormulaRevisionStatus on the backend: only a draft or a revision in review is reported as pending. */
export const PendingRevisionStatus = { Draft: 0, InReview: 1 } as const;
const pendingRevisionSchema = z.object({ revision: z.number().int(), status: z.union([z.literal(0), z.literal(1)]) });

/** Why a test's outputs may be out of date: a newer formula revision that is not approved yet. */
export function pendingRevisionMessage(field: CoaReportingField): string | null {
  const pending = field.pendingRevision;
  if (!pending) return null;
  const state = pending.status === PendingRevisionStatus.InReview ? "is in review" : "is a draft";
  const listed = field.outputsRevision ? `revision ${String(field.outputsRevision)}` : "the approved formula";
  return `Formula revision ${String(pending.revision)} ${state} and not approved yet. The outputs listed are from ${listed}; the new revision's outputs appear here once it is approved.`;
}
export const coaReportingSchema = z.object({
  formId: z.string().nullish().transform((value) => value ?? null),
  fields: z.array(z.object({
    formFieldId: z.string(), formSectionId: z.string(), sectionName: text, questionLabel: text,
    templateReportOnCoa: z.boolean(), override: z.boolean().nullish().transform((value) => value ?? null), reportOnCoa: z.boolean(),
    outputs: z.array(outputSchema).nullish().transform((value) => value ?? []), outputsError: text,
    outputChoice: outputChoiceSchema.nullish().transform((value) => value ?? null),
    outputsRevision: z.number().int().nullish().transform((value) => value ?? null),
    pendingRevision: pendingRevisionSchema.nullish().transform((value) => value ?? null),
  })).nullish().transform((value) => value ?? []),
  reason: text, savedAt: text,
});
export type CoaReporting = z.infer<typeof coaReportingSchema>;
export type CoaReportingField = CoaReporting["fields"][number];

/** Template fields grouped by their section, in template order. */
export function sectionsOf(fields: readonly CoaReportingField[]): { id: string; name: string; fields: CoaReportingField[] }[] {
  const sections: { id: string; name: string; fields: CoaReportingField[] }[] = [];
  for (const field of fields) {
    const section = sections.find((item) => item.id === field.formSectionId);
    if (section) section.fields.push(field);
    else sections.push({ id: field.formSectionId, name: field.sectionName ?? "Test", fields: [field] });
  }
  return sections;
}

/** Only the choices that differ from the template are overrides; a field matching the template follows it. */
export function overridesFor(fields: readonly CoaReportingField[], choices: Readonly<Record<string, boolean>>) {
  return fields.flatMap((field) => {
    const chosen = choices[field.formFieldId] ?? field.reportOnCoa;
    return chosen === field.templateReportOnCoa ? [] : [{ formFieldId: field.formFieldId, reportOnCoa: chosen }];
  });
}

/** The outputs a choice prints, in formula order. */
export function printedOutputs(field: CoaReportingField, choice: OutputChoice): string[] {
  const keys = field.outputs.map((output) => output.key);
  return choice.reportedOutputKeys ? keys.filter((key) => choice.reportedOutputKeys?.includes(key)) : keys;
}

/** Every formula test's choice as the server stores it: a test printing every output with the usual comparison is left out. */
export function outputsFor(fields: readonly CoaReportingField[], edits: Readonly<Record<string, OutputChoice>>) {
  return fields.flatMap((field) => {
    const choice = edits[field.formFieldId] ?? field.outputChoice;
    if (!choice || field.outputs.length === 0) return [];
    const printed = printedOutputs(field, choice);
    const every = printed.length === field.outputs.length;
    if (every && !choice.comparedOutputKey) return [];
    return [{ formFieldId: field.formFieldId, reportedOutputKeys: every ? null : printed,
      comparedOutputKey: choice.comparedOutputKey, comparedUnit: choice.comparedOutputKey ? choice.comparedUnit : CoaUnit.AsRecorded }];
  });
}

/** Why a choice cannot be saved, or null. */
export function outputChoiceProblem(field: CoaReportingField, choice: OutputChoice): string | null {
  const printed = printedOutputs(field, choice);
  const name = field.questionLabel ?? "a formula test";
  if (printed.length === 0) return `Choose at least one output of ${name} to print.`;
  if (choice.comparedOutputKey && !printed.includes(choice.comparedOutputKey)) return `The output of ${name} compared with the specification must print on the COA.`;
  return null;
}
