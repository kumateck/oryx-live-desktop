import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/shared/format/dates";
import type { TransactionDetail } from "../lib/commercial-transactions";

interface Stage { label: string; at: string | null; by?: string | null }

/** The stages a customer order passes, from pricing to approval, with when and by whom each was reached. */
export function orderStages(detail: TransactionDetail): Stage[] {
  return [
    { label: "Priced", at: detail.pricedAt, by: detail.createdBy },
    { label: "PFI and invoice", at: detail.invoiceCode ? detail.invoiceGeneratedAt ?? detail.pfiGeneratedAt : null, by: detail.invoiceGeneratedBy ?? detail.pfiGeneratedBy },
    { label: "Documents approved", at: detail.documentsApprovedAt },
    { label: "Sent to customer", at: detail.pfiSentAt, by: detail.pfiSentBy },
    { label: "Customer PO matched", at: detail.customerPoReconciledAt, by: detail.customerPoReconciledBy },
    { label: "Approved to customer orders", at: detail.approvedAt },
  ];
}

/** A step tracker: finished stages are ticked, the next one is highlighted, later ones are muted. */
export function CustomerOrderProgress({ detail }: { detail: TransactionDetail }) {
  const stages = orderStages(detail);
  const next = stages.findIndex((stage) => !stage.at);
  return <ol aria-label="Progress" className="grid min-w-0 gap-3 ui-card border bg-card sm:grid-cols-3 xl:grid-cols-6">
    {stages.map((stage, index) => {
      const done = Boolean(stage.at);
      const current = index === next;
      return <li key={stage.label} aria-current={current ? "step" : undefined} className="flex min-w-0 items-start gap-2.5">
        <span aria-hidden="true" className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
          done ? "border-primary bg-primary text-primary-foreground" : current ? "border-primary text-primary" : "text-muted-foreground")}>
          {done ? <Check className="size-3.5" /> : index + 1}</span>
        <span className="min-w-0">
          <span className={cn("block text-sm font-medium", !done && !current && "text-muted-foreground")}>{stage.label}</span>
          <span className="block break-words text-xs text-muted-foreground">
            {done ? [formatDate(stage.at), stage.by].filter(Boolean).join(" · ") : current ? "Next" : "Not yet"}</span>
        </span>
      </li>;
    })}
  </ol>;
}
