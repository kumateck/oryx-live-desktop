import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLazyLedgerStatementExportQuery } from "../api/ledger-api";
import { useStatementChoice } from "../hooks/use-statement-choice";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementBook } from "../lib/statement-export";
import { statementExportSchema, statementKind, statementViews } from "../lib/statements";

/** Takes the statement shown out as an Excel file. The server sends the figures and the words every copy carries, including who took it. */
export function StatementExportButton({ company }: { company: LedgerCompany }) {
  const permission = usePermissionAction(ledgerKeys.exportStatements);
  const { choice } = useStatementChoice(company);
  const [load] = useLazyLedgerStatementExportQuery();
  const [busy, setBusy] = useState(false);
  if (!permission.allowed) return null;
  const save = async () => {
    const denied = permission.check(); if (denied) { toast.error(denied); return; }
    const kind = statementViews.find((item) => item.view === choice.view)?.kind ?? statementKind.profitAndLoss;
    const period = kind === statementKind.profitAndLoss; const compared = kind !== statementKind.trialBalance && choice.compare !== "none";
    setBusy(true);
    try {
      const result = await load({ ...ledgerAudit.statements, companyId: company.id, kind, to: choice.to, ...(period ? { from: choice.from } : {}), ...(compared ? { compareTo: choice.compareTo, ...(period ? { compareFrom: choice.compareFrom } : {}) } : {}) });
      if (result.error) { toast.error(apiErrorMessage(result.error)); return; }
      const file = statementExportSchema.safeParse(result.data); const book = file.success ? statementBook(file.data) : null;
      if (!file.success || !book) { toast.error("The export could not be read."); return; }
      const { exportReportWorkbook } = await import("@/shared/reports/export-workbook");
      await exportReportWorkbook(book, file.data.exportedBy);
    } catch { toast.error("The spreadsheet could not be created. Try exporting again."); }
    finally { setBusy(false); }
  };
  return <Button size="sm" variant="outline" disabled={busy} onClick={() => void save()}>{busy ? <Spinner /> : <FileSpreadsheet />}{busy ? "Exporting…" : "Export Excel"}</Button>;
}
