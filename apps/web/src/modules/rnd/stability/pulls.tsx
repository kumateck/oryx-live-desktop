import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleSlash, TestTube } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen, writtenDay } from "@/shared/hr/hr-records";
import { PageHeader } from "@/shared/navigation/page-header";
import { SearchableFilterSelect } from "@/shared/forms/searchable-filter-select";
import { ActionForm } from "../components/action-form";
import { ReasonStep } from "../components/steps";
import { PagedList, Two, cols, type Col } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type Pull } from "../lib/api";
import { testStatuses, word } from "../lib/labels";
import { useUnitChoices } from "../lib/options";
import { paths } from "../lib/paths";
import { optional, positive, textOrNull } from "../lib/values";
import { who } from "../tests/test-columns";

const dayLength = 86_400_000;
/** Whole days from the due day to today: negative while it is still to come. */
export function daysLate(pull: Pull, now = new Date()): number {
  const due = writtenDay(pull.dueDate);
  return due ? Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - due.getTime()) / dayLength) : 0;
}
export const pullName = (pull: Pull) => `month ${pull.timePointMonths ?? "?"}${pull.conditionKey ? `, condition ${pull.conditionKey}` : ""}`;
const waiting = (pull: Pull) => !pull.pulledAt && !pull.missedReason;
export function pullState(pull: Pull): string {
  if (pull.missedReason) return `Missed: ${pull.missedReason}`;
  if (pull.pulledAt) return `Taken by ${who(pull.pulledBy, pull.pulledAt) ?? "an unknown person"}`;
  const late = daysLate(pull), window = pull.windowDays ?? 0;
  return late > window ? `${late} days late` : late >= -window ? "Due now" : `Due in ${-late} days`;
}

const pullSchema = (outside: boolean) => z.object({ quantity: positive("Enter how much was taken"), unit: chosen("Choose the unit"), containers: z.number("Enter how many containers").int("Enter a whole number").min(1, "Enter how many containers"), note: optional().refine((value) => !outside || value.trim() !== "", "Say why the pull is outside its window") });
function PullDialog({ pull, onClose }: { pull: Pull; onClose: () => void }) {
  const [take] = rndApi.usePostApiV1RndStabilityPullsByIdPullMutation(), units = useUnitChoices();
  const late = daysLate(pull), outside = Math.abs(late) > (pull.windowDays ?? 0);
  const form = useForm<z.infer<ReturnType<typeof pullSchema>>>({ resolver: zodResolver(pullSchema(outside)), defaultValues: { quantity: Number.NaN, unit: null, containers: 1, note: "" } });
  return <ActionForm require={keys.pullSample} title={`Take the sample for ${pullName(pull)}`} description={`Study ${pull.studyCode ?? ""}, batch ${pull.batchCode ?? ""}. QC gets a test request with the protocol's tests.${outside ? ` This pull is ${Math.abs(late)} days ${late > 0 ? "late" : "early"}; the window is ${pull.windowDays ?? 0} days.` : ""}`} form={form} submitLabel="Record pull" done="Sample sent to QC" onClose={onClose}
    fields={[{ type: InputTypes.NUMBER, name: "quantity", label: "Quantity", required: true, min: 0 }, { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "unit", label: "Unit", required: true, options: units }, { type: InputTypes.NUMBER, name: "containers", label: "Containers", required: true, min: 1 }, { type: InputTypes.TEXTAREA, name: "note", label: outside ? "Why it is outside the window" : "Note", required: outside, rows: 3, className: "md:col-span-2" }]}
    run={(values) => take({ ...audit, id: pull.id ?? "", domainEntitiesRndStabilityStudiesPullRndStabilitySampleRequest: { quantity: values.quantity, uoMId: values.unit?.value ?? "", containers: values.containers, note: textOrNull(values.note) } })} />;
}
export const pullDefs: readonly Col<Pull>[] = [{ id: "point", header: "Time point", text: (row) => `Month ${row.timePointMonths ?? "?"}` }, { id: "condition", header: "Condition", size: 110, text: (row) => row.conditionKey }, { id: "chamber", header: "Chamber", text: (row) => row.chamberName }, { id: "due", header: "Due", size: 170, text: (row) => `${formatDate(row.dueDate) ?? "?"}, ± ${row.windowDays ?? 0} days` },
  { id: "state", header: "Pull", text: pullState }, { id: "test", header: "QC test", text: (row) => row.testRequestCode ? `${row.testRequestCode}: ${word(testStatuses, row.testRequestStatus)}` : null }];

/** The action menu and dialogs for pulls, shared by the due list and the study page. */
export function usePullActions() {
  const [open, setOpen] = useState<{ step: "take" | "miss"; pull: Pull } | null>(null);
  const [miss] = rndApi.usePostApiV1RndStabilityPullsByIdMissMutation();
  const close = () => setOpen(null);
  const menu = (pull: Pull) => ({ label: pullName(pull), items: waiting(pull) ? [{ id: "take", label: "Take the sample", icon: TestTube, require: keys.pullSample, onSelect: () => setOpen({ step: "take", pull }) }, ...(daysLate(pull) > (pull.windowDays ?? 0) ? [{ id: "miss", label: "Record as missed", icon: CircleSlash, destructive: true, require: keys.pullSample, onSelect: () => setOpen({ step: "miss", pull }) }] : [])] : [] });
  const dialogs = open?.step === "take" ? <PullDialog pull={open.pull} onClose={close} /> : open ? <ReasonStep require={keys.pullSample} title={`Record ${pullName(open.pull)} as missed?`} description="The sample will not be taken, and a deviation is raised on the study." confirmLabel="Record as missed" done="Recorded as missed" onClose={close}
    run={(reason) => miss({ ...audit, id: open.pull.id ?? "", domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} /> : null;
  return { menu, dialogs };
}

const spans = [{ value: "0", label: "Due today or late" }, { value: "14", label: "Next 14 days" }, { value: "30", label: "Next 30 days" }, { value: "90", label: "Next 90 days" }];
export function PullsPage() {
  const [within, setWithin] = useState("14"), table = useServerTable({ resetKey: within }), { menu, dialogs } = usePullActions();
  const query = rndApi.useGetApiV1RndStabilityPullsQuery({ ...audit, page: table.page, pageSize: table.pageSize, withinDays: Number(within) });
  return <section className="page-fill"><PageHeader title="Stability pulls" crumbs={[]} actions={<SearchableFilterSelect label="Due" all="Next 14 days" options={spans} value={within} onChange={(value) => setWithin(value ?? "14")} />} />
    <PagedList label="Stability pulls" query={query} table={table} columns={cols<Pull>([{ id: "study", header: "Study", size: 170, text: (row) => row.studyCode, cell: (row) => <Two main={row.studyCode} sub={`Batch ${row.batchCode ?? "?"}`} /> }, ...pullDefs.filter((def) => def.id !== "test")], menu)} to={(row) => paths.study(row.rndStabilityStudyId)} emptyTitle="No pulls due" emptyDescription="Samples to take from the chambers appear here, the most overdue first." />{dialogs}</section>;
}
