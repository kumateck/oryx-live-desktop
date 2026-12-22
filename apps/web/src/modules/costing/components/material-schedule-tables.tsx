import { Fragment } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { noBatch, scheduleGroups, unitUsd, usd, type MaterialSchedule, type ScheduleTopUp } from "../lib/material-schedule";

const headings = ["Material", "Batch no.", "Supplier invoice", "Quantity", "Rate ($)", "Amount ($)", "Cost allocation ($)", "Allocation per unit ($)", "New unit price ($)", "Total cost ($)"] as const;
const numeric = "whitespace-normal text-right";

function Named({ name, below }: { name: string | null; below: string | null }) {
  return <>{name ?? "–"}{below ? <span className="block text-xs text-muted-foreground">{below}</span> : null}</>;
}

/** The materials costed in the month, by batch: raw materials, then packaging. */
export function ScheduleLines({ schedule }: { schedule: MaterialSchedule }) {
  return <Table aria-label="Materials costed">
    <TableHeader><TableRow>{headings.map((heading, index) => <TableHead key={heading} className={index > 2 ? numeric : undefined}>{heading}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{scheduleGroups(schedule.lines).map((group) => <Fragment key={group.label}>
      <TableRow><TableHead scope="colgroup" colSpan={headings.length} className="bg-muted/50">{group.label}</TableHead></TableRow>
      {group.lines.map((line, index) => <TableRow key={index}>
        <TableCell className="whitespace-normal break-words"><Named name={line.materialName} below={line.materialCode} /></TableCell>
        <TableCell className="whitespace-normal break-words">{line.batchNumber ?? <span className="text-muted-foreground">{noBatch}</span>}</TableCell>
        <TableCell className="whitespace-normal break-words"><Named name={line.invoiceCode} below={line.supplierName} /></TableCell>
        <TableCell className={numeric}>{formatQuantityNumber(line.quantity, "calculated")} {line.unit}</TableCell>
        <TableCell className={numeric}>{unitUsd(line.rateUsd)}</TableCell>
        <TableCell className={numeric}>{usd(line.amountUsd)}</TableCell>
        <TableCell className={numeric}>{usd(line.allocationUsd)}</TableCell>
        <TableCell className={numeric}>{unitUsd(line.allocationPerUnitUsd)}</TableCell>
        <TableCell className={`${numeric} font-semibold`}>{unitUsd(line.unitCostUsd)}</TableCell>
        <TableCell className={numeric}>{usd(line.totalUsd)}</TableCell>
      </TableRow>)}
      <TableRow className="font-medium"><TableCell colSpan={5}>Total {group.label.toLowerCase()}</TableCell><TableCell className={numeric}>{usd(group.amountUsd)}</TableCell>
        <TableCell className={numeric}>{usd(group.allocationUsd)}</TableCell><TableCell colSpan={2} /><TableCell className={numeric}>{usd(group.totalUsd)}</TableCell></TableRow>
    </Fragment>)}</TableBody>
  </Table>;
}

const topUpHeadings = ["Material", "Batch no.", "Supplier invoice", "Per unit ($)", "On hand", "On hand cost ($)", "Already used", "Used cost ($)", "Total ($)"] as const;

/** Charges posted in the month against invoices costed earlier. */
export function ScheduleTopUps({ topUps }: { topUps: readonly ScheduleTopUp[] }) {
  if (topUps.length === 0) return null;
  return <section aria-label="Top-ups" className="space-y-2">
    <h2 className="font-semibold">Top-ups posted this month</h2>
    <Table><TableHeader><TableRow>{topUpHeadings.map((heading, index) => <TableHead key={heading} className={index > 2 ? numeric : undefined}>{heading}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{topUps.map((line, index) => <TableRow key={index}>
        <TableCell className="whitespace-normal break-words"><Named name={line.materialName} below={line.materialCode} /></TableCell>
        <TableCell className="whitespace-normal break-words">{line.batchNumber ?? <span className="text-muted-foreground">{noBatch}</span>}</TableCell>
        <TableCell className="whitespace-normal break-words"><Named name={line.invoiceCode} below={line.supplierName} /></TableCell>
        <TableCell className={numeric}>{unitUsd(line.perUnitUsd)}</TableCell>
        <TableCell className={numeric}>{formatQuantityNumber(line.onHandQuantity, "calculated")} {line.unit}</TableCell>
        <TableCell className={numeric}>{usd(line.onHandUsd)}</TableCell>
        <TableCell className={numeric}>{formatQuantityNumber(line.usedQuantity, "calculated")} {line.unit}</TableCell>
        <TableCell className={numeric}>{usd(line.usedUsd)}</TableCell>
        <TableCell className={numeric}>{usd(line.totalUsd)}</TableCell>
      </TableRow>)}</TableBody></Table>
  </section>;
}
