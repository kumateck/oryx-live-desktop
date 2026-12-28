import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCashBoxes } from "../hooks/use-expense-choices";
import { useCreateExpense } from "../hooks/use-expense-steps";
import { cashFormSchema, type CashFormValues } from "../lib/expense-forms";
import { expenseKind, kindInfo, moneyText, type CashBox, type ExpenseDetail } from "../lib/expenses";
import { dateText, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";

type CashKind = typeof expenseKind.advanceReturn | typeof expenseKind.topUp | typeof expenseKind.banking | typeof expenseKind.count;
const words: Readonly<Record<CashKind, { title: string; description: string; amount: string; submit: string }>> = {
  2: { title: "Money given back", description: "What the person gives back of an advance. Another person approves it.", amount: "Amount given back", submit: "Send for approval" },
  4: { title: "Top up the box", description: "Cash from the bank into the box, up to its fixed amount. Another person approves it.", amount: "Amount to add", submit: "Send for approval" },
  5: { title: "Take cash to the bank", description: "Cash out of the box into the bank. Another person approves it.", amount: "Amount to take out", submit: "Send for approval" },
  6: { title: "Count the box", description: "Enter what you counted. If it is not what the box should hold, another person decides about the difference.", amount: "Cash counted", submit: "Save the count" },
};

/** One movement or count of cash. It is about a petty cash box, or about an advance whose rest comes back. */
export function CashDialog({ company, kind, box = null, advance = null, onClose }: { company: LedgerCompany; kind: CashKind; box?: CashBox | null; advance?: ExpenseDetail | null; onClose: () => void }) {
  const permission = usePermissionAction(kindInfo(kind).create); const { has } = useAccess(); const create = useCreateExpense(company); const text = words[kind];
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const currency = box?.currency ?? advance?.totals[0]?.currency ?? company.ledgerCurrency;
  const { boxes } = useCashBoxes(company, !advance || !has(ledgerKeys.viewPettyCash));
  const options = boxes.filter((item) => !item.isClosed && item.currency.id === currency.id).map((item) => ({ value: item.id, label: item.name }));
  const room = box && kind === expenseKind.topUp ? Math.max(0, Number((box.fixedAmount - box.inBox).toFixed(2))) : null;
  const form = useForm<CashFormValues>({ resolver: zodResolver(cashFormSchema(kind)), defaultValues: { date: new Date(), amount: kind === expenseKind.advanceReturn ? advance?.open ?? null : room || null, box: null } });
  const fields: WizardField<CashFormValues>[] = [
    // A count is always of today, because only now is it known what the box should hold.
    ...(kind === expenseKind.count ? [] : [{ type: InputTypes.DATE, name: "date", label: "Day", required: true, maxDate: new Date(), ...(advance?.paidOn ? { minDate: localDay(advance.paidOn) } : {}) } as const]),
    { type: InputTypes.NUMBER, name: "amount", label: `${text.amount} (${currency.symbol ?? currency.name ?? ""})`, required: true, min: 0, step: 0.01 },
    ...(advance && options.length ? [{ type: InputTypes.SELECT, name: "box", label: "Goes to", mode: "single", source: "sync", options, placeholder: "The bank" } as const] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setBusy(true); setMessage("");
    const result = await create(kind, { requestId, amount: values.amount, ...(kind === expenseKind.count ? {} : { date: dateText(values.date) }), boxId: box?.id ?? values.box?.value ?? null, advanceId: advance?.id ?? null });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(kind !== expenseKind.count ? "Sent for approval" : values.amount === box?.inBox ? "The count is right" : "The count is saved. Another person decides about the difference."); onClose();
  });
  const known = box ? kind === expenseKind.count ? null : `${box.name} should hold ${moneyText(box.inBox, box.currency)}${kind === expenseKind.topUp ? ` of ${moneyText(box.fixedAmount, box.currency)}` : ""}.` : advance ? `${moneyText(advance.open ?? 0, currency)} of ${advance.number} is left.` : null;
  return <FormDialog allowed={permission.allowed} title={box ? `${text.title}: ${box.name}` : text.title} description={text.description} form={form} fields={fields} submitLabel={text.submit} busy={busy} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={known ? <p className="text-sm text-muted-foreground">{known}</p> : null} />;
}
