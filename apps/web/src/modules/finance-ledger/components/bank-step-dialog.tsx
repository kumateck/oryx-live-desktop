import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as S } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useLoanNamesQuery, useLoanPositionQuery } from "../api/ledger-api";
import { useBankSteps, type StepTarget } from "../hooks/use-funding";
import { depositHeld, feeUses, isRunning, namesSchema, positionSchema, registers, type Funding, type Register, type TradePapers } from "../lib/funding";
import { amountOf, bankStepSchema, type BankStep, type BankStepValues } from "../lib/funding-forms";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys as k, type LedgerCompany, type LedgerCurrency } from "../lib/ledger";

type Field = WizardField<BankStepValues>;
interface StepWords { title: string; about: string; key: string; asks: boolean }
/** What each step is called and needs. Money that leaves the company waits for a second person; the rest is posted at once. */
const words: Record<BankStep, StepWords> = {
  draw: { title: "Record money drawn", about: "Posts what the bank paid out and what is now owed.", key: k.drawLoan, asks: false },
  repay: { title: "Record a repayment", about: "Enter the amounts from the bank's advice. Another person approves it before it is posted.", key: k.repayLoan, asks: true },
  fee: { title: "Record a fee of the bank", about: "Another person approves it before it is posted.", key: k.bankFee, asks: true },
  margin: { title: "Record a deposit paid", about: "Money the bank holds as security. It stays the company's own.", key: k.payMargin, asks: true },
  "margin-return": { title: "Record a deposit returned", about: "The bank paid it back to the bank account.", key: k.returnMargin, asks: false },
  papers: { title: "Record the payment of the papers", about: "Say how much came from the deposit or a trade loan. The bank account paid the rest.", key: k.payPapers, asks: true },
  call: { title: "Record a called guarantee", about: "The bank paid the beneficiary and took the money from the company.", key: k.callGuarantee, asks: true },
};
const amountLabels: Record<BankStep, string> = { draw: "Amount drawn", repay: "Repaid of the loan", fee: "Fee", margin: "Deposit", "margin-return": "Returned", papers: "", call: "Amount called" };

/** What ORYX worked out for the day, to compare with the bank's advice. */
function Position({ company, funding, date }: { company: LedgerCompany; funding: Funding; date: Date | null }) {
  const query = useLoanPositionQuery({ ...ledgerAudit.loans, companyId: company.id, id: funding.id, asOf: date ? dateText(date) : "" }, { skip: !date, refetchOnMountOrArgChange: true });
  const parsed = positionSchema.safeParse(query.currentData); const money = (value: number) => formatMoney(value, funding.currency.symbol);
  if (!date || !parsed.success) return query.error ? <p className="text-sm text-muted-foreground">{apiErrorMessage(query.error)}</p> : null;
  return <dl className="grid gap-x-4 gap-y-1 rounded-md bg-muted p-2 text-sm sm:grid-cols-3"><div><dt className="text-xs text-muted-foreground">Still owed</dt><dd>{money(parsed.data.principal)}</dd></div><div><dt className="text-xs text-muted-foreground">Due by {ledgerDate(dateText(date))}</dt><dd>{money(parsed.data.due)}</dd></div>
    <div><dt className="text-xs text-muted-foreground">Interest worked out</dt><dd>{money(parsed.data.interest)}</dd></div></dl>;
}

