import { Check, ClipboardCheck, Settings2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { Facts, Loaded, Panel, Status, Words } from "../components/record";
import { useOpenDialog } from "../components/steps";
import { keys } from "../lib/access";
import { audit, type Deviation, type Person } from "../lib/api";
import { DeviationStatus, deviationSources, deviationStatuses, severities, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { AssessDeviationDialog, CloseDeviationDialog } from "./deviation-dialogs";

const who = (person: Person | null | undefined, at: string | null | undefined) => [person?.name, formatDateTime(at)].filter(Boolean).join(", ") || null;
const link = "underline underline-offset-2";
function DeviationView({ row }: { row: Deviation }) {
  const { open, show, close } = useOpenDialog<"assess" | "close">();
  const belongs = row.rndTrialBatchId ? <Link className={link} to={paths.trial(row.rndTrialBatchId)}>{[row.batchCode, row.stageName].filter(Boolean).join(", ")}</Link> : row.rndStabilityStudyId ? <Link className={link} to={paths.study(row.rndStabilityStudyId)}>Open the stability study</Link>
    : row.rndTechnologyTransferId ? <Link className={link} to={paths.transfer(row.rndTechnologyTransferId)}>Open the transfer</Link> : "The whole project";
  return <section className="page-fill">
    <PageHeader title={row.code ?? "Deviation"} crumbs={[{ label: "Deviations", to: paths.deviations }, { label: row.code ?? "Deviation" }]} actions={<DropdownButton label="Deviation actions" icon={Settings2} items={[
      row.status !== DeviationStatus.closed && { id: "assess", label: row.status === DeviationStatus.open ? "Assess" : "Change assessment", icon: ClipboardCheck, require: keys.assessDeviation, onSelect: () => show("assess") },
      row.status === DeviationStatus.assessed && { id: "close", label: "Close and sign", icon: Check, require: keys.closeDeviation, onSelect: () => show("close") }]} />} />
    <div><Status words={deviationStatuses} value={row.status} tone={row.status === DeviationStatus.open ? "destructive" : "secondary"} /></div>
    <Panel title="What happened"><Words text={row.description} /></Panel>
    <Facts facts={[["Project", <Link key="project" className={link} to={paths.project(row.rndProjectId)}>{row.projectCode}</Link>], ["Belongs to", belongs], ["Found by", word(deviationSources, row.source)], ["Raised by", who(row.raisedBy, row.raisedAt)], ["Severity", row.severity === null || row.severity === undefined ? "Not assessed" : word(severities, row.severity)], ["Batch limited to development", row.limitsToDevelopment ? "Yes" : "No"]]} />
    <Panel title="Assessment"><Facts facts={[["Cause", row.rootCause], ["What it means", row.impact], ["What was done", row.correctiveAction], ["Assessed by", who(row.assessedBy, row.assessedAt)], ["Why it was closed", row.closureNote], ["Closed by", who(row.closedBy, row.closedAt)]]} /></Panel>
    {open === "assess" ? <AssessDeviationDialog deviation={row} onClose={close} /> : null}{open === "close" ? <CloseDeviationDialog deviation={row} onClose={close} /> : null}
  </section>;
}
export function DeviationPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndDeviationsByIdQuery({ ...audit, id })} title="Deviation" list={{ label: "Deviations", to: paths.deviations }}>{(row) => <DeviationView key={row.id} row={row} />}</Loaded>;
}
