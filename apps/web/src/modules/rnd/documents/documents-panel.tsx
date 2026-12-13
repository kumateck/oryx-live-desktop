import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { Panel, Status, type Tone } from "../components/record";
import { PagedList, Two, cols } from "../components/tables";
import { DocumentKind, documentKeys, documentLabel, documentPlural } from "../lib/access";
import { audit, type DocumentSummary } from "../lib/api";
import { DocumentStatus, documentStatuses, word } from "../lib/labels";
import { useFormulaChoices } from "../lib/options";
import { paths } from "../lib/paths";
import { needed } from "../lib/values";
import { emptyContent } from "./editors";

export const documentTone = (status: number | undefined): Tone => status === DocumentStatus.approved ? "default" : status === DocumentStatus.superseded || status === DocumentStatus.withdrawn ? "outline" : "secondary";

const schema = (needsFormula: boolean) => z.object({ title: needed("Give the document a title", 255), formula: choiceSchema.nullable().refine((value): boolean => !needsFormula || value !== null, "Choose the formula this procedure makes") });
type Values = z.infer<ReturnType<typeof schema>>;
export function NewDocumentDialog({ kind, projectId, transferId, suggestedTitle, onClose }: { kind: DocumentKind; projectId: string; transferId?: string | undefined; suggestedTitle: string; onClose: () => void }) {
  const navigate = useNavigate();
  const [create] = rndApi.usePostApiV1RndDocumentsMutation();
  const needsFormula = kind === DocumentKind.procedure;
  const formulas = useFormulaChoices(projectId);
  const form = useForm<Values>({ resolver: zodResolver(schema(needsFormula)), defaultValues: { title: suggestedTitle, formula: null } });
  const fields: WizardField<Values>[] = [{ type: InputTypes.TEXT, name: "title", label: "Title", required: true, className: "md:col-span-2" },
    ...(needsFormula ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "formula", label: "Formula it makes", required: true, options: formulas, className: "md:col-span-2", placeholder: formulas.length ? "Select a formula version" : "Add a formula first" } as const] : [])];
  return <ActionForm require={documentKeys(kind).create} title={`New ${documentLabel(kind).toLowerCase()}`} description="It starts as a draft. You can save it unfinished and come back to it." form={form} fields={fields} submitLabel="Create draft" done={`${documentLabel(kind)} created`} onClose={onClose}
    run={async (values) => {
      const made = await create({ ...audit, domainEntitiesRndDocumentsCreateRndDocumentRequest: { rndProjectId: projectId, kind, title: values.title, rndFormulationId: values.formula?.value ?? null, rndTechnologyTransferId: transferId ?? null, content: emptyContent(kind) } });
      if (made.data) void navigate(paths.document(made.data));
      return made;
    }} />;
}

const columns = (kind: DocumentKind) => cols<DocumentSummary>([
  { id: "title", header: documentLabel(kind), text: (row) => row.title, cell: (row) => <Two main={row.title} sub={`${row.code ?? ""} version ${row.version ?? 1}`} /> },
  ...(kind === DocumentKind.procedure ? [{ id: "formula", header: "Formula", size: 130, text: (row: DocumentSummary) => row.formulaVersion ? `Version ${row.formulaVersion}` : null }] : []),
  { id: "author", header: "Author", text: (row) => row.author?.name },
  { id: "approved", header: "Approved", size: 140, text: (row) => formatDate(row.approvedAt) },
  { id: "status", header: "Status", size: 140, text: (row) => word(documentStatuses, row.status), cell: (row) => <Status words={documentStatuses} value={row.status} tone={documentTone(row.status)} /> },
], (row) => ({ label: row.code ?? "this document", items: [{ id: "open", label: "Open", icon: Eye, to: paths.document(row.id), require: documentKeys(kind).view }] }));

const hints: Record<DocumentKind, string> = {
  0: "Write what the product must be, what is critical, what could go wrong and how it is controlled. It must be approved before transfer.", 1: "Write the stages, limits, calculations and tests that a trial follows.",
  2: "Write the conditions, months and tests of a stability study.", 3: "Agree the plan before the transfer starts.", 4: "Answer each acceptance criterion when the work is done.", 5: "Explain how the product and process were developed, in CTD order.",
};
/** Every version of one kind of document on a project. */
export function DocumentsPanel({ kind, projectId, projectTitle, canAdd }: { kind: DocumentKind; projectId: string; projectTitle: string; canAdd: boolean }) {
  const [adding, setAdding] = useState(false);
  const table = useServerTable();
  const query = rndApi.useGetApiV1RndDocumentsQuery({ ...audit, kind, projectId, page: table.page, pageSize: table.pageSize });
  return <Panel title={documentPlural(kind)} aside={canAdd ? <PermissionGuard require={documentKeys(kind).create}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New {documentLabel(kind).toLowerCase()}</Button></PermissionGuard> : null}>
    <PagedList label={documentPlural(kind)} query={query} table={table} columns={columns(kind)} to={(row) => paths.document(row.id)} fill={false} emptyTitle={`No ${documentPlural(kind).toLowerCase()}`} emptyDescription={hints[kind]} />
    {adding ? <NewDocumentDialog kind={kind} projectId={projectId} suggestedTitle={`${projectTitle} ${documentLabel(kind).toLowerCase()}`} onClose={() => setAdding(false)} /> : null}
  </Panel>;
}
