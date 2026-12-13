import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { rndApi, type DomainEntitiesRndDocumentsRndDevelopmentReportContent as Development, type DomainEntitiesRndDocumentsRndTransferCriterion as Criterion, type DomainEntitiesRndDocumentsRndTransferCriterionResult as Result, type DomainEntitiesRndDocumentsRndTransferReportContent as Report } from "@/shared/api/generated/rnd";
import { useAccess } from "@/shared/auth/use-access";
import { InputTypes } from "@/shared/forms/input-types";
import { Details } from "../components/details";
import { Rows, type RowKind } from "../components/rows";
import { DocumentKind, documentKeys } from "../lib/access";
import { audit } from "../lib/api";
import { DocumentStatus } from "../lib/labels";
import { needed, optional, textOrNull } from "../lib/values";
import type { EditorProps } from "./editor-types";

interface ResultContext { criteria: readonly Criterion[] }
const resultSchema = z.object({ result: needed("Write the result"), met: z.boolean(), evidence: needed("Say where the evidence is") });
const resultKind: RowKind<Result, z.infer<typeof resultSchema>, ResultContext> = {
  title: "Acceptance criteria", one: "result", empty: "The criteria come from the approved protocol. There are none to answer yet.",
  columns: ({ criteria }) => [{ id: "name", header: "Criterion", text: (row) => criteria.find((item) => item.key === row.key)?.name ?? row.key }, { id: "requirement", header: "Requirement", text: (row) => criteria.find((item) => item.key === row.key)?.requirement }, { id: "result", header: "Result", text: (row) => row.result ?? "Not answered" },
    { id: "met", header: "Met", size: 100, text: (row) => row.met ? "Met" : "Not met", cell: (row) => <Badge variant={row.met ? "outline" : "destructive"}>{row.met ? "Met" : "Not met"}</Badge> }, { id: "evidence", header: "Evidence", text: (row) => row.evidence }],
  schema: () => resultSchema, values: (row) => ({ result: row?.result ?? "", met: row?.met ?? false, evidence: row?.evidence ?? "" }),
  fields: () => [{ type: InputTypes.TEXTAREA, name: "result", label: "Result", required: true, rows: 3, className: "md:col-span-2" }, { type: InputTypes.CHECKBOX, name: "met", label: "The criterion is met", className: "md:col-span-2" }, { type: InputTypes.TEXT, name: "evidence", label: "Evidence", required: true, placeholder: "Batch records and test requests", className: "md:col-span-2" }],
  row: (values, before) => ({ key: before?.key ?? null, ...values }),
};

/** The criteria agreed in the transfer's approved protocol. */
function useCriteria(projectId: string, transferId: string | null | undefined): readonly Criterion[] {
  const allowed = useAccess().allows(documentKeys(DocumentKind.transferProtocol).view);
  const list = rndApi.useGetApiV1RndDocumentsQuery({ ...audit, kind: DocumentKind.transferProtocol, projectId, status: DocumentStatus.approved, page: 1, pageSize: 100 }, { skip: !allowed });
  const id = list.data?.data?.find((item) => item.rndTechnologyTransferId === transferId)?.id;
  const protocol = rndApi.useGetApiV1RndDocumentsByIdQuery({ ...audit, id: id ?? "" }, { skip: !id });
  return protocol.data?.content?.transferProtocol?.criteria ?? [];
}

const reportSchema = z.object({ summary: optional(8000), deviationSummary: optional(8000), isComplete: z.boolean(), conclusion: optional(8000) });
export function TransferReportEditor({ content, projectId, transferId, onChange }: EditorProps) {
  const report: Report = content.transferReport ?? {};
  const criteria = useCriteria(projectId, transferId);
  const change = onChange ? (part: Partial<Report>) => onChange({ ...content, transferReport: { ...report, ...part } }) : null;
  const answered = report.results ?? [];
  // Every agreed criterion is listed, answered or not, so none can be forgotten.
  const rows: Result[] = change ? [...answered, ...criteria.filter((item) => !answered.some((row) => row.key === item.key)).map((item) => ({ key: item.key ?? null, met: false }))] : answered;
  return <div className="min-w-0 space-y-6">
    <Details title="Outcome of the transfer" schema={reportSchema} onSave={change ? (values) => change({ summary: textOrNull(values.summary), deviationSummary: textOrNull(values.deviationSummary), isComplete: values.isComplete, conclusion: textOrNull(values.conclusion) }) : undefined}
      values={{ summary: report.summary ?? "", deviationSummary: report.deviationSummary ?? "", isComplete: report.isComplete ?? false, conclusion: report.conclusion ?? "" }}
      facts={[["Summary", report.summary], ["Deviations", report.deviationSummary], ["Transfer is complete", report.isComplete ? "Yes" : "No"], ["Conclusion", report.conclusion]]}
      fields={[{ type: InputTypes.TEXTAREA, name: "summary", label: "Summary", rows: 5, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "deviationSummary", label: "Deviations", rows: 3, className: "md:col-span-2", description: "Say there were none when that is so." },
        { type: InputTypes.CHECKBOX, name: "isComplete", label: "The transfer is complete: every criterion is met", className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "conclusion", label: "Conclusion", rows: 4, className: "md:col-span-2" }]} />
    <Rows kind={resultKind} context={{ criteria }} rows={rows} fixed onChange={change ? (results) => change({ results }) : undefined} />
  </div>;
}

const sections = [["activeIngredient", "Active ingredient"], ["excipients", "Excipients"], ["formulationDevelopment", "Formulation development"], ["overages", "Overages"], ["physicochemicalAndBiological", "Physicochemical and biological properties"],
  ["processDevelopment", "Manufacturing process development"], ["containerClosure", "Container closure system"], ["microbiological", "Microbiological attributes"], ["compatibility", "Compatibility"]] as const;
const sectionSchema = z.object({ text: optional(20000) });
/** The pharmaceutical development report, in the order of CTD section 3.2.P.2. The facts of the project are attached by the server when it is sent for review. */
export function DevelopmentReportEditor({ content, onChange }: EditorProps) {
  const report: Development = content.developmentReport ?? {};
  return <div className="min-w-0 space-y-6"><p className="text-sm text-muted-foreground">When this report is sent for review, the server attaches the project's formulas, trials, results, stability and deviations as they stand. {report.recordJson ? "They are attached to this version." : ""}</p>
    {sections.map(([name, title], index) => <Details key={name} title={`${index + 1}. ${title}`} schema={sectionSchema} values={{ text: report[name] ?? "" }} facts={[["Text", report[name]]]} onSave={onChange ? (values) => onChange({ ...content, developmentReport: { ...report, [name]: textOrNull(values.text) } }) : undefined}
      fields={[{ type: InputTypes.TEXTAREA, name: "text", label: title, rows: 14, className: "md:col-span-2", description: "When a section does not apply, say why." }]} />)}
  </div>;
}
