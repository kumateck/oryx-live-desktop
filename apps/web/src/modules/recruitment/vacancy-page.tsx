import { useMemo, useState } from "react";
import { Eye, Pencil, Plus, Settings2, X } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownButton, ReasonDialog, TableMenu, TableMenuHeader, type ActionEntry } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { RecordProblem, RecordText } from "@/shared/hr/record-problem";
import { candidatePermissions, candidatesSchema, candidateStages, isOver, recruitmentApi, vacancyPermissions as keys, vacancySchema, VacancyStatus, vacancyStatuses, type CandidateRow, type Vacancy } from "@/shared/hr/recruitment-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { CandidateDialog } from "./candidate-dialogs";
import { recruitmentRoot } from "./vacancies-page";
import { VacancyDialog } from "./vacancy-dialog";

export const recruitmentList = { label: "Recruitment", to: recruitmentRoot };
const column = dataTableColumns<CandidateRow>();
const none: CandidateRow[] = [];
const candidatePath = (id: string) => `${recruitmentRoot}/candidates/${encodeURIComponent(id)}`;
const columns = column.columns([
  column.accessor("name", { header: "Candidate", cell: ({ row }) => <span className="font-medium break-words">{row.original.name}</span> }),
  column.accessor((row) => [row.email, row.phoneNumber].filter(Boolean).join(", "), { id: "contact", header: "Contact", cell: ({ getValue }) => <span className="break-words">{getValue()}</span> }),
  column.accessor((row) => row.source ?? "", { id: "source", header: "Came from", size: 150 }),
  column.accessor((row) => candidateStages[row.stage] ?? "Unknown", { id: "stage", header: "Stage", size: 140, cell: ({ row }) => <Badge variant={isOver(row.original.stage) ? "outline" : "secondary"}>{candidateStages[row.original.stage]}</Badge> }),
  column.accessor((row) => row.interviewAt ?? "", { id: "interview", header: "Interview", size: 160, cell: ({ row }) => formatDateTime(row.original.interviewAt) }),
  column.accessor((row) => row.score ?? 0, { id: "score", header: "Score", size: 90, cell: ({ row }) => row.original.score === null ? "" : `${Math.round(row.original.score * 10) / 10} of 5` }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`}
    items={[{ id: "open", label: "Open", icon: Eye, to: candidatePath(row.original.id), require: candidatePermissions.view }]} /> }),
]);

function Candidates({ vacancy }: { vacancy: Vacancy }) {
  const navigate = useNavigate();
  const query = recruitmentApi.useCandidatesQuery(vacancy.id);
  const [adding, setAdding] = useState(false);
  const parsed = useMemo(() => query.currentData ? candidatesSchema.safeParse(query.currentData) : null, [query.currentData]);
  return <section className="min-w-0 space-y-2"><div className="flex items-center justify-between gap-2"><h2 className="text-sm font-semibold">Candidates</h2>
    {vacancy.status === VacancyStatus.Open ? <PermissionGuard require={candidatePermissions.add}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />Add candidate</Button></PermissionGuard> : null}</div>
    <ClientDataTable fill={false} label="Candidates" columns={columns} rows={parsed?.success ? parsed.data : none} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned candidates the app could not read." : null} onRetry={() => { void query.refetch(); }}
      onRowOpen={(row) => { void navigate(candidatePath(row.id)); }} emptyTitle="No candidates" emptyDescription="Add everyone who applies for this vacancy." />
    {adding ? <CandidateDialog vacancyId={vacancy.id} candidate={null} onClose={() => setAdding(false)} /> : null}
  </section>;
}

function VacancyView({ vacancy }: { vacancy: Vacancy }) {
  const [end] = recruitmentApi.useCloseVacancyMutation();
  const editing = usePermissionAction(keys.edit);
  const [dialog, setDialog] = useState<"edit" | "close" | null>(null);
  const close = () => setDialog(null);
  const actions: ActionEntry[] = vacancy.status !== VacancyStatus.Open ? [] : [
    { id: "edit", label: "Edit", icon: Pencil, require: keys.edit, onSelect: () => setDialog("edit") },
    { id: "close", label: "Close vacancy", icon: X, require: keys.edit, destructive: true, separated: true, onSelect: () => setDialog("close") }];
  return <section className="page-fill">
    <PageHeader title={vacancy.designation} crumbs={[recruitmentList, { label: vacancy.designation }]} actions={actions.length ? <DropdownButton label="Vacancy actions" icon={Settings2} items={actions} /> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={vacancy.status === VacancyStatus.Open ? "secondary" : "outline"}>{vacancyStatuses[vacancy.status]}</Badge>{vacancy.closeReason ? <p className="break-words text-muted-foreground">{vacancy.closeReason}</p> : null}</div>
    <KeyFacts><KeyFact label="Department" value={vacancy.department ?? "Not recorded"} /><KeyFact label="Hired" value={`${vacancy.hired} of ${vacancy.positions}`} /><KeyFact label="Needed by" value={formatDate(vacancy.neededBy) ?? "Not recorded"} />
      <KeyFact label="Applications close" value={formatDate(vacancy.closingDate) ?? "Stays open"} /></KeyFacts>
    <div className="grid min-w-0 gap-4 md:grid-cols-2"><RecordText title="The job" text={vacancy.description} /><RecordText title="Qualifications asked for" text={[vacancy.educationalQualification, vacancy.qualification].filter(Boolean).join("\n") || null} /></div>
    <PermissionGuard require={candidatePermissions.view}><Candidates vacancy={vacancy} /></PermissionGuard>
    {dialog === "edit" ? <VacancyDialog vacancy={vacancy} onClose={close} /> : null}
    {dialog === "close" ? <ReasonDialog require={keys.edit} title="Close this vacancy?" description="Nobody else can be hired through it. The record and its candidates stay." label="Reason" confirmLabel="Close vacancy" busyLabel="Closing…" onClose={close}
      onConfirm={(reason) => send(editing.check, () => end({ id: vacancy.id, reason }), "Vacancy closed")} /> : null}
  </section>;
}

export function VacancyPage() {
  const { id } = useParams();
  const query = recruitmentApi.useVacancyQuery(id ?? "", { skip: !id });
  const parsed = useMemo(() => query.currentData ? vacancySchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading vacancy" groups={2} />;
  if (parsed?.success) return <VacancyView vacancy={parsed.data} />;
  return <RecordProblem title="Vacancy" list={recruitmentList} message={!id ? "The vacancy is missing from the address." : query.error ? apiErrorMessage(query.error) : "The server returned a vacancy the app could not read."} onRetry={id ? () => { void query.refetch(); } : undefined} />;
}
