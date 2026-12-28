import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/shared/navigation/page-header";
import { showDay } from "../lib/actions";
import { auditTypeLabels } from "../lib/audits";
import { myWorkPath } from "../lib/reports";
import type { Audit } from "../schemas/audit-schema";
import type { Inspection } from "../schemas/inspection-schema";
import { InspectionStatusBadge } from "./inspection-badges";

export const plannedDays = ({ plannedFrom, dueDate }: { plannedFrom: string; dueDate: string }) => plannedFrom.slice(0, 10) === dueDate.slice(0, 10) ? showDay(dueDate) : `${showDay(plannedFrom)} to ${showDay(dueDate)}`;
export const auditorNames = ({ team, outsiders }: Pick<Audit, "team" | "outsiders">) => [...team.map((person) => person.name), ...outsiders.map((person) => person.organisation ? `${person.name} (${person.organisation})` : person.name)].join(", ");

/** What the person who answers must know. */
export function AnswerHeading({ inspection, audit = null }: { inspection: Inspection; audit?: Audit | null }) {
  const facts = audit ? [auditTypeLabels[audit.type], audit.standard, audit.sites.map((site) => site.name).join(", "), plannedDays(audit)] : [inspection.checklistName, inspection.sites.map((site) => site.name).join(", "), `due ${showDay(inspection.dueDate)}`];
  const others = audit ? auditorNames(audit) : "";
  return <>
    <PageHeader title={inspection.title} crumbs={[{ label: "My EHS work", to: myWorkPath }, { label: inspection.number }]} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{inspection.number}</span><InspectionStatusBadge status={inspection.status} />{inspection.overdue ? <Badge variant="destructive">Overdue</Badge> : null}
      <span className="text-muted-foreground">{facts.filter(Boolean).join(" · ")}</span></div>
    {inspection.returnReason ? <div role="status" className="rounded-lg border p-3 text-sm"><p className="font-medium">This {audit ? "audit" : "inspection"} was returned to you.</p><p className="whitespace-pre-wrap break-words">{inspection.returnReason}</p></div> : null}
    {audit ? <div className="space-y-1 text-sm"><p className="whitespace-pre-wrap break-words"><span className="font-medium">Scope:</span> {audit.scope ?? "–"}</p><p className="break-words text-muted-foreground">Lead auditor: {audit.inspector ?? "–"}{others ? ` · with ${others}` : ""}</p></div> : null}
    {inspection.notes ? <p className="whitespace-pre-wrap break-words text-sm">{inspection.notes}</p> : null}
  </>;
}

/** What the lead auditor wrote when handing the audit in. */
export function ClosingNotes({ notes }: { notes: string }) {
  return <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">Closing notes</h2><p className="whitespace-pre-wrap break-words text-sm">{notes}</p></section>;
}
