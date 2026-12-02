import { CalendarDays, ClipboardCheck, History, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { dataTableColumns } from "@/shared/datatable";
import { formatDateTime, formatMonthYear } from "@/shared/format/dates";
import { issuedBmrPermissions } from "../lib/access";
import type { IssuedBmr } from "../schemas/issued-bmr";

export type IssuedBmrAction = { kind: "number" | "dates" | "history" | "review"; row: IssuedBmr };
const column = dataTableColumns<IssuedBmr>();

export function issuedBmrColumns(writeDepartment: string | null, setAction: (action: IssuedBmrAction) => void) {
  return column.columns([
    column.accessor("batchNumber", { header: "Batch number", size: 150 }),
    column.accessor("productName", { header: "Product", cell: ({ row }) => <div><div className="break-words font-medium">{row.original.productName}</div><div className="text-xs text-muted-foreground">{row.original.productCode}</div></div> }),
    column.accessor("departmentName", { header: "Department", size: 150 }),
    column.accessor("scheduleCode", { header: "Schedule", size: 130 }),
    column.accessor("manufacturingDate", { header: "Manufactured", size: 130, cell: ({ row }) => formatMonthYear(row.original.manufacturingDate) ?? "Not set" }),
    column.accessor("expiryDate", { header: "Expires", size: 130, cell: ({ row }) => formatMonthYear(row.original.expiryDate) ?? "Not set" }),
    column.accessor("issuedAt", { header: "Issued", size: 150, cell: ({ row }) => formatDateTime(row.original.issuedAt) ?? "–" }),
    column.display({ id: "state", header: "Revisions", size: 150, cell: ({ row }) => row.original.isRetired ? <Badge variant="outline">Retired</Badge>
      : row.original.pendingRevisions ? <Badge variant="outline">Pending approval</Badge> : "–" }),
    column.display({ id: "actions", header: TableMenuHeader, size: 56, enableHiding: false, cell: ({ row }) => {
      const writable = !row.original.isRetired && (!writeDepartment || row.original.departmentName === writeDepartment);
      return <TableMenu label={`Actions for ${row.original.batchNumber}`} items={[
      writable && { id: "correct", label: "Correct batch number", icon: Pencil, require: issuedBmrPermissions.correct, onSelect: () => setAction({ kind: "number", row: row.original }) },
      writable && row.original.pendingRevisions === 0 && { id: "revise", label: "Request date revision", icon: CalendarDays, require: issuedBmrPermissions.revise, onSelect: () => setAction({ kind: "dates", row: row.original }) },
      writable && row.original.pendingRevisions > 0 && { id: "review", label: "Review date revision", icon: ClipboardCheck, require: issuedBmrPermissions.approve, onSelect: () => setAction({ kind: "review", row: row.original }) },
      { id: "history", label: "History and revisions", icon: History, require: issuedBmrPermissions.view, onSelect: () => setAction({ kind: "history", row: row.original }) },
      ]} />;
    } }),
  ]);
}
