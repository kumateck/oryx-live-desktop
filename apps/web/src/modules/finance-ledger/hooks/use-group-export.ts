import { useState } from "react";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLazyGroupExportQuery } from "../api/group-api";
import { groupBook, groupExportSchema } from "../lib/group-statements";
import { ledgerAudit, ledgerKeys } from "../lib/ledger";

/** Takes combined statements out as an Excel file. The server decides what this person may see in it, and sends the words every copy carries. */
export function useGroupExport(group: string) {
  const permission = usePermissionAction(ledgerKeys.exportGroupStatements); const [load] = useLazyGroupExportQuery(); const [busy, setBusy] = useState(false);
  const save = async (days: { from: string; to: string }, reportId: string | null) => {
    const denied = permission.check(); if (denied) { toast.error(denied); return; }
    setBusy(true);
    try {
      const result = await load({ ...ledgerAudit.groupStatements, groupId: group, from: days.from.slice(0, 10), to: days.to.slice(0, 10), ...(reportId ? { reportId } : {}) });
      if (result.error) { toast.error(apiErrorMessage(result.error)); return; }
      const file = groupExportSchema.safeParse(result.data); if (!file.success) { toast.error("The export could not be read."); return; }
      const { exportReportWorkbook } = await import("@/shared/reports/export-workbook");
      await exportReportWorkbook(groupBook(file.data), file.data.exportedBy);
    } catch { toast.error("The spreadsheet could not be created. Try exporting again."); }
    finally { setBusy(false); }
  };
  return { allowed: permission.allowed, busy, save };
}
