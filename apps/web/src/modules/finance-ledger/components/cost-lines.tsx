import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { costTotals, emptyCost, mostDays, type CostFormValues, type CostKind } from "../lib/expense-forms";
import { allowancesOf, expenseKind, levelLabel, moneyText, type ExpenseChoices } from "../lib/expenses";
import { ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** Photos and PDFs, as the server takes them. */
export const receiptFile = { accept: ".pdf,.jpg,.jpeg,.png,.webp,.heic", maxSizeBytes: 10 * 1024 * 1024 } as const;

interface LinesProps { company: LedgerCompany; kind: CostKind; form: UseFormReturn<CostFormValues>; choices: ExpenseChoices; currencies: readonly SelectOption[] }

function CostLine({ kind, form, choices, currencies, index, onRemove }: LinesProps & { index: number; onRemove: (() => void) | null }) {
  const line = form.watch(`lines.${index}`); const uploads = usePermissionAction(ledgerKeys.uploadReceipt).allowed; const today = new Date();
  const allowance = line.allowance ? choices.allowances.find((item) => item.id === line.allowance?.value) : undefined; const trip = Boolean(line.allowance);
  // One's own claim offers the amounts for one's own staff level. For another person the server takes the amount of theirs.
  const another = form.watch("person") !== null; const offered = another ? choices.allowances : allowancesOf(choices.allowances, choices.myLevel);
  const at = <const TName extends string>(name: TName) => `lines.${index}.${name}` as const;
  const fields: WizardField<CostFormValues>[] = [
    { type: InputTypes.DATE, name: at("date"), label: trip ? "First day" : "Date of the cost", required: true, maxDate: today },
    { type: InputTypes.SELECT, name: at("category"), label: "Type of expense", required: true, mode: "single", source: "sync", searchable: true, options: choices.categories.map((item) => ({ value: item.id, label: item.name })), placeholder: "Choose a type" },
    { type: InputTypes.TEXT, name: at("description"), label: "What it was", required: true, className: "lg:col-span-2" },
    ...(kind === expenseKind.claim && offered.length ? [{ type: InputTypes.SELECT, name: at("allowance"), label: "Travel allowance", mode: "single", source: "sync", options: offered.map((item) => ({ value: item.id, label: `${item.place}${another && item.level !== null ? `, ${levelLabel(item.level)}` : ""}, ${moneyText(item.dailyAmount, item.currency)} a day` })), ...(another ? { description: "The amount for the staff level of this person counts." } : {}), placeholder: "None, a cost with a receipt" } as const] : []),
    ...(trip ? [{ type: InputTypes.DATE, name: at("toDate"), label: "Last day", maxDate: today, ...(line.date ? { minDate: line.date } : {}) } as const,
      { type: InputTypes.NUMBER, name: at("days"), label: "Days", min: 0.5, step: 0.5, placeholder: line.date ? String(mostDays(line.date, line.toDate ?? line.date)) : "Every day of the trip", description: "Leave it empty to count every day." } as const]
      : [...(kind === expenseKind.claim ? [{ type: InputTypes.SELECT, name: at("currency"), label: "Currency", required: true, mode: "single", source: "sync", searchable: true, options: currencies, placeholder: "Choose a currency" } as const] : []),
        { type: InputTypes.NUMBER, name: at("amount"), label: "Amount", required: true, min: 0, step: 0.01 } as const,
        ...(kind === expenseKind.bill ? [{ type: InputTypes.NUMBER, name: at("months"), label: "Spread over months", min: 2, max: choices.mostSpreadMonths, step: 1, description: "Only for a cost paid ahead, such as a year of insurance." } as const, ...(line.months ? [{ type: InputTypes.MONTH, name: at("firstMonth"), label: "First month", placeholder: "The month of the bill" } as const] : [])]
          : [{ type: InputTypes.TEXT, name: at("merchant"), label: "Shop or person paid" } as const, { type: InputTypes.TEXT, name: at("receiptNumber"), label: "Receipt number" } as const])]),
    ...(choices.projects.length ? [{ type: InputTypes.SELECT, name: at("project"), label: "Project", mode: "single", source: "sync", searchable: true, options: choices.projects.map((item) => ({ value: item.id, label: item.name ?? "" })), placeholder: "None" } as const] : []),
    ...(choices.costCentres.length ? [{ type: InputTypes.SELECT, name: at("centre"), label: "Cost centre", mode: "single", source: "sync", searchable: true, options: choices.costCentres.map((item) => ({ value: item.id, label: item.name ?? "" })), placeholder: "Of the person's department" } as const] : []),
    ...(trip || kind === expenseKind.bill ? [] : [...(uploads || line.kept ? [{ type: InputTypes.UPLOAD, mode: "single", name: at("file"), label: "Receipt", ...receiptFile, disabled: !uploads, className: "lg:col-span-2", description: "A photo or a PDF, up to 10 MB.",
      persisted: line.kept && !line.file ? [line.kept] : [], onPersistedChange: () => form.setValue(`lines.${index}.kept`, null, { shouldDirty: true }) } as const] : []),
      ...(line.file || line.kept ? [] : [{ type: InputTypes.TEXTAREA, name: at("noReceiptReason"), label: "Why there is no receipt", rows: 2, className: "lg:col-span-2" } as const])]),
  ];
  return <section aria-label={`Cost ${index + 1}`} className="rounded-lg border bg-card p-4">
    <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-sm font-medium">Cost {index + 1}{allowance ? <span className="font-normal text-muted-foreground"> · {allowance.isTaxed ? "taxed through payroll" : "no receipt needed"}</span> : null}</h3>
      {onRemove ? <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove cost ${index + 1}`} onClick={onRemove}><Trash2 /></Button> : null}</div>
    <FormWizard form={form} fields={fields} className="md:grid-cols-2 lg:grid-cols-4" />
  </section>;
}

/** The costs of a claim, a petty cash payment or a bill. The server works out allowances and converts currencies. */
export function CostLines(props: LinesProps) {
  const { kind, form, choices, company } = props; const lines = useFieldArray({ control: form.control, name: "lines", keyName: "rowId" }); const values = form.watch(); const problem = form.formState.errors.lines;
  const totals = costTotals(kind, values, choices); const one = kind === expenseKind.claim ? null : kind === expenseKind.bill ? values.currency?.value ?? null : null;
  const name = (id: string) => choices.currencies.find((item) => item.id === (id || one)) ?? null;
  const last = values.lines.at(-1); const start = kind === expenseKind.claim ? last?.currency ?? { value: company.ledgerCurrency.id, label: company.ledgerCurrency.name ?? "" } : null;
  return <div className="space-y-3">
    {lines.fields.map((row, index) => <CostLine key={row.rowId} {...props} index={index} onRemove={lines.fields.length > 1 ? () => lines.remove(index) : null} />)}
    {problem?.message ?? problem?.root?.message ? <p role="alert" className="text-sm text-destructive">{problem?.message ?? problem?.root?.message}</p> : null}
    <div className="flex flex-wrap items-center justify-between gap-2"><Button type="button" size="sm" variant="outline" onClick={() => lines.append(emptyCost(start, last?.date ?? null))}><Plus />Add cost</Button>
      <p role="status" className="text-sm">{totals.length ? <>Total <strong>{totals.map((item) => { const currency = name(item.currencyId); return currency ? moneyText(item.amount, currency) : item.amount.toLocaleString("en-US", { minimumFractionDigits: 2 }); }).join(" + ")}</strong></> : "Enter the amounts"}</p></div>
  </div>;
}
