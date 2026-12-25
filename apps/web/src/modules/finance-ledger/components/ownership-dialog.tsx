import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateOwnershipMutation } from "../api/group-api";
import { ownershipFormSchema, shareText, type FinanceGroup, type OwnershipFormValues } from "../lib/groups";
import { currencyName, dateText, ledgerAudit, ledgerKeys } from "../lib/ledger";

/** A bought, larger, smaller or sold share, from a day on. */
export function OwnershipDialog({ group, onClose }: { group: FinanceGroup; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createOwnership); const [create, creating] = useCreateOwnershipMutation(); const [message, setMessage] = useState("");
  const form = useForm<OwnershipFormValues>({ resolver: zodResolver(ownershipFormSchema), defaultValues: { company: null, date: null, share: Number.NaN, price: Number.NaN, postInBooks: true, reason: "" } });
  const members = group.companies.filter((item) => item.companyId && !item.isParent); const parent = group.companies.find((item) => item.isParent)?.ledgerCurrency; const [chosen, share] = form.watch(["company", "share"]);
  const now = members.find((item) => item.companyId === chosen?.value)?.share ?? null;
  const fields: WizardField<OwnershipFormValues>[] = [
    { type: InputTypes.SELECT, name: "company", label: "Company", mode: "single", source: "sync", options: members.map((item) => ({ value: item.companyId ?? "", label: item.name })), required: true, description: chosen ? `Now: ${shareText(now)}` : "Add the company to the group first." },
    { type: InputTypes.DATE, name: "date", label: "From the start of", required: true }, { type: InputTypes.NUMBER, name: "share", label: "Share owned, in percent", min: 0, max: 100, required: true, description: "More than 50, or 0 when it is sold." },
    { type: InputTypes.NUMBER, name: "price", label: `Paid or received${parent ? `, in ${currencyName(parent)}` : ""}`, min: 0, required: true }, { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, className: "md:col-span-2" },
    { type: InputTypes.SWITCH, name: "postInBooks", label: "Post it in the books of the parent", className: "md:col-span-2", description: "Switch this off only when the books already hold the purchase, for example in the opening balances." }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.company || !values.date) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.groups, groupId: group.id, domainEntitiesFinanceLedgerCreateFinanceOwnershipChangeRequest: { companyId: values.company.value, date: dateText(values.date), share: values.share, price: values.price, postInBooks: values.postInBooks, reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Share sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New share" description="Another person approves it. After that it never changes, so earlier reports stay as they are." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={share === 0 ? <p className="rounded-md bg-muted p-2 text-sm">The company leaves the group on that day. Its results count until the day before.</p> : null} />;
}
