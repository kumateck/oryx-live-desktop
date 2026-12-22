import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { dollars } from "../lib/landed-costs";
import { unitUsd, usd } from "../lib/material-schedule";
import { batchesOf, missingCosts, productName, type ProductLine, type ProductSchedule, type ProductTopUp, type ScheduleProduct } from "../lib/product-schedule";

const amount = (quantity: number, unit: string | null) => `${formatQuantityNumber(quantity, "calculated")} ${unit ?? ""}`;
const summary: readonly PrintColumn<ScheduleProduct>[] = [
  { id: "product", header: "Product", cell: (row) => <>{productName(row)}{row.productCode ? <><br /><small>{row.productCode}</small></> : null}</> },
  { id: "raw", header: "Raw materials ($)", cell: (row) => usd(row.rawUsd), align: "right", width: "18%" },
  { id: "packaging", header: "Packaging ($)", cell: (row) => usd(row.packagingUsd), align: "right", width: "18%" },
  { id: "total", header: "Total cost ($)", cell: (row) => usd(row.totalUsd), align: "right", width: "18%" },
];
const materials: readonly PrintColumn<ProductLine>[] = [
  { id: "material", header: "Material", cell: (row) => <>{row.materialName}{row.materialCode ? <><br /><small>{row.materialCode}</small></> : null}</> },
  { id: "batch", header: "Batch no.", cell: (row) => row.batchNumber ?? "–", width: "14%" },
  { id: "used", header: "Used", cell: (row) => amount(row.usedQuantity, row.unit), align: "right", width: "12%" },
  { id: "returned", header: "Returned", cell: (row) => row.returnedQuantity ? amount(row.returnedQuantity, row.unit) : "–", align: "right", width: "11%" },
  { id: "net", header: "Net quantity", cell: (row) => amount(row.quantity, row.unit), align: "right", width: "12%" },
  { id: "price", header: "Cost price ($)", cell: (row) => row.unitCostUsd === null ? "Not costed" : unitUsd(row.unitCostUsd), align: "right", width: "11%" },
  { id: "total", header: "Total cost ($)", cell: (row) => row.totalUsd === null ? "–" : usd(row.totalUsd), align: "right", width: "12%" },
];
const topUps: readonly PrintColumn<ProductTopUp>[] = [
  { id: "material", header: "Material", cell: (row) => row.materialName },
  { id: "batch", header: "Batch no.", cell: (row) => row.batchNumber ?? "–", width: "16%" },
  { id: "invoice", header: "Supplier invoice", cell: (row) => row.invoiceCode, width: "18%" },
  { id: "used", header: "Already used", cell: (row) => amount(row.usedQuantity, row.unit), align: "right", width: "14%" },
  { id: "cost", header: "Cost ($)", cell: (row) => usd(row.usedUsd), align: "right", width: "14%" },
];
const right = { textAlign: "right" } as const;
const key = (_row: object, index: number) => String(index);

export function ProductSchedulePrint({ schedule, month, onClose }: { schedule: ProductSchedule; month: string; onClose: () => void }) {
  return <PrintPreviewDialog title={`Product Costing Schedule · ${month}`} landscape ready onClose={onClose}>
    <PrintHeader title="Product Costing Schedule" reference={month} />
    <PrintFacts facts={[{ label: "Materials used", value: dollars(schedule.totalUsd) }, { label: "Top-ups on material already used", value: schedule.topUps.length ? dollars(schedule.topUpUsd) : null }, { label: "Currency", value: "US dollars" }]} />
    {schedule.linesToCost ? <p className="print-note">{missingCosts(schedule.linesToCost)}</p> : null}
    <PrintTable caption="Products" columns={summary} rows={schedule.products} rowKey={key} empty="None."
      footer={<tr><td>Total</td><td style={right}>{usd(schedule.rawUsd)}</td><td style={right}>{usd(schedule.packagingUsd)}</td><td style={right}>{usd(schedule.totalUsd)}</td></tr>} />
    {schedule.products.map((product, index) => <PrintTable key={index} caption={[productName(product), batchesOf(product)].filter(Boolean).join(" · ")} columns={materials} rows={product.lines} rowKey={key} empty="None."
      footer={<tr><td colSpan={materials.length - 1}>Total</td><td style={right}>{usd(product.totalUsd)}</td></tr>} />)}
    {schedule.topUps.length ? <PrintTable caption="Top-ups on material already used" columns={topUps} rows={schedule.topUps} rowKey={key} empty="None."
      footer={<tr><td colSpan={topUps.length - 1}>Total</td><td style={right}>{usd(schedule.topUpUsd)}</td></tr>} /> : null}
    <PrintSignatures roles={["Prepared by", "Checked by"]} />
  </PrintPreviewDialog>;
}
