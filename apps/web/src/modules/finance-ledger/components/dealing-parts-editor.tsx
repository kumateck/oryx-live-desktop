import { useEffect } from "react";
import type { UseFormReturn } from "react-hook-form";
import { FormWizard } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useDealingsQuery } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import { dealingName, dealingSummarySchema, kindLabel, partsTotal, type DealingFormValues, type DealingSummary } from "../lib/dealings";
import { ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { RowsSkeleton } from "./figures";
import { ProblemNote } from "./ledger-frame";

interface EditorProps { form: UseFormReturn<DealingFormValues>; company: LedgerCompany; other: SelectOption; currency: SelectOption; setOff: boolean; claim: boolean }

function Side({ form, title, items, parts, claim }: { form: UseFormReturn<DealingFormValues>; title: string; items: readonly DealingSummary[]; parts: DealingFormValues["parts"]; claim: boolean }) {
  const symbol = items[0]?.currency.symbol ?? null; const rows = parts.flatMap((part, index) => { const item = items.find((other) => other.id === part.dealingId); return part.isClaim === claim && item ? [{ part, index, item }] : []; });
  return <section aria-label={title} className="space-y-2 rounded-lg border bg-card p-4"><h2 className="font-semibold">{title}</h2>{rows.length ? rows.map(({ part, index, item }) => <div key={part.dealingId} className="grid items-center gap-3 border-t pt-2 md:grid-cols-[1fr_9rem_12rem]">
    <div className="min-w-0 text-sm"><div className="break-words"><span className="font-medium">{dealingName(item.number)}</span> {item.description}</div><div className="text-xs text-muted-foreground">{kindLabel(item.kind)} of {ledgerDate(item.date)}</div></div><div className="text-right text-sm tabular-nums">{formatMoney(part.open, symbol)} open</div>
    <FormWizard form={form} fields={[{ type: InputTypes.NUMBER, name: `parts.${index}.amount`, label: `Settle of ${dealingName(item.number)}`, min: 0, max: part.open, placeholder: "0" }]} className="" /></div>) : <p className="text-sm text-muted-foreground">Nothing is open here.</p>}
    <p role="status" className="text-right text-sm">Together {formatMoney(partsTotal(parts, claim), symbol)}</p></section>;
}

/** The accepted dealings that are still open between the two companies, and how much of each is settled now. */
export function DealingPartsEditor({ form, company, other, currency, setOff, claim }: EditorProps) {
  const query = useDealingsQuery({ ...ledgerAudit.dealings, companyId: company.id, otherCompanyId: other.value, open: true, page: 1, pageSize: 100 }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead({ currentData: query.currentData?.data, error: query.error, refetch: query.refetch }, dealingSummarySchema.array(), "The open dealings could not be read.");
  const items = data?.filter((item) => item.currency.id === currency.value && (setOff || item.isClaim === claim)); const key = items?.map((item) => item.id).join() ?? null;
  useEffect(() => { form.setValue("parts", (items ?? []).map((item) => ({ dealingId: item.id, number: item.number, open: item.open, isClaim: item.isClaim, amount: null }))); }, [form, key]);
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!items) return <RowsSkeleton label="Loading open dealings" />;
  const parts = form.watch("parts"); const wrong = form.formState.errors.parts;
  return <div className="space-y-3">{setOff || claim ? <Side form={form} title={`What ${other.label} owes this company`} items={items} parts={parts} claim /> : null}{setOff || !claim ? <Side form={form} title={`What this company owes ${other.label}`} items={items} parts={parts} claim={false} /> : null}
    {(query.currentData?.totalRecordCount ?? 0) > 100 ? <p className="text-sm text-muted-foreground">Only the newest 100 open dealings are listed.</p> : null}{wrong?.message ?? wrong?.root?.message ? <p role="alert" className="text-sm text-destructive">{wrong?.message ?? wrong?.root?.message}</p> : null}</div>;
}
