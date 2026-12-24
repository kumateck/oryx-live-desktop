import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { useAccess } from "@/shared/auth/use-access";
import { usePayableItemsQuery, usePayableMatchesQuery, usePayablesAgeingQuery, useReceivableItemsQuery, useReceivableMatchesQuery, useReceivablesAgeingQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { itemParams, readItemChoice, type ItemChoice, type ItemView } from "../lib/open-items";

const fresh = { refetchOnMountOrArgChange: true } as const;
const base = (company: LedgerCompany) => ({ ...ledgerAudit.items, companyId: company.id });

/** What the address asks for, and a way to change it. Another tab or name starts a new step, so Back returns to the ageing. */
export function useItemChoice(company: LedgerCompany) {
  const [params, setParams] = useSearchParams(); const { has } = useAccess();
  const choice = useMemo(() => readItemChoice(params, company, has), [params, company, has]);
  const change = useCallback((next: Partial<ItemChoice>) => setParams(itemParams({ ...choice, ...next }, company.id), { replace: !("party" in next) }), [choice, company.id, setParams]);
  return { choice, change };
}

/** Customers and suppliers have their own addresses and keys, so only the one of the open tab is asked. */
export function useAgeing(company: LedgerCompany, { view, asOf }: Pick<ItemChoice, "view" | "asOf">) {
  const customers = view.view === "customers"; const ask = { ...base(company), asOf };
  const receivables = useReceivablesAgeingQuery(ask, { ...fresh, skip: !customers });
  const payables = usePayablesAgeingQuery({ ...ask, claims: view.view === "claims" }, { ...fresh, skip: customers });
  return customers ? receivables : payables;
}

export interface ItemsAsked { asOf: string; partyId?: string; unnamed?: boolean; settledToo?: boolean; matchWith?: string; page: number; pageSize: number }
export function useItems(company: LedgerCompany, view: ItemView, asked: ItemsAsked) {
  const customers = view.view === "customers"; const ask = { ...base(company), ...asked };
  const receivables = useReceivableItemsQuery(ask, { ...fresh, skip: !customers });
  const payables = usePayableItemsQuery({ ...ask, claims: view.view === "claims" }, { ...fresh, skip: customers });
  return customers ? receivables : payables;
}

export function useItemMatches(company: LedgerCompany, view: ItemView, id: string) {
  const customers = view.view === "customers"; const ask = { ...base(company), id };
  const receivables = useReceivableMatchesQuery(ask, { ...fresh, skip: !customers });
  const payables = usePayableMatchesQuery(ask, { ...fresh, skip: customers });
  return customers ? receivables : payables;
}
