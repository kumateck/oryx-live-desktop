import { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLazyBudgetExportQuery } from "../api/budget-api";
import { budgetBook } from "../lib/budget-file";
import { budgetExportSchema } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** Takes a budget out as a sheet that can be changed and loaded into a draft. */
export function BudgetExportButton({ company, id }: { company: LedgerCompany; id: string }) {
  const permission = usePermissionAction(ledgerKeys.exportBudget); const [load] = useLazyBudgetExportQuery(); const [busy, setBusy] = useState(false);
  if (!permission.allowed) return null;
  const save = async () => {
    const denied = permission.check(); if (denied) { toast.error(denied); return; }
    setBusy(true);
    try {
      const result = await load({ ...ledgerAudit.budgets, companyId: company.id, id }); if (result.error) { toast.error(apiErrorMessage(result.error)); return; }
      const file = budgetExportSchema.safeParse(result.data); if (!file.success) { toast.error("The export could not be read."); return; }
      const { exportReportWorkbook } = await import("@/shared/reports/export-workbook"); await exportReportWorkbook(budgetBook(file.data, company), file.data.exportedBy);
    } catch { toast.error("The sheet could not be created. Try again."); } finally { setBusy(false); }
  };
  return <Button size="sm" variant="outline" disabled={busy} onClick={() => void save()}>{busy ? <Spinner /> : <FileSpreadsheet />}Download sheet</Button>;
}
