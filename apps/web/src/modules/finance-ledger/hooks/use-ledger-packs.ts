import { useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLedgerPacksQuery } from "../api/ledger-api";
import { ledgerAudit } from "../lib/ledger";
import { packSchema } from "../lib/setup";

/** The setup packs the server offers. */
export function useLedgerPacks() {
  const query = useLedgerPacksQuery(ledgerAudit.companies);
  return useMemo(() => {
    const parsed = packSchema.array().safeParse(query.data ?? []);
    return { packs: parsed.success ? parsed.data : [], loading: query.isLoading, error: query.error ? apiErrorMessage(query.error) : parsed.success ? null : "The setup packs could not be read." };
  }, [query.data, query.error, query.isLoading]);
}
