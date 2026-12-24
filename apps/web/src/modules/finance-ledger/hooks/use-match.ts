import { useState } from "react";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useMatchLedgerItemsMutation, usePreviewLedgerMatchMutation } from "../api/ledger-api";
import { dateText, dayInBooks, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { amountToOffer, matchPreviewSchema, matchProblem, sameCurrencyTotal, type MatchPart, type OpenItem } from "../lib/open-items";

/** One item being matched with others of the same name: the amounts, what the rates make of them, and sending it once. */
export function useMatch(company: LedgerCompany, item: OpenItem, onDone: () => void) {
  const permission = usePermissionAction(ledgerKeys.matchItems);
  const [parts, setParts] = useState<MatchPart[]>([]);
  // Asked only between currencies, and never filled in: a wrong guess here would post as an exchange difference.
  const [ownAmount, setOwnAmount] = useState<number | null>(null);
  const [date, setDate] = useState(() => { const today = dayInBooks(company); const own = localDay(item.date); return own > today ? own : today; });
  const [message, setMessage] = useState("");
  // The difference the person has been shown. Any change to the amounts takes it back.
  const [gain, setGain] = useState<number | null>(null);
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [preview, previewing] = usePreviewLedgerMatchMutation(); const [match, matching] = useMatchLedgerItemsMutation();
  const total = sameCurrencyTotal(item, parts);
  const own = total ?? ownAmount;
  // Another request number for other amounts; the same one when only the answer was lost.
  const changed = () => { setGain(null); setMessage(""); setRequestId(crypto.randomUUID()); };
  const toggle = (other: OpenItem) => { changed(); setParts((now) => now.some((part) => part.item.id === other.id) ? now.filter((part) => part.item.id !== other.id) : [...now, { item: other, amount: amountToOffer(item, other, now) }]); };
  const setAmount = (id: string, amount: number) => { changed(); setParts((now) => now.map((part) => part.item.id === id ? { ...part, amount } : part)); };
  const submit = async () => {
    const problem = permission.check() ?? matchProblem(item, own, parts); if (problem || own === null) { setMessage(problem ?? ""); return; }
    setMessage("");
    const request = { requestId, date: dateText(date), exchangeGain: gain ?? 0, items: [{ id: item.id, amount: own }, ...parts.map((part) => ({ id: part.item.id, amount: part.amount }))] };
    const base = { ...ledgerAudit.items, companyId: company.id };
    if (gain === null) {
      const seen = await preview({ ...base, domainEntitiesFinanceLedgerMatchFinanceItemsRequest: request });
      if ("error" in seen) { setMessage(apiErrorMessage(seen.error)); return; }
      const read = matchPreviewSchema.safeParse(seen.data); if (!read.success) { setMessage("The answer could not be read. Try again."); return; }
      if (request.date < read.data.earliestDate.slice(0, 10)) { setDate(localDay(read.data.earliestDate)); setMessage("One of these items is dated later, or was last matched later. The date moved to the first day this match can have. Check it and match again."); return; }
      if (read.data.exchangeGain !== 0) { setGain(read.data.exchangeGain); return; }
    }
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const result = await match({ ...base, domainEntitiesFinanceLedgerMatchFinanceItemsRequest: request });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); setGain(null); return; }
    toast.success("Items matched"); onDone();
  };
  return { parts, toggle, setAmount, total, own, ownAmount, setOwnAmount: (amount: number | null) => { changed(); setOwnAmount(amount); }, date, setDate: (day: Date) => { changed(); setDate(day); }, gain, message, submit, busy: previewing.isLoading || matching.isLoading, allowed: permission.allowed };
}