function stepFields(step: BankStep, funding: Funding | null, currencies: readonly LedgerCurrency[], suppliers: readonly { id: string; name: string }[]): Field[] {
  const loan = funding !== null && isRunning(funding.status) && registers.loans.kinds.some((kind) => kind === funding.kind); const credit = funding !== null && registers.credits.kinds.some((kind) => kind === funding.kind);
  const held = funding ? depositHeld(funding) : 0; const uses = feeUses.filter((item) => item.value === "0" || (item.value === "1" ? loan : credit));
  const lenders = funding?.paidBy.filter((item) => item.available > 0 && isRunning(item.status)) ?? [];
  const deposit: Field[] = held > 0 ? [{ type: S.NUMBER, name: "fromMargin", label: `Paid from the deposit of ${formatMoney(held, funding?.currency.symbol)}`, min: 0, step: 0.01 }] : [];
  return [
    { type: S.DATE, name: "date", label: "Day on the bank's advice", required: true }, { type: S.TEXT, name: "reference", label: "Number of the bank's advice", required: true },
    ...(step === "papers" ? [] : [{ type: S.NUMBER, name: "amount", label: amountLabels[step], min: 0, step: 0.01, required: step !== "repay" } satisfies Field]),
    ...(step === "draw" ? [{ type: S.NUMBER, name: "feeKept", label: "Fee the bank kept", min: 0, step: 0.01 } satisfies Field, { type: S.CHECKBOX, name: "spreadFee", label: "Spread the fee over the loan" } satisfies Field,
      { type: S.SELECT, name: "supplier", label: "Paid straight to a supplier", mode: "single", source: "sync", searchable: true, options: suppliers.map((item) => ({ value: item.id, label: item.name })), placeholder: "No, to the bank account" } satisfies Field] : []),
    ...(step === "repay" ? [{ type: S.NUMBER, name: "interest", label: "Interest", min: 0, step: 0.01 } satisfies Field, { type: S.NUMBER, name: "charge", label: "Charge for paying early or late", min: 0, step: 0.01 } satisfies Field,
      { type: S.CHECKBOX, name: "early", label: "Repaid before it was due", description: "It takes the last instalments away. Leave this off for what was due." } satisfies Field, { type: S.CHECKBOX, name: "closes", label: "This is the last repayment", description: "The loan is closed with it." } satisfies Field] : []),
    ...(step === "fee" && uses.length > 1 ? [{ type: S.SELECT, name: "use", label: "What to do with it", mode: "single", source: "sync", options: uses } satisfies Field] : []),
    ...(step === "papers" || step === "call" ? deposit : []),
    ...(step === "papers" && lenders.length ? [{ type: S.SELECT, name: "loan", label: "Trade loan that pays a part", mode: "single", source: "sync", options: lenders.map((item) => ({ value: item.id, label: `${item.number}, ${formatMoney(item.available, funding?.currency.symbol)} left` })), placeholder: "None" } satisfies Field, { type: S.NUMBER, name: "fromLoan", label: "Paid from the trade loan", min: 0, step: 0.01 } satisfies Field] : []),
    ...(currencies.length ? [{ type: S.SELECT, name: "bankCurrency", label: "Currency of the bank account, when it is another", mode: "single", source: "sync", searchable: true, options: currencies.map((item) => ({ value: item.id, label: currencyName(item) })), placeholder: "The same currency" } satisfies Field,
      { type: S.NUMBER, name: "bankAmount", label: "Amount on that account", min: 0, step: 0.01 } satisfies Field] : []),
    { type: S.TEXT, name: "note", label: "Note" },
  ];
}

/** Records what a bank's advice says happened, for a loan, credit, guarantee or a whole facility. */
export function BankStepDialog({ company, step, target, funding, papers = null, register = null, currency, onClose }: { company: LedgerCompany; step: BankStep; target: StepTarget; funding: Funding | null; papers?: TradePapers | null; register?: Register | null; currency: LedgerCurrency; onClose: () => void }) {
  const about = words[step]; const permission = usePermissionAction(about.key); const { send, busy } = useBankSteps(company.id, target, register);
  const names = useLoanNamesQuery({ ...ledgerAudit.loans, companyId: company.id }, { skip: step !== "draw" || !permission.allowed });
  const suppliers = useMemo(() => { const parsed = namesSchema.safeParse(names.data ?? []); return parsed.success ? parsed.data : []; }, [names.data]);
  const [message, setMessage] = useState(""); const [differs, setDiffers] = useState({ interest: false, rate: false }); const [requestId] = useState(() => crypto.randomUUID());
  const schema = useMemo(() => bankStepSchema(step), [step]);
  const form = useForm<BankStepValues>({ resolver: zodResolver(schema), defaultValues: { date: dayInBooks(company), reference: "", note: "", bankCurrency: null, bankAmount: null, confirmInterest: false, confirmRate: false, amount: null, interest: null, charge: null, early: false, closes: false, feeKept: null, spreadFee: false, supplier: null, use: { ...feeUses[0] }, fromMargin: null, loan: null, fromLoan: null } });
  const others = (funding?.currencies ?? []).filter((item) => item.id !== currency.id);
  const fields: Field[] = [...stepFields(step, funding, others, suppliers), ...(differs.interest ? [{ type: S.CHECKBOX, name: "confirmInterest", label: "I checked it. The bank's interest is right." } satisfies Field] : []), ...(differs.rate ? [{ type: S.CHECKBOX, name: "confirmRate", label: "I checked it. The bank's rate is right." } satisfies Field] : [])];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await send(step, { requestId, date: dateText(values.date), reference: values.reference, note: values.note || null, bankCurrencyId: values.bankCurrency?.value ?? null, bankAmount: values.bankCurrency ? amountOf(values.bankAmount) : null, confirmRate: differs.rate && values.confirmRate }, values, differs.interest && values.confirmInterest);
    if ("error" in result) {
      const code = apiErrorCode(result.error); setDiffers({ interest: differs.interest || code === "FinanceLedger.InterestDiffers", rate: differs.rate || code === "FinanceLedger.RateDiffers" }); setMessage(apiErrorMessage(result.error)); return;
    }
    toast.success(about.asks ? "Sent for approval" : "Posted"); onClose();
  });
  const date = form.watch("date");
  return <FormDialog allowed={permission.allowed} title={about.title} description={papers ? `Papers ${papers.reference} for ${formatMoney(papers.amount, currency.symbol)}. ${about.about}` : `${about.about} Amounts are in ${currencyName(currency)}.`} form={form} fields={fields} submitLabel={about.asks ? "Send for approval" : "Post"} busy={busy} message={message}
    onSubmit={(event) => void submit(event)} onClose={onClose} footnote={step === "repay" && funding ? <Position company={company} funding={funding} date={date} /> : null} />;
}
