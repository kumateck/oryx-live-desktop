import { useCallback, useMemo } from "react";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { useAssetOptionsQuery, useLazyAssetEquipmentQuery, useLazyAssetsQuery, useLazyLedgerEntriesQuery, useLeaseOptionsQuery } from "../api/ledger-api";
import { assetOptionsSchema, assetRowSchema, equipmentSchema, type AssetOptions } from "../lib/assets";
import { currencyName, decision, entrySummarySchema, ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { useRead } from "./use-read";

const named = (items: AssetOptions["parties"]) => items.map((item) => ({ value: item.id, label: item.name ?? "Unnamed" }));
/** The lists of a form, as choices. */
function choices(data: AssetOptions | null) {
  return { classes: data?.classes ?? [], leaseRules: data?.leaseRules ?? null, taxClasses: (data?.taxClasses ?? []).map((item) => ({ value: item.key, label: item.name })), currencies: (data?.currencies ?? []).map((item) => ({ value: item.id, label: currencyName(item) })), departments: named(data?.departments ?? []), parties: named(data?.parties ?? []), locations: data?.locations ?? [],
    taxCurrency: data?.taxCurrency ?? null };
}
export type AssetChoices = ReturnType<typeof choices>;

/** Reading the choices needs the key for assets, so a form that can do without them passes whether the person has it. */
export function useAssetOptions(company: LedgerCompany, allowed = true) {
  const query = useAssetOptionsQuery({ ...ledgerAudit.assets, companyId: company.id }, { refetchOnMountOrArgChange: true, skip: !allowed });
  const { data, problem } = useRead(query, assetOptionsSchema, "The choices of the form could not be read.");
  return { choices: useMemo(() => choices(data), [data]), ready: data !== null, problem, retry: () => void query.refetch() };
}
export function useLeaseOptions(company: LedgerCompany) {
  const query = useLeaseOptionsQuery({ ...ledgerAudit.leases, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, assetOptionsSchema, "The choices of the form could not be read.");
  return { choices: useMemo(() => choices(data), [data]), ready: data !== null, problem, retry: () => void query.refetch() };
}

/** Equipment records, assets and posted entries are long lists, so the server searches them. */
export function useAssetSearches(company: LedgerCompany) {
  const [findEquipment] = useLazyAssetEquipmentQuery(); const [findAssets] = useLazyAssetsQuery(); const [findEntries] = useLazyLedgerEntriesQuery();
  const equipment = useCallback<SelectLoader>(async (search, _page, signal) => {
    const request = findEquipment({ ...ledgerAudit.assets, companyId: company.id, ...(search ? { searchQuery: search } : {}) }); signal.addEventListener("abort", () => request.abort(), { once: true });
    return { options: equipmentSchema.array().parse(await request.unwrap()).map((item) => ({ value: item.id, label: [item.number, item.name].filter(Boolean).join(" ") || "Unnamed" })), hasNext: false, hasPrevious: false };
  }, [company.id, findEquipment]);
  const assets = useCallback<SelectLoader>(async (search, page, signal) => {
    const request = findAssets({ ...ledgerAudit.assets, companyId: company.id, page, pageSize: 20, ...(search ? { searchQuery: search } : {}) }); signal.addEventListener("abort", () => request.abort(), { once: true });
    const answer = await request.unwrap();
    return { options: assetRowSchema.array().parse(answer.data ?? []).filter((item) => !item.parentId).map((item) => ({ value: item.id, label: `${item.number} ${item.name}` })), hasNext: page < (answer.pageCount ?? 1), hasPrevious: page > 1 };
  }, [company.id, findAssets]);
  const entries = useCallback<SelectLoader>(async (search, page, signal) => {
    const request = findEntries({ ...ledgerAudit.entries, companyId: company.id, page, pageSize: 20, status: decision.approved, ...(search ? { searchQuery: search } : {}) }); signal.addEventListener("abort", () => request.abort(), { once: true });
    const answer = await request.unwrap();
    return { options: entrySummarySchema.array().parse(answer.data ?? []).map((item) => ({ value: item.id, label: `${item.number ?? ""} · ${ledgerDate(item.date)} · ${item.reason}` })), hasNext: page < (answer.pageCount ?? 1), hasPrevious: page > 1 };
  }, [company.id, findEntries]);
  return { equipment, assets, entries };
}
