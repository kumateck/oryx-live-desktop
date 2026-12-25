import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { usePostBankCostMutation } from "../api/bank-api";
import { useCostCentres } from "../hooks/use-cost-centres";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** Posts a charge or interest from the line of the bank that shows it. The cost centre is asked only when the company has some. */
export function BankCostDialog({ company, lineId, title, detail, kind, onClose }: { company: LedgerCompany; lineId: string; title: string; detail: string; kind: 0 | 1 | 2; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.postBankCost); const [post, posting] = usePostBankCostMutation(); const centres = useCostCentres(company); const [message, setMessage] = useState("");
  const form = useForm<{ centre: SelectOption | null }>({ defaultValues: { centre: null } });
  const submit = form.handleSubmit(async ({ centre }) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await post({ ...ledgerAudit.bank, companyId: company.id, id: lineId, domainEntitiesFinanceLedgerPostFinanceBankCostRequest: { kind, costCentreId: centre?.value ?? null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Posted and matched"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={title} description={`${detail}. It is posted to the ledger on that day and matched with this line.`} form={form} columns="" submitLabel="Post" busy={posting.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    fields={centres.length ? [{ type: InputTypes.SELECT, name: "centre", label: "Cost centre", mode: "single", source: "sync", searchable: true, options: centres, placeholder: "None" }] : []} />;
}
