import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { useGroupAccountMatchesQuery, useSetGroupAccountMatchesMutation } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import { accountMatchSchema, matchLabel, matchOptions, type AccountMatch, type FinanceGroup, type GroupAccount } from "../lib/groups";
import { ledgerAudit, ledgerKeys, typeLabel } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";

const column = dataTableColumns<AccountMatch & { id: string; target: string | null; changed: boolean }>();

function CompanyMatches({ group, companyId, accounts }: { group: FinanceGroup; companyId: string; accounts: readonly GroupAccount[] }) {
  const permission = usePermissionAction(ledgerKeys.matchGroupAccounts); const [save, saving] = useSetGroupAccountMatchesMutation(); const [edited, setEdited] = useState<Readonly<Record<string, string>>>({}); const [message, setMessage] = useState("");
  const query = useGroupAccountMatchesQuery({ ...ledgerAudit.groupAccounts, groupId: group.id, companyId }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, accountMatchSchema.array(), "The matches could not be read.");
  const rows = useMemo(() => (data ?? []).map((item) => ({ ...item, id: item.accountId, target: edited[item.accountId] ?? item.groupAccountId, changed: edited[item.accountId] !== undefined })).sort((one, two) => Number(one.groupAccountId !== null) - Number(two.groupAccountId !== null)), [data, edited]);
  const open = rows.filter((item) => !item.target).length; const offered = rows.filter((item) => !item.target && item.suggestedId); const changes = rows.filter((item) => item.changed);
  const columns = useMemo(() => column.columns([
    column.accessor("number", { header: "Number", size: 90 }), column.accessor("name", { header: "Account of the company", size: 270 }), column.accessor((item) => typeLabel(item.type), { id: "type", header: "Type", size: 95 }),
    column.accessor((item) => item.target ?? "", { id: "target", header: "Group account", size: 330, cell: ({ row: { original: item } }) => { const target = accounts.find((account) => account.id === item.target);
      return permission.allowed ? <SearchableSelect label={`Group account for ${item.number} ${item.name}`} size="sm" className="w-full" placeholder="Choose a group account" clearable={false} options={matchOptions(accounts, item.type)} value={target ? { value: target.id, label: matchLabel(target) } : null}
        onChange={(option) => { if (option) setEdited((now) => ({ ...now, [item.accountId]: option.value })); }} /> : target ? matchLabel(target) : <span className="text-destructive">Not matched</span>; } }),
  ]), [accounts, permission.allowed]);
  const submit = async () => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await save({ ...ledgerAudit.groupAccounts, groupId: group.id, companyId, domainEntitiesFinanceLedgerSetFinanceGroupAccountMatchesRequest: { matches: changes.flatMap((item) => item.target ? [{ accountId: item.accountId, groupAccountId: item.target }] : []) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Matches saved"); setEdited({});
  };
  return <><div className="flex flex-wrap items-center gap-2 text-sm"><p role="status" className={open ? "text-destructive" : "text-muted-foreground"}>{data ? open ? `${open} ${open === 1 ? "account has" : "accounts have"} no group account yet` : "Every account has a group account" : ""}</p>
    {permission.allowed ? <div className="ml-auto flex gap-2">{offered.length ? <Button size="sm" variant="outline" onClick={() => setEdited((now) => ({ ...now, ...Object.fromEntries(offered.map((item) => [item.accountId, item.suggestedId ?? ""])) }))}>Match {offered.length} by number</Button> : null}
      <Button size="sm" disabled={!changes.length || saving.isLoading} onClick={() => void submit()}>{saving.isLoading ? <><Spinner />Saving…</> : changes.length ? `Save ${changes.length} ${changes.length === 1 ? "change" : "changes"}` : "Save changes"}</Button></div> : null}</div>
    {message ? <ProblemNote message={message} /> : null}
    <ClientDataTable label="Accounts of the company" columns={columns} rows={rows} getRowId={(row) => row.id} loading={query.isLoading} error={problem} onRetry={() => void query.refetch()} initialPageSize={50} emptyTitle="This company has no accounts yet" /></>;
}

/** Matching needs the company as well as the group, so only companies this person may open can be chosen. */
export function GroupMatches({ group, accounts }: { group: FinanceGroup; accounts: readonly GroupAccount[] }) {
  const members = group.companies.flatMap((item) => item.companyId ? [{ id: item.companyId, name: item.name, open: item.unmatchedAccounts }] : []); const [chosen, setChosen] = useState<string | null>(null);
  const company = members.find((item) => item.id === chosen) ?? members.find((item) => item.open > 0) ?? members[0];
  if (!company) return <p className="text-sm text-muted-foreground">You may open none of the companies of this group. A person of the company matches its accounts.</p>;
  return <><div className="w-full max-w-sm"><Select value={company.id} onValueChange={setChosen}><SelectTrigger size="sm" aria-label="Company to match" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{members.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}{item.open ? ` (${item.open} open)` : ""}</SelectItem>)}</SelectContent></Select></div>
    <CompanyMatches key={company.id} group={group} companyId={company.id} accounts={accounts} /></>;
}
