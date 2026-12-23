import { Badge } from "@/components/ui/badge";
import { requisitionLabel, statusLabel, statusTone, type RequisitionStatus, type RequisitionType } from "../lib/requisition-status";
import type { Requisition } from "../schemas/requisition-schema";

/** Where a whole requisition stands, counting how many of its materials have been sourced. */
export function RequisitionBadge({ requisition }: { requisition: Requisition }) {
  return <Badge variant={statusTone(requisition.status)}>{requisitionLabel(requisition)}</Badge>;
}

/** Where one line stands. */
export function RequisitionStatusBadge({ status, type }: { status: RequisitionStatus; type: RequisitionType }) {
  return <Badge variant={statusTone(status)}>{statusLabel(status, type)}</Badge>;
}
