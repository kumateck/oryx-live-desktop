import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useAddUsualExpenseTypesMutation, useCreateExpenseTypeMutation, useEditExpenseTypeMutation } from "../api/ledger-api";
import { useExpenseAccounts, useExpenseTypes } from "../hooks/use-expense-choices";
import { typeFormSchema, type TypeFormValues } from "../lib/expense-forms";
import type { ExpenseType } from "../lib/expenses";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

const column = dataTableColumns<ExpenseType>();
const isExpense = (type: number) => type === 4;

function TypeDialog({ company, type, onClose }: { company: LedgerCompany; type: ExpenseType | null; onClose: () => void }) {
  const permission = usePermissionAction(type ? ledgerKeys.editExpenseType : ledgerKeys.createExpenseType); const { accounts, problem } = useExpenseAccounts(company);
  const [create, creating] = useCreateExpenseTypeMutation(); const [edit, editing] = useEditExpenseTypeMutation(); const [message, setMessage] = useState("");
  const form = useForm<TypeFormValues>({ resolver: zodResolver(typeFormSchema), defaultValues: { name: type?.name ?? "", account: type ? { value: type.accountId, label: type.account ?? "" } : null, neverCapitalise: type?.neverCapitalise ?? false, isClosed: type?.isClosed ?? false } });
  const fields: WizardField<TypeFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "account", label: "Expense account", required: true, mode: "single", source: "sync", searchable: true, options: accounts.filter((item) => isExpense(item.type)).map((item) => ({ value: item.id, label: item.name })), placeholder: "Choose an account" },
    { type: InputTypes.SWITCH, name: "neverCapitalise", label: "Never part of an asset", description: "Such as training. It stays an expense even in a project whose costs make an asset. Confirm validation and test costs with your accountant." },
    ...(type ? [{ type: InputTypes.SWITCH, name: "isClosed", label: "Closed", description: "Nobody can choose it any more." } as const] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const base = { ...ledgerAudit.expenseSetup, companyId: company.id }; const { account, ...rest } = values; const body = { ...rest, accountId: account?.value ?? "", version: type?.version ?? 0 };
    const result = type ? await edit({ ...base, id: type.id, domainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest: body }) : await create({ ...base, domainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest: body });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(type ? "Type saved" : "Type added"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={type ? `Edit ${type.name}` : "New type of expense"} description="People choose a type; the type decides the account. Its limits are under Rules." form={form} fields={fields} submitLabel="Save" busy={creating.isLoading || editing.isLoading}
    message={message || (problem ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** The types people choose from when they enter a cost. */
export function ExpenseTypes({ company }: { company: LedgerCompany }) {
  const [step, setStep] = useState<{ type: ExpenseType | null } | "usual" | null>(null); const [addUsual] = useAddUsualExpenseTypesMutation(); const symbol = company.ledgerCurrency.symbol;
  const { query, types, problem } = useExpenseTypes(company);
  const columns = useMemo(() => {
    const limit = (name: "itemLimit" | "monthLimit", header: string) => column.accessor((row) => row[name] ?? 0, { id: name, header: () => <div className="text-right">{header}</div>, size: 140, cell: ({ row }) => <div className="text-right tabular-nums">{row.original[name] === null ? "No limit" : formatMoney(row.original[name], symbol)}</div> });
    return column.columns([
      column.accessor("name", { header: "Type", size: 260, cell: ({ row: { original: type } }) => <span className="whitespace-normal break-words">{type.name}{type.isClosed ? <Badge variant="outline" className="ml-2">Closed</Badge> : null}{type.neverCapitalise ? <span className="block text-xs text-muted-foreground">Never part of an asset</span> : null}</span> }),
      column.accessor((row) => row.account ?? "", { id: "account", header: "Account", size: 270, cell: ({ row }) => <span className="whitespace-normal break-words">{row.original.account}</span> }), limit("itemLimit", "One cost"), limit("monthLimit", "A month"),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: type } }) => <TableMenu label={`Actions for ${type.name}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editExpenseType, onSelect: () => setStep({ type }) }]} /> }),
    ]);
  }, [symbol]);
  return <>
    <PermissionGuard require={ledgerKeys.createExpenseType}><div className="flex flex-wrap justify-end gap-2"><Button size="sm" variant="outline" onClick={() => setStep("usual")}><Sparkles />Add the usual types</Button><Button size="sm" onClick={() => setStep({ type: null })}><Plus />New type</Button></div></PermissionGuard>
    <ClientDataTable label="Types of expense" columns={columns} rows={types} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={problem} emptyTitle="No types of expense yet" />
    {step === "usual" ? <ConfirmActionDialog title="Add the usual types?" description="Adds common types, such as travel, repairs and validation, each on the account ORYX suggests. Types you already have stay as they are. You can change every one afterwards." confirmLabel="Add them" busyLabel="Adding…" destructive={false} require={ledgerKeys.createExpenseType} onClose={() => setStep(null)} onConfirm={async () => {
      const result = await addUsual({ ...ledgerAudit.expenseSetup, companyId: company.id }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Usual types added"); return null;
    }} /> : step ? <TypeDialog company={company} type={step.type} onClose={() => setStep(null)} /> : null}
  </>;
}
