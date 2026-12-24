import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard } from "@/shared/forms/form-wizard";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useAddExpenseReceiptMutation } from "../api/expense-receipts-api";
import { useEditExpenseClaimMutation } from "../api/ledger-api";
import { useCostFields } from "../hooks/use-cost-fields";
import { useExpenseChoices } from "../hooks/use-expense-choices";
import { useExpenseDocument } from "../hooks/use-expense-documents";
import { useCreateExpense } from "../hooks/use-expense-steps";
import { documentPath, seenIn } from "../lib/expense-books";
import { costFormSchema, costRequest, costValues, emptyCost, type CostFormValues, type CostKind } from "../lib/expense-forms";
import { expenseKind, expenseStatus, kindInfo, type ExpenseChoices, type ExpenseDetail } from "../lib/expenses";
import { ledgerAudit, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { CostLines } from "./cost-lines";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

interface CostFormProps { company: LedgerCompany; kind: CostKind; choices: ExpenseChoices; draft: ExpenseDetail | null }

function CostForm({ company, kind, choices, draft }: CostFormProps) {
  const navigate = useNavigate(); const { allows, has } = useAccess(); const claim = kind === expenseKind.claim;
  const permission = usePermissionAction(draft ? ledgerKeys.editClaim : kindInfo(kind).create); const uploads = usePermissionAction(ledgerKeys.uploadReceipt);
  const create = useCreateExpense(company); const [edit] = useEditExpenseClaimMutation(); const [upload] = useAddExpenseReceiptMutation();
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  // One number per form: sending it again after a lost answer finds the document already made. Files already sent are remembered, so a second try does not send them again.
  const [requestId] = useState(() => crypto.randomUUID()); const sent = useRef(new Map<File, string>());
  const currency = { value: company.ledgerCurrency.id, label: company.ledgerCurrency.name ?? "" };
  const form = useForm<CostFormValues>({ resolver: zodResolver(costFormSchema(kind)), defaultValues: costValues(draft, draft ? {} : { date: claim ? null : new Date(), currency: kind === expenseKind.bill ? currency : null }, emptyCost(claim ? currency : null, new Date())) });
  const { fields, problem } = useCostFields({ company, kind, form, choices, editing: draft !== null });
  const nobody = claim && !choices.me && !has(ledgerKeys.enterForOthers);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const files = [values.file, ...values.lines.map((line) => line.allowance ? null : line.file)].filter((file) => file !== null).filter((file) => !sent.current.has(file));
    const refused = files.length ? uploads.check() : null; if (refused) { setMessage(refused); return; }
    setBusy(true); setMessage("");
    for (const file of files) {
      const saved = await upload({ companyId: company.id, file });
      if ("error" in saved) { setBusy(false); setMessage(`${file.name}: ${apiErrorMessage(saved.error)}`); return; }
      sent.current.set(file, saved.data.id);
    }
    const body = costRequest(kind, values, sent.current, requestId, draft?.version ?? 0);
    const result = draft ? await edit({ ...ledgerAudit.expenses, companyId: company.id, id: draft.id, domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: body }) : await create(kind, body);
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(claim ? "Draft saved. Send it for approval when it is complete." : "Sent for approval");
    const id = draft?.id ?? (typeof result.data === "string" ? result.data : null); const book = draft ? "my-expenses" : seenIn(kind, allows);
    void navigate(id && book ? documentPath(book, id, company.id) : ledgerPath("", company.id), { replace: true });
  });
  if (nobody) return <ProblemNote message="Your sign-in is not linked to an employee record, so you cannot claim expenses. Ask Human Resources to link it." />;
  return <form noValidate aria-label={kindInfo(kind).label} onSubmit={(event) => void submit(event)} className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    <section className="rounded-lg border bg-card p-4"><FormWizard form={form} fields={fields} className="md:grid-cols-2 lg:grid-cols-4" /></section>
    {problem ? <ProblemNote message={problem} /> : null}
    <CostLines company={company} kind={kind} form={form} choices={choices} currencies={choices.currencies.map((item) => ({ value: item.id, label: item.name ?? "" }))} />
    {message ? <ProblemNote message={message} /> : null}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => void navigate(-1)}>Cancel</Button>
      <Button type="submit" disabled={busy || !permission.allowed}>{busy ? <><Spinner />Saving…</> : claim ? "Save draft" : "Send for approval"}</Button></div>
  </form>;
}

function Loaded({ company, kind, draft }: Omit<CostFormProps, "choices">) {
  const { choices, problem, retry } = useExpenseChoices(company);
  if (problem) return <ProblemNote message={problem} onRetry={retry} />;
  if (!choices) return <FormPageSkeleton label="Loading the form" />;
  if (!choices.categories.length) return <ProblemNote message="There are no types of expense yet. Add them in Expense setup first." />;
  return <CostForm company={company} kind={kind} choices={choices} draft={draft} />;
}

function EditDraft({ company, id }: { company: LedgerCompany; id: string }) {
  const { document, loading, problem, retry } = useExpenseDocument(company, "my-expenses", id);
  // The draft is read once: a refresh behind the form must not throw away what is typed.
  if (loading) return <FormPageSkeleton label="Loading the claim" />;
  if (!document) return <ProblemNote message={problem ?? "The claim could not be read."} onRetry={retry} />;
  if (document.kind !== expenseKind.claim || document.status !== expenseStatus.draft) return <ProblemNote message="Only a draft claim can be changed." />;
  return <Loaded key={document.id} company={company} kind={expenseKind.claim} draft={document} />;
}

const texts: Readonly<Record<CostKind, { title: string; description: string }>> = {
  0: { title: "New expense claim", description: "What a person paid for the company, with the receipts. It is saved as a draft until it is sent for approval." },
  3: { title: "Petty cash payment", description: "What was paid from a box, with the receipts. Another person approves it, not the keeper of the box." },
  7: { title: "New service bill", description: "A supplier's bill for a service, such as repairs, insurance or a consultant. Bills for goods come from receiving." },
};

/** A claim, a petty cash payment or a service bill: a few facts and a list of costs. */
export function CostFormPage({ kind }: { kind: CostKind }) {
  return <LedgerFrame {...texts[kind]}>{(company) => <Loaded key={company.id} company={company} kind={kind} draft={null} />}</LedgerFrame>;
}
export function EditClaimPage() {
  const { id = "" } = useParams();
  return <LedgerFrame title="Edit expense claim" description="Only you can change your draft. Send it for approval when it is complete.">{(company) => <EditDraft key={`${company.id}|${id}`} company={company} id={id} />}</LedgerFrame>;
}
