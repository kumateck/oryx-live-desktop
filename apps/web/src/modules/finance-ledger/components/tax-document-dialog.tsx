import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateTaxDocumentMutation, useLedgerAccountsQuery, useQuoteTaxMutation } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { usePartyLoader } from "../hooks/use-party-loader";
import { useTaxCodes } from "../hooks/use-tax-codes";
import { accountSchema, dateText, dayInBooks, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { codeOption, codesOn, percent, taxKind, taxQuoteSchema, taxTreatmentLabel, type TaxQuote } from "../lib/tax";
import { taxDocumentSchema, type TaxDocumentValues } from "../lib/tax-forms";
import { TaxNotice } from "./tax-notice";

function Quote({ quote, symbol }: { quote: TaxQuote; symbol: string | null }) {
  const row = (name: string, amount: number, strong = false) => <div key={name} className={strong ? "flex justify-between gap-4 border-t pt-1 font-medium" : "flex justify-between gap-4"}><dt>{name}</dt><dd className="tabular-nums">{statementAmount(amount, symbol)}</dd></div>;
  return <dl role="status" aria-label="Tax of this document" className="space-y-1 rounded-lg border bg-muted/50 p-3 text-sm">{row("Value before tax", quote.base)}{quote.parts.map((item) => row(`${item.name} ${percent(item.rate)}`, item.amount))}{row("Total", quote.total, true)}
    {quote.cost ? <p className="text-xs text-muted-foreground">{statementAmount(quote.cost, symbol)} cannot be claimed and becomes a cost.</p> : null}</dl>;
}

/** A purchase, sale or import with tax, by hand. The server works out the tax first; the person sends it after seeing it. */
export function TaxDocumentDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createTaxDocument); const [create, creating] = useCreateTaxDocumentMutation(); const [ask, asking] = useQuoteTaxMutation(); const [requestId] = useState(() => crypto.randomUUID());
  const [message, setMessage] = useState(""); const [shown, setShown] = useState<{ quote: TaxQuote; for: string } | null>(null);
  const list = useTaxCodes(company); const currencies = useLedgerCurrencies(); const loadParties = usePartyLoader(company);
  const accounts = useLedgerAccountsQuery({ ...ledgerAudit.accounts, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const currency = currencies.options.find((item) => item.value === (company.taxCurrency ?? company.ledgerCurrency).id) ?? null;
  const form = useForm<TaxDocumentValues>({ resolver: zodResolver(taxDocumentSchema), defaultValues: { code: null, date: dayInBooks(company), party: null, document: "", base: null, currency, account: null, assessed: [], credit: false, evidence: "", reason: "", import: false } });
  const values = form.watch(); const day = values.date ? dateText(values.date) : ""; const codes = codesOn(list.codes, day, [taxKind.sale, taxKind.purchase, taxKind.import]); const code = codes.find((item) => item.code === values.code?.value); const sale = code?.kind === taxKind.sale;
  const options = useMemo(() => { const parsed = accountSchema.array().safeParse(accounts.currentData ?? []); return (parsed.success ? parsed.data : []).filter((item) => !item.isClosed && item.control === null && (sale ? item.type === 3 : item.type === 4 || item.type === 0)).map((item) => ({ value: item.id, label: `${item.number} ${item.name}` })); }, [accounts.currentData, sale]);
  // What the tax depends on. The amounts shown count only for exactly this.
  const asked = JSON.stringify([values.code?.value, day, values.party?.value, values.base, values.currency?.value, values.assessed]); const quote = shown?.for === asked ? shown.quote : null;
  const chosenCode = values.code?.value; const { setValue } = form;
  // An import has no supplier or account, and a part without a rate asks for its assessed amount.
  useEffect(() => {
    setValue("import", code?.kind === taxKind.import); setValue("account", null);
    setValue("assessed", (code?.parts ?? []).filter((item) => item.rate === null).map((item) => ({ part: item.name, amount: null })));
  }, [chosenCode, setValue]);
  const fields: WizardField<TaxDocumentValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Date of the document", required: true, minDate: localDay(company.firstDate), maxDate: localDay(company.lastDate) },
    { type: InputTypes.SELECT, name: "code", label: "Tax code", mode: "single", source: "sync", options: codes.map(codeOption), required: true, searchable: true, placeholder: list.loading ? "Loading…" : codes.length ? "Choose a tax code" : "No approved code on this day" },
    { type: InputTypes.TEXT, name: "document", label: "Document number", required: true },
    ...(values.import ? [] : [{ type: InputTypes.SELECT, name: "party", label: sale ? "Customer" : "Supplier", mode: "single", source: "async", loadOptions: loadParties, required: true } as const, { type: InputTypes.SELECT, name: "account", label: sale ? "Income account" : "Expense or asset account", mode: "single", source: "sync", options, required: true, searchable: true } as const]),
    { type: InputTypes.NUMBER, name: "base", label: "Value before tax", required: true, min: 0 }, { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options, required: true, searchable: true },
    ...values.assessed.map((item, index) => ({ type: InputTypes.NUMBER, name: `assessed.${index}.amount`, label: `${item.part}, as assessed`, required: true, min: 0 } as const)),
    ...(code && !sale ? [{ type: InputTypes.TEXT, name: "evidence", label: code.kind === taxKind.import ? "Import declaration number" : "Tax invoice number", description: "Without it nothing can be claimed yet. You can add it later." } as const] : []),
    ...(code?.treatment ? [{ type: InputTypes.TEXT, name: "reason", label: `Why it is ${taxTreatmentLabel(code.treatment).toLowerCase()}` } as const] : []),
    ...(code && !values.import ? [{ type: InputTypes.CHECKBOX, name: "credit", label: "This is a credit note" } as const] : []),
  ];
  const submit = form.handleSubmit(async (sent) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!sent.code || sent.base === null || !sent.currency) return; setMessage("");
    const about = { code: sent.code.value, base: sent.base, currencyId: sent.currency.value, date: day, partyId: sent.import ? null : sent.party?.value ?? null, assessed: sent.assessed.map((item) => ({ part: item.part, amount: item.amount ?? 0 })) };
    if (!quote) {
      const answer = await ask({ ...ledgerAudit.tax, companyId: company.id, domainEntitiesFinanceLedgerFinanceTaxQuoteRequest: about }); if ("error" in answer) { setMessage(apiErrorMessage(answer.error)); return; }
      const parsed = taxQuoteSchema.safeParse(answer.data); if (parsed.success) setShown({ quote: parsed.data, for: asked }); else setMessage("The tax could not be read."); return;
    }
    const result = await create({ ...ledgerAudit.tax, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceTaxDocumentRequest: { ...about, requestId, document: sent.document, accountId: sent.import ? null : sent.account?.value ?? null, credit: sent.credit, evidence: sent.evidence || null, reason: sent.reason || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; } toast.success("Document sent for approval"); onClose();
  });
  const symbol = values.currency?.label.match(/\(([^)]*)\)$/)?.[1] ?? null;
  return <FormDialog allowed={permission.allowed} title="Document with tax" description="A purchase, a sale or an import. Tax kept back is recorded with its payment." form={form} fields={fields} wide submitLabel={quote ? "Send for approval" : "Work out the tax"} busy={creating.isLoading || asking.isLoading} message={message || list.error || (accounts.error ? apiErrorMessage(accounts.error) : "")}
    footnote={<>{quote ? <Quote quote={quote} symbol={symbol} /> : null}<TaxNotice company={company} /></>} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
