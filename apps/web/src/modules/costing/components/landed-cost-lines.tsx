import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { dollars, localMode, type CostDetail } from "../lib/landed-costs";
import { dollarsPer, materialQuantity } from "../lib/material-units";

const headings = ["Material", "Quantity", "Rate", "Amount", "Cost allocation", "Allocation per unit", "New unit price"] as const;

/** The columns of the costing team's own sheet, in its order. */
export function LandedCostLines({ cost }: { cost: Pick<CostDetail, "lines" | "fobUsd" | "otherChargesUsd"> }) {
  return <Table aria-label="Materials on the invoice">
    <TableHeader><TableRow>{headings.map((heading, index) => <TableHead key={heading} className={index ? "whitespace-normal text-right" : undefined}>{heading}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{cost.lines.map((line) => <TableRow key={line.id}>
      <TableCell className="whitespace-normal break-words">{line.materialName ?? "Unnamed material"}{line.materialCode ? <span className="block text-xs text-muted-foreground">{line.materialCode}</span> : null}</TableCell>
      <TableCell className="text-right">{materialQuantity(line.quantity, line.unit, "entered")}</TableCell>
      <TableCell className="text-right">{dollarsPer(line.rateUsd, line.unit)}</TableCell>
      <TableCell className="text-right">{dollars(line.amountUsd)}</TableCell>
      <TableCell className="text-right">{dollars(line.allocationUsd)}</TableCell>
      <TableCell className="text-right">{dollarsPer(line.allocationPerUnitUsd, line.unit)}</TableCell>
      <TableCell className="text-right font-semibold">{dollarsPer(line.unitCostUsd, line.unit)}</TableCell>
    </TableRow>)}
    <TableRow><TableCell className="font-medium" colSpan={3}>Invoice total</TableCell><TableCell className="text-right font-medium">{dollars(cost.fobUsd)}</TableCell>
      <TableCell className="text-right font-medium">{dollars(cost.otherChargesUsd)}</TableCell><TableCell colSpan={2} /></TableRow></TableBody>
  </Table>;
}

/** How the other charges were reached. */
export function LandedCostCharges({ cost }: { cost: Pick<CostDetail, "billingUsd" | "freeZonesUsd" | "freightInsuranceUsd" | "otherChargesUsd" | "dollarRate" | "mode"> }) {
  const rate = (day: string) => ({ label: `Rate for $1 on ${day} date`, value: formatQuantityNumber(cost.dollarRate, "calculated") });
  const facts = cost.mode === localMode ? [{ label: "Other charges", value: "None. Local goods cost their invoice price." }, rate("arrival")] : [{ label: "Billing sheet", value: dollars(cost.billingUsd) }, { label: "Free zones fee (sea)", value: dollars(cost.freeZonesUsd) },
    { label: "Freight and insurance", value: dollars(cost.freightInsuranceUsd) }, { label: "Other charges", value: dollars(cost.otherChargesUsd) },
    rate("clearing")];
  return <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">{facts.map((fact) => <div key={fact.label} className="min-w-0">
    <dt className="text-xs text-muted-foreground">{fact.label}</dt><dd className="text-sm font-medium">{fact.value}</dd></div>)}</dl>;
}
