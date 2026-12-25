import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useExpenseAccounts } from "../hooks/use-expense-choices";
import { useCreateExpense } from "../hooks/use-expense-steps";
import { newTreatmentAccess } from "../lib/access";
import { endFormSchema, type EndFormValues } from "../lib/expense-forms";
import { expenseKind, moneyText, type FinanceProject, type PrepaidCost } from "../lib/expenses";
import { dateText, ledgerKeys, type LedgerCompany } from "../lib/ledger";

type EndProps = { company: LedgerCompany; onClose: () => void } & ({ kind: typeof expenseKind.prepaidEnd; prepaid: PrepaidCost } | { kind: typeof expenseKind.capitalise | typeof expenseKind.finish; project: FinanceProject });
const isAsset = (type: number) => type === 0;

/** Decides what happens to costs: a prepaid cost ends early, a project's costs become an asset from a day on, or a project ends. */
function EndForm({ accounts, problem, ...props }: EndProps & { accounts: ReturnType<typeof useExpenseAccounts>["accounts"]; problem: string | null }) {
  const { company, onClose } = props; const prepaid = props.kind === expenseKind.prepaidEnd; const capitalise = props.kind === expenseKind.capitalise;
  const permission = usePermissionAction(prepaid ? ledgerKeys.createPrepaidEnd : newTreatmentAccess); const create = useCreateExpense(company);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const capital = props.kind === expenseKind.prepaidEnd ? 0 : props.project.capital; const asks = capitalise || capital !== 0;
  const form = useForm<EndFormValues>({ resolver: zodResolver(endFormSchema(asks, capitalise ? "Say why these costs make an asset" : "Give the reason")), defaultValues: { date: new Date(), title: "", account: null } });
  const options = accounts.filter((item) => isAsset(item.type) || (!capitalise && item.type === 4)).map((item) => ({ value: item.id, label: item.name }));
  const fields: WizardField<EndFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: capitalise ? "From" : "Day", required: true, ...(capitalise ? {} : { maxDate: new Date() }), ...(capitalise ? { description: "Costs from this day on. Earlier costs stay expenses." } : {}) },
    ...(asks ? [{ type: InputTypes.SELECT, name: "account", label: capitalise ? "Asset account" : "Move its asset costs to", required: true, mode: "single", source: "sync", searchable: true, options, placeholder: "Choose an account" } as const] : []),
    { type: InputTypes.TEXTAREA, name: "title", label: capitalise ? "Why these costs make an asset" : "Reason", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setBusy(true); setMessage("");
    const result = await create(props.kind, { requestId, date: dateText(values.date), title: values.title, accountId: asks ? values.account?.value ?? null : null, ...(props.kind === expenseKind.prepaidEnd ? { prepaidId: props.prepaid.id } : { projectId: props.project.id }) });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Sent for approval"); onClose();
  });
  const name = props.kind === expenseKind.prepaidEnd ? props.prepaid.name ?? "prepaid cost" : `${props.project.code} ${props.project.name}`;
  const text = props.kind === expenseKind.prepaidEnd ? { title: `End ${name}`, description: `The ${moneyText(props.prepaid.left, company.ledgerCurrency)} not used yet becomes a cost of that day. Another person approves it.` }
    : capitalise ? { title: `Make the costs of ${name} an asset`, description: "From the day on, costs of this project go to the asset account, except types that are never part of an asset. Another person approves it." }
      : { title: `End ${name}`, description: capital ? `No more costs can be booked to it. Its ${moneyText(capital, company.ledgerCurrency)} on the asset account moves to the finished asset, or to a cost if the project failed.` : "No more costs can be booked to it. Another person approves it." };
  return <FormDialog allowed={permission.allowed} {...text} form={form} fields={fields} columns="" submitLabel="Send for approval" busy={busy} message={message || (problem ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** The accounts come from the expense setup, so they are asked only for a project. */
function ProjectEnd(props: Extract<EndProps, { project: FinanceProject }>) {
  const { accounts, problem } = useExpenseAccounts(props.company);
  return <EndForm {...props} accounts={accounts} problem={problem} />;
}
export function EndDialog(props: EndProps) { return props.kind === expenseKind.prepaidEnd ? <EndForm {...props} accounts={[]} problem={null} /> : <ProjectEnd {...props} />; }
