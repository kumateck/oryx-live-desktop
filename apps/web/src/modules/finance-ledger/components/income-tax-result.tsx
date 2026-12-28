import type { ReactNode } from "react";
import { cn } from "cn";
import { statementAmount } from "../lib/statements";
import { percent, type IncomeTaxLine, type IncomeTaxPaper } from "../lib/tax";

function Block({ title, children }: { title: string; children: ReactNode }) { return <section aria-label={title} className="space-y-1 rounded-lg border bg-card p-4"><h2 className="text-sm font-semibold">{title}</h2><dl className="space-y-1 text-sm">{children}</dl></section>; }

/** What the server worked out, step by step. The page adds nothing up. */
export function IncomeTaxResult({ paper, symbol, taxSymbol }: { paper: IncomeTaxPaper; symbol: string | null; taxSymbol: string | null }) {
  const { result, input } = paper;
  const row = (name: string, amount: number, strong = false, note: string | null = null) => <div key={name} className={cn("flex justify-between gap-4", strong && "border-t pt-1 font-medium")}><dt className="min-w-0 break-words">{name}{note ? <span className="block text-xs text-muted-foreground">{note}</span> : null}</dt><dd className="shrink-0 tabular-nums">{statementAmount(amount, symbol)}</dd></div>;
  const lines = (items: readonly IncomeTaxLine[]) => items.map((item) => row(`${item.name}`, item.amount, false, item.rate === null ? null : `${percent(item.rate)} of ${statementAmount(item.base, symbol)}`));
  return <div className="grid gap-4 lg:grid-cols-2">
    <Block title="Income for tax">{row("Profit before tax", result.profitBeforeTax, false, input.expectedProfit ? `With ${statementAmount(input.expectedProfit, symbol)} still expected` : null)}{result.leftOut ? row("Accounts left out for tax", result.leftOut) : null}
      {input.adjustments.map((item, index) => <div key={index}>{row(item.name, item.amount, false, item.reason)}</div>)}{result.lossesUsed ? row("Losses of earlier years", -result.lossesUsed) : null}{row("Income for tax", result.chargeable, true)}</Block>
    <Block title="Tax of the year">{lines(result.taxes)}{row("Income tax", result.incomeTax, true, taxSymbol && taxSymbol !== symbol ? `${statementAmount(result.incomeTaxInTaxCurrency, taxSymbol)} for the return` : null)}{lines(result.levies)}{result.alreadyPosted ? row("Already in the books", -result.alreadyPosted) : null}</Block>
    <Block title="Still to pay">{row("Paid during the year", -result.paidInAdvance)}{row("Certificates from customers", -result.provenCertificates)}{row(result.stillToPay < 0 ? "Paid too much" : "Income tax still to pay", Math.abs(result.stillToPay), true, "Without the levies")}
      {result.unprovenCertificates ? <p className="text-xs text-amber-700 dark:text-amber-400">{statementAmount(result.unprovenCertificates, symbol)} kept back by customers has no certificate and does not count.</p> : null}</Block>
    <Block title="Deferred tax">{result.deferred.length ? lines(result.deferred) : <p className="text-muted-foreground">No differences.</p>}{row(result.deferredTax < 0 ? "Deferred tax asset" : "Deferred tax to set aside", Math.abs(result.deferredTax), true, result.deferredBefore ? `In the books before: ${statementAmount(result.deferredBefore, symbol)}` : null)}{input.deferredAssetReason ? <p className="text-xs text-muted-foreground">{input.deferredAssetReason}</p> : null}</Block>
    {result.whyNotGeneralRate.length ? <Block title="Why the charge is not the general rate">{result.whyNotGeneralRate.map((item, index) => <div key={index}>{row(item.name, item.amount, index === result.whyNotGeneralRate.length - 1)}</div>)}</Block> : null}</div>;
}
