import { Copy, Eye, Pause, Pencil, Play, Trash2 } from "lucide-react";
import { TableMenu } from "@/shared/actions";
import { editPermission, editQuotationPath, quotationActions, quotationPath, quotationPermissions, type QuotationStatus } from "../lib/quotations";
import type { QuotationDialog } from "./quotation-dialogs";

/** A quotation's actions: Edit, Copy / Duplicate to draft, Delete (drafts), and Hold or Release. */
export function QuotationMenu({ id, code, status, onDialog }: { id: string; code: string; status: QuotationStatus; onDialog: (dialog: QuotationDialog) => void }) {
  const can = quotationActions(status);
  return <TableMenu label={`Actions for ${code}`} items={[
    { id: "open", label: "View", icon: Eye, to: quotationPath(id), require: quotationPermissions.view },
    can.edit && { id: "edit", label: "Edit Quotation", icon: Pencil, to: editQuotationPath(id), require: editPermission(status) },
    can.copy && { id: "copy", label: "Copy / Duplicate to draft", icon: Copy, require: quotationPermissions.create, onSelect: () => onDialog({ kind: "copy", id, code }) },
    can.hold && { id: "hold", label: "Hold", icon: Pause, separated: true, require: quotationPermissions.hold, onSelect: () => onDialog({ kind: "hold", id, code }) },
    can.release && { id: "release", label: "Release", icon: Play, separated: true, require: quotationPermissions.hold, onSelect: () => onDialog({ kind: "release", id, code }) },
    can.remove && { id: "remove", label: "Delete", icon: Trash2, destructive: true, separated: true, require: quotationPermissions.remove, onSelect: () => onDialog({ kind: "remove", id, code }) },
  ]} />;
}
