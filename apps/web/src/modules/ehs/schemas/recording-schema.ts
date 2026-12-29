import { z } from "zod";
import { incident, type ReportKind } from "../lib/reports";
import { basics, longText, option, together } from "./report-schema";

/** What, when, where and why of an incident or observation. A new one is recorded with the first three; the last can wait. The server checks the same, and is the one that counts. */
export const recordingSchema = (reportKind: ReportKind) => z.object({
  ...basics, types: z.array(option).min(1, "Choose at least one type"), severity: option.nullable(), workRelated: z.string(), otherSites: z.array(option), department: option.nullable(), rootCause: longText(4000), notes: longText(4000),
  forSomebodyElse: z.boolean(), reportedFor: option.nullable(), reportedForName: longText(200), files: z.array(z.instanceof(File)), filesShowInjury: z.boolean(),
}).superRefine((values, context) => {
  together(reportKind)(values, context);
  if (reportKind === incident && !values.severity) context.addIssue({ code: "custom", path: ["severity"], message: "Choose the severity" });
  if (reportKind === incident && !values.workRelated) context.addIssue({ code: "custom", path: ["workRelated"], message: "Say whether it is work related, or that it is not yet known" });
  if (values.forSomebodyElse && !values.reportedFor && !values.reportedForName) context.addIssue({ code: "custom", path: ["reportedFor"], message: "Choose your colleague, or type the name below" });
});
export type RecordingValues = z.input<ReturnType<typeof recordingSchema>>;
