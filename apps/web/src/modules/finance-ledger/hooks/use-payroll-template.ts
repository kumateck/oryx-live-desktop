import { useState } from "react";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLazyPayrollTemplateQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { fileBytes, templateSchema } from "../lib/payroll";

/** Saves the empty sheet, which holds the company's own departments and pay item codes. */
export function usePayrollTemplate(company: LedgerCompany) {
  const permission = usePermissionAction(ledgerKeys.uploadPayrollSheet); const [load] = useLazyPayrollTemplateQuery(); const [busy, setBusy] = useState(false);
  const save = async () => {
    const denied = permission.check(); if (denied) { toast.error(denied); return; }
    setBusy(true);
    try {
      const result = await load({ ...ledgerAudit.payroll, companyId: company.id });
      if (result.error) { toast.error(apiErrorMessage(result.error)); return; }
      const file = templateSchema.safeParse(result.data); if (!file.success) { toast.error("The template could not be read."); return; }
      const url = URL.createObjectURL(new Blob([fileBytes(file.data.content)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const link = document.createElement("a"); link.href = url; link.download = file.data.fileName; document.body.append(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } finally { setBusy(false); }
  };
  return { save, busy };
}
