import type { ReactNode } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useWatch } from "react-hook-form";
import { useAccess } from "@/shared/auth/use-access";
import { FormWizard } from "@/shared/forms/form-wizard";
import { useColleagues } from "../hooks/use-choices";
import { recordingFields } from "../lib/recording-fields";
import type { FormStep } from "../lib/recording-steps";
import { fileKeys, observation, type ReportKind } from "../lib/reports";
import type { RecordingValues } from "../schemas/recording-schema";
import type { EhsOptions, Report } from "../schemas/report-schema";

/** The fields of one step. All steps share one form, so nothing typed is lost between them. `hurt` is what somebody can do when an observation turns out to be an incident. */
export function RecordingForm({ kind, form, step, options, report, hurt }: { kind: ReportKind; form: UseFormReturn<RecordingValues>; step: FormStep; options: EhsOptions; report: Report | null; hurt: ReactNode }) {
  // Read here so the fields show their messages when validation fails.
  void form.formState.errors;
  const { has } = useAccess();
  const [somebodyHurt, forSomebodyElse, site] = useWatch({ control: form.control, name: ["somebodyHurt", "forSomebodyElse", "site"] });
  const colleagues = useColleagues(!forSomebodyElse);
  return <><FormWizard key={step} form={form} className="md:grid-cols-2" fields={recordingFields(step, { kind, options, colleagues, report, withFiles: has(fileKeys.add), values: { somebodyHurt, forSomebodyElse, site } })} />
    {kind === observation && step === "what" && somebodyHurt === "yes" ? <div role="status" className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm">{hurt}</div> : null}</>;
}
