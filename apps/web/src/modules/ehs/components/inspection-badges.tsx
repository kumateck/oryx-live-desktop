import { Badge } from "@/components/ui/badge";
import { assigned, inspectionStatusLabels, isEnded, type InspectionStatus } from "../lib/inspections";

export function InspectionStatusBadge({ status }: { status: InspectionStatus }) {
  return <Badge variant={status === assigned ? "default" : isEnded(status) ? "outline" : "secondary"}>{inspectionStatusLabels[status]}</Badge>;
}
