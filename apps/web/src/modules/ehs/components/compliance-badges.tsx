import { Badge } from "@/components/ui/badge";
import { showDay } from "../lib/actions";
import { licenceEndsSoon, licenceExpired, licenceStartsLater, licenceStatusLabels, regulationStatusLabels } from "../lib/compliance";
import type { LicenceLine, RegulationLine } from "../schemas/compliance-schema";

/** Whether the company meets a regulation, and whether somebody must look again. One that ended is only that. */
export function RegulationStatusBadge({ regulation }: { regulation: Pick<RegulationLine, "status" | "checkDue" | "ended"> }) {
  if (regulation.ended) return <Badge variant="outline">Ended</Badge>;
  return <span className="inline-flex flex-wrap items-center gap-1.5"><Badge variant={regulation.status >= 3 ? "destructive" : regulation.status === 1 ? "secondary" : "default"} className="h-auto whitespace-normal text-left">{regulationStatusLabels[regulation.status]}</Badge>
    {regulation.checkDue ? <Badge variant="destructive">Check due</Badge> : null}</span>;
}
export function LicenceStatusBadge({ licence }: { licence: Pick<LicenceLine, "status" | "renewalAppliedOn" | "ended"> }) {
  if (licence.ended) return <Badge variant="outline">Ended</Badge>;
  return <span className="inline-flex flex-wrap items-center gap-1.5"><Badge variant={licence.status === licenceExpired ? "destructive" : licence.status === licenceEndsSoon ? "default" : "secondary"}>{licenceStatusLabels[licence.status]}</Badge>
    {licence.renewalAppliedOn ? <Badge variant="outline">Renewal applied for</Badge> : null}</span>;
}
/** The last day a licence counts, in words when there is none. */
export const lastDayOf = (licence: Pick<LicenceLine, "status" | "startsOn" | "endsOn">) => licence.status === 0 ? "–" : licence.status === licenceStartsLater && licence.startsOn ? `Starts ${showDay(licence.startsOn)}` : licence.endsOn ? showDay(licence.endsOn) : "Does not run out";
