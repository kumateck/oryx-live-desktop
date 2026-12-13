import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { Panel, Status, type Tone } from "../components/record";
import { PagedList, Two, cols } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type TrialRow } from "../lib/api";
import { TrialStatus, outcomes, scales, trialPurposes, trialStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { amount } from "../lib/values";
import { NewTrialDialog } from "./new-trial-dialog";

export const trialTone = (status: number | undefined): Tone => status === TrialStatus.running ? "default" : status === TrialStatus.aborted ? "destructive" : "secondary";
export const trialColumns = cols<TrialRow>([
  { id: "code", header: "Batch", text: (row) => row.batchCode, cell: (row) => <Two main={row.batchCode} sub={row.developmentUseOnly ? "Development use only" : null} /> }, { id: "purpose", header: "Purpose and scale", text: (row) => `${word(trialPurposes, row.purpose)}, ${word(scales, row.scaleType).toLowerCase()}` },
  { id: "size", header: "Batch size", size: 140, text: (row) => amount(row.batchSize, row.batchSizeUoM?.symbol ?? row.batchSizeUoM?.name) }, { id: "started", header: "Started", size: 130, text: (row) => formatDate(row.startedAt) ?? "Not started" },
  { id: "outcome", header: "Outcome", text: (row) => row.outcome === null || row.outcome === undefined ? null : word(outcomes, row.outcome) }, { id: "review", header: "Record", size: 130, text: (row) => row.recordReviewedAt ? "Reviewed" : row.endedAt ? "To be reviewed" : "Open" },
  { id: "status", header: "Status", size: 150, text: (row) => word(trialStatuses, row.status), cell: (row) => <Status words={trialStatuses} value={row.status} tone={trialTone(row.status)} /> },
], (row) => ({ label: row.batchCode ?? "this trial", items: [{ id: "open", label: "Open", icon: Eye, to: paths.trial(row.id), require: keys.viewTrials }] }));

export function TrialsPanel({ projectId, canAdd }: { projectId: string; canAdd: boolean }) {
  const [adding, setAdding] = useState(false), table = useServerTable();
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdTrialBatchesQuery({ ...audit, rndProjectId: projectId, page: table.page, pageSize: table.pageSize });
  return <Panel title="Trials" aside={canAdd ? <PermissionGuard require={keys.createTrial}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New trial</Button></PermissionGuard> : null}>
    <PagedList label="Trials" query={query} table={table} columns={trialColumns} to={(row) => paths.trial(row.id)} fill={false} emptyTitle="No trials" emptyDescription="Make the first trial once the project has a formula." />
    {adding ? <NewTrialDialog projectId={projectId} onClose={() => setAdding(false)} /> : null}</Panel>;
}
