import { useMemo } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useAccess } from "@/shared/auth/use-access";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { receiptFile } from "../components/cost-lines";
import { ownExpensesAccess } from "../lib/access";
import type { CostFormValues, CostKind } from "../lib/expense-forms";
import { expenseKind, expenseStatus, moneyText, type ExpenseChoices } from "../lib/expenses";
import { ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { useCashBoxes, useEmployeeLoader, useMemoLoader, useSupplierLoader } from "./use-expense-choices";
import { useExpenseDocuments } from "./use-expense-documents";

/** The facts above the list of costs. What is offered follows what the person may see. */
export function useCostFields({ company, kind, form, choices, editing }: { company: LedgerCompany; kind: CostKind; form: UseFormReturn<CostFormValues>; choices: ExpenseChoices; editing: boolean }) {
  const { has, allows } = useAccess(); const claim = kind === expenseKind.claim; const bill = kind === expenseKind.bill;
  const person = form.watch("person"); const memo = form.watch("memo"); const date = form.watch("date"); const kept = form.watch("kept"); const file = form.watch("file");
  const others = has(ledgerKeys.enterForOthers); const uploads = has(ledgerKeys.uploadReceipt);
  const employees = useEmployeeLoader(company); const suppliers = useSupplierLoader(company); const memos = useMemoLoader(company);
  const { boxes, problem } = useCashBoxes(company, kind !== expenseKind.voucher);
  // One's own advances come from one's own expenses. Those of another person need the key that shows all advances.
  const mine = claim && !person && allows(ownExpensesAccess); const theirs = claim && person !== null && has(ledgerKeys.viewAdvances);
  const advances = useExpenseDocuments(company, theirs ? "staff-advances" : "my-expenses", { page: 1, pageSize: 100, status: expenseStatus.approved, about: theirs ? person.value : null, skip: !mine && !theirs });
  const open = useMemo(() => advances.rows.filter((item) => item.kind === expenseKind.advance && item.paidOn && item.open).map((item) => { const currency = item.totals[0]?.currency; return { value: item.id, label: `${item.number}, ${currency ? moneyText(item.open ?? 0, currency) : item.open} left` }; }), [advances.rows]);
  const today = new Date();
  const fields: WizardField<CostFormValues>[] = [
    { type: InputTypes.TEXT, name: "title", label: "What it is for", required: true, className: "md:col-span-2" },
    ...(claim && others ? [{ type: InputTypes.SELECT, name: "person", label: "Claim of", mode: "single", source: "async", loadOptions: employees, placeholder: choices.me ? `Me, ${choices.me.name ?? ""}` : "Choose the employee", disabled: editing } as const] : []),
    ...(claim && (open.length || form.getValues("advance")) ? [{ type: InputTypes.SELECT, name: "advance", label: "Paid from an advance", mode: "single", source: "sync", options: open, placeholder: "No, from own money" } as const] : []),
    ...(kind === expenseKind.voucher ? [{ type: InputTypes.SELECT, name: "box", label: "Petty cash box", required: true, mode: "single", source: "sync", options: boxes.filter((item) => !item.isClosed).map((item) => ({ value: item.id, label: `${item.name}, ${moneyText(item.inBox, item.currency)} in it` })), placeholder: "Choose a box" } as const,
      { type: InputTypes.DATE, name: "date", label: "Paid on", required: true, maxDate: today } as const] : []),
    ...(bill ? [...(memo ? [] : [{ type: InputTypes.SELECT, name: "supplier", label: "Supplier", required: true, mode: "single", source: "async", loadOptions: suppliers, placeholder: "Choose a supplier" } as const]),
      { type: InputTypes.SELECT, name: "memo", label: "Service memo", mode: "single", source: "async", loadOptions: memos, placeholder: "None", description: "Gives the supplier and the agreed price." } as const,
      { type: InputTypes.TEXT, name: "document", label: "Number on the bill", required: true } as const, { type: InputTypes.DATE, name: "date", label: "Date of the bill", required: true, maxDate: today } as const,
      { type: InputTypes.DATE, name: "dueDate", label: "Due", placeholder: "By the supplier's payment days", ...(date ? { minDate: date } : {}) } as const,
      { type: InputTypes.SELECT, name: "currency", label: "Currency", required: true, mode: "single", source: "sync", searchable: true, options: choices.currencies.map((item) => ({ value: item.id, label: item.name ?? "" })), placeholder: "Choose a currency" } as const,
      ...(uploads ? [{ type: InputTypes.UPLOAD, mode: "single", name: "file", label: "Copy of the bill", ...receiptFile, className: "md:col-span-2", persisted: kept && !file ? [kept] : [], onPersistedChange: () => form.setValue("kept", null) } as const] : [])] : []),
  ];
  return { fields, problem: problem ?? advances.problem };
}
