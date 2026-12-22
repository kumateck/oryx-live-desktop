import { Fragment, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { unitUsd, usd } from "../lib/material-schedule";
import { batchesOf, linesToCost, productGroups, productName, type ProductSchedule, type ProductTopUp, type ScheduleProduct } from "../lib/product-schedule";

const wrap = "whitespace-normal break-words";
const numeric = "whitespace-normal text-right";
const amount = (quantity: number, unit: string | null) => `${formatQuantityNumber(quantity, "calculated")} ${unit ?? ""}`;

/** The materials used for one product, by material batch: raw materials, then packaging. */
function ProductMaterials({ product }: { product: ScheduleProduct }) {
  return <Table aria-label={`Materials used for ${productName(product)}`}>
    <TableHeader><TableRow><TableHead>Material</TableHead><TableHead>Batch no.</TableHead><TableHead className={numeric}>Used</TableHead><TableHead className={numeric}>Returned</TableHead>
      <TableHead className={numeric}>Net quantity</TableHead><TableHead className={numeric}>Cost price ($)</TableHead><TableHead className={numeric}>Total cost ($)</TableHead></TableRow></TableHeader>
    <TableBody>{productGroups(product).map((group) => <Fragment key={group.label}>
      <TableRow><TableHead scope="colgroup" colSpan={7} className="bg-muted/50">{group.label}</TableHead></TableRow>
      {group.lines.map((line, index) => <TableRow key={index}>
        <TableCell className={wrap}>{line.materialName ?? "–"}{line.materialCode ? <span className="block text-xs text-muted-foreground">{line.materialCode}</span> : null}</TableCell>
        <TableCell className={wrap}>{line.batchNumber ?? "–"}</TableCell>
        <TableCell className={numeric}>{amount(line.usedQuantity, line.unit)}</TableCell>
        <TableCell className={numeric}>{line.returnedQuantity ? amount(line.returnedQuantity, line.unit) : "–"}</TableCell>
        <TableCell className={numeric}>{amount(line.quantity, line.unit)}</TableCell>
        {line.totalUsd === null || line.unitCostUsd === null
          ? <TableCell colSpan={2} className={`${numeric} text-muted-foreground`}><span className="font-medium">Not costed</span><span className="block text-xs">{line.notCosted}</span></TableCell>
          : <><TableCell className={numeric}>{unitUsd(line.unitCostUsd)}</TableCell><TableCell className={`${numeric} font-semibold`}>{usd(line.totalUsd)}</TableCell></>}
      </TableRow>)}
      <TableRow className="font-medium"><TableCell colSpan={6}>Total {group.label.toLowerCase()}</TableCell><TableCell className={numeric}>{usd(group.totalUsd)}</TableCell></TableRow>
    </Fragment>)}</TableBody>
  </Table>;
}

/** One row for each product; opening it shows the materials behind its cost. */
export function ScheduleProducts({ schedule }: { schedule: ProductSchedule }) {
  const [open, setOpen] = useState<readonly number[]>([]);
  const toggle = (index: number) => setOpen((rows) => rows.includes(index) ? rows.filter((row) => row !== index) : [...rows, index]);
  return <Table aria-label="Products">
    <TableHeader><TableRow><TableHead>Product</TableHead><TableHead className={numeric}>Raw materials ($)</TableHead><TableHead className={numeric}>Packaging ($)</TableHead><TableHead className={numeric}>Total cost ($)</TableHead></TableRow></TableHeader>
    <TableBody>{schedule.products.map((product, index) => {
      const shown = open.includes(index); const missing = linesToCost(product);
      return <Fragment key={product.productId ?? "unknown"}>
        <TableRow>
          <TableCell className={wrap}><div className="flex items-start gap-2">
            <Button size="icon-sm" variant="ghost" aria-expanded={shown} aria-label={`Materials for ${productName(product)}`} onClick={() => toggle(index)}><ChevronRight className={shown ? "rotate-90" : undefined} /></Button>
            <div><span className="font-medium">{productName(product)}</span>{product.productCode ? <span className="text-xs text-muted-foreground"> · {product.productCode}</span> : null}
              {batchesOf(product) ? <span className="block text-xs text-muted-foreground">{batchesOf(product)}</span> : null}
              {missing ? <span className="block text-xs font-medium">{missing} not costed yet</span> : null}</div></div></TableCell>
          <TableCell className={numeric}>{usd(product.rawUsd)}</TableCell><TableCell className={numeric}>{usd(product.packagingUsd)}</TableCell>
          <TableCell className={`${numeric} font-semibold`}>{usd(product.totalUsd)}</TableCell>
        </TableRow>
        {shown ? <TableRow className="hover:bg-transparent"><TableCell colSpan={4} className="whitespace-normal p-3"><ProductMaterials product={product} /></TableCell></TableRow> : null}
      </Fragment>;
    })}
      <TableRow className="font-medium"><TableCell>Total</TableCell><TableCell className={numeric}>{usd(schedule.rawUsd)}</TableCell><TableCell className={numeric}>{usd(schedule.packagingUsd)}</TableCell><TableCell className={numeric}>{usd(schedule.totalUsd)}</TableCell></TableRow>
    </TableBody>
  </Table>;
}

/** Charges that came after the material was used. They belong to this month and are not split by product. */
export function UsedTopUps({ topUps }: { topUps: readonly ProductTopUp[] }) {
  if (topUps.length === 0) return null;
  return <section aria-label="Top-ups" className="space-y-2">
    <h2 className="font-semibold">Top-ups on material already used</h2>
    <Table><TableHeader><TableRow><TableHead>Material</TableHead><TableHead>Batch no.</TableHead><TableHead>Supplier invoice</TableHead><TableHead className={numeric}>Already used</TableHead><TableHead className={numeric}>Per unit ($)</TableHead><TableHead className={numeric}>Cost ($)</TableHead></TableRow></TableHeader>
      <TableBody>{topUps.map((line, index) => <TableRow key={index}>
        <TableCell className={wrap}>{line.materialName ?? "–"}</TableCell><TableCell className={wrap}>{line.batchNumber ?? "–"}</TableCell><TableCell className={wrap}>{line.invoiceCode ?? "–"}</TableCell>
        <TableCell className={numeric}>{amount(line.usedQuantity, line.unit)}</TableCell><TableCell className={numeric}>{unitUsd(line.perUnitUsd)}</TableCell><TableCell className={numeric}>{usd(line.usedUsd)}</TableCell>
      </TableRow>)}</TableBody></Table>
  </section>;
}
