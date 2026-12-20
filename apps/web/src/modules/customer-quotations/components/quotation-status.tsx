import { Badge } from "@/components/ui/badge";
import { quotationStatuses, quotationStatusLabels, type QuotationStatus } from "../lib/quotations";

export function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  const variant = status === quotationStatuses.hold ? "destructive" : status === quotationStatuses.full ? "default" : status === quotationStatuses.draft ? "outline" : "secondary";
  return <Badge variant={variant}>{quotationStatusLabels[status]}</Badge>;
}
