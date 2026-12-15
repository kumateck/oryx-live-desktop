import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/shared/format/dates";
import { quotationPath, quotationStatusLabels } from "../lib/customers";
import type { CustomerQuotation } from "../schemas/customer-schema";

/** The original quotation and each amendment the customer made to their order, newest last. */
export function QuotationRevisions({ quotation }: { quotation: CustomerQuotation }) {
  if (quotation.revisions.length < 2) return null;
  return <section className="space-y-2 rounded-lg border bg-card p-4"><h2 className="text-sm font-semibold">Revisions of this order</h2>
    <ol className="divide-y">{quotation.revisions.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
      <div className="min-w-0"><p className="font-medium">{item.id === quotation.id ? item.code : <Link className="text-primary underline-offset-2 hover:underline" to={quotationPath(item.id)}>{item.code}</Link>}
        <span className="ml-2 text-xs text-muted-foreground">{item.revision === 0 ? "Original" : `Amendment ${item.revision}`}</span></p>
        <p className="break-words text-xs text-muted-foreground">{item.reason ?? `Raised ${formatDate(item.createdAt) ?? "on a date not recorded"}`}{item.appliedAt ? ` · applied ${formatDate(item.appliedAt) ?? ""}` : ""}</p></div>
      <Badge variant={item.supersededAt ? "outline" : item.status === 5 ? "default" : item.status === 3 ? "destructive" : "secondary"}>{item.supersededAt ? "Superseded" : item.status === 5 ? "Current" : quotationStatusLabels[item.status] ?? "Unknown"}</Badge></li>)}</ol></section>;
}
