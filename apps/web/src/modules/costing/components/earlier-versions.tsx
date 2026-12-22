import { formatDate } from "@/shared/format/dates";
import type { TransactionDetail } from "../lib/commercial-transactions";
import { CurrencyTotals, packs } from "./commercial-cells";
import { sharedNumber } from "../lib/commercial-transactions";

/** The PFIs and invoices that costing again replaced. They are void; the newest is first. */
export function EarlierVersions({ revisions }: { revisions: TransactionDetail["revisions"] }) {
  if (revisions.length === 0) return null;
  return <section aria-label="Earlier versions" className="space-y-1">
    <h3 className="font-medium">Earlier versions <span className="font-normal text-muted-foreground">· replaced, no longer valid</span></h3>
    <table className="w-full text-left"><thead className="text-xs text-muted-foreground"><tr><th className="py-1 font-medium">PFI and invoice</th><th className="font-medium">Priced</th>
      <th className="font-medium">Sent to customer</th><th className="font-medium">Replaced</th><th className="font-medium">Packs</th><th className="text-right font-medium">Value</th></tr></thead>
      <tbody>{revisions.map((revision) => <tr key={revision.revisionNumber} className="border-t align-top">
        <td className="py-1">{[...new Set([revision.pfiCode, revision.invoiceCode].map(sharedNumber))].filter(Boolean).join(" · ") || "–"}</td><td>{formatDate(revision.pricedAt) ?? "–"}</td>
        <td>{revision.pfiSentAt ? <>{formatDate(revision.pfiSentAt)}<span className="block break-words text-xs text-muted-foreground">{revision.pfiSentTo}</span></> : "Not sent"}</td>
        <td>{formatDate(revision.supersededAt) ?? "–"}<span className="block text-xs text-muted-foreground">{revision.supersededBy}</span></td>
        <td className="tabular-nums">{packs(revision.totalPacks)}</td><td className="text-right"><CurrencyTotals totals={revision.totals} /></td></tr>)}</tbody></table>
  </section>;
}
