import { changeLabel, costKindLabel, planText, type AssetChange } from "../lib/assets";
import { ledgerDate, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";

/** What a request asks for, in words, so the person who approves sees every number. */
export function changeWords(change: AssetChange, company: LedgerCompany): string[] {
  const { details } = change; const ledger = company.ledgerCurrency.symbol; const symbol = change.currency?.symbol ?? ledger;
  const settled = details.entryId ? "Already in the ledger by an entry" : details.paid ? "Paid from the bank" : change.party ? `Owed: ${change.party}` : null;
  return [
    ...details.costs.map((cost) => `${costKindLabel(cost.kind)}: ${statementAmount(cost.amount, symbol)}`),
    details.parts.length ? `${details.parts.length} ${details.parts.length === 1 ? "part" : "parts"} of its own` : null,
    details.depreciated ? `Depreciated before: ${statementAmount(details.depreciated, ledger)}` : null,
    details.value === null ? null : `Value: ${statementAmount(details.value, ledger)}`,
    change.kind === 8 ? details.proceeds ? `Sold for ${statementAmount(details.proceeds, symbol)}` : "Scrapped, for nothing" : null,
    details.costPart === null ? null : `Only the part that cost ${statementAmount(details.costPart, ledger)}`,
    change.kind === 0 || change.kind === 2 || details.proceeds ? settled : null,
    details.document ? `Document ${details.document}` : null, details.dueDate ? `Due ${ledgerDate(details.dueDate)}` : null,
    details.readyOn ? `Ready on ${ledgerDate(details.readyOn)}` : change.kind < 2 ? "Still being built" : null,
    details.plan ? planText(details.plan) : null, details.plan?.residual ? `Worth ${statementAmount(details.plan.residual, ledger)} at the end` : null,
    change.kind === 9 && details.location ? `To ${details.location}` : null, change.kind === 9 && details.custodian ? `Kept by ${details.custodian}` : null,
  ].filter((item): item is string => item !== null);
}

export function ChangeText({ change, company }: { change: AssetChange; company: LedgerCompany }) {
  return <div className="min-w-0 whitespace-normal break-words"><div className="font-medium">{changeLabel(change.kind)}</div><div className="text-xs">{changeWords(change, company).join(" · ")}</div><div className="text-xs text-muted-foreground">{change.reason}</div></div>;
}
