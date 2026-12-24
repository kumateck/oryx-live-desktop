import { useMemo, useState } from "react";
import { Lock, Pencil, Plus, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useLedgerAccountsQuery } from "../api/ledger-api";
import { accountSchema, groupLabel, ledgerAudit, ledgerKeys, roleLabel, typeLabel, type LedgerAccount, type LedgerCompany } from "../lib/ledger";
import { CloseAccountDialog, NewAccountDialog, EditAccountDialog, RoleDialog } from "./account-dialogs";
import { LedgerFrame } from "./ledger-frame";

type Step = { kind: "new" } | { kind: "edit" | "role" | "close"; account: LedgerAccount };
const column = dataTableColumns<LedgerAccount>();

function AccountsTable({ company, onStep }: { company: LedgerCompany; onStep: (step: Step) => void }) {
  const search = usePageSearch("accounts").trim().toLowerCase();
  const query = useLedgerAccountsQuery({ ...ledgerAudit.accounts, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? accountSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const rows = useMemo(() => (parsed?.success ? parsed.data : []).filter((row) => `${row.number} ${row.name} ${typeLabel(row.type)} ${row.group === null ? "" : groupLabel(row.group)}`.toLowerCase().includes(search)), [parsed, search]);
  const columns = useMemo(() => column.columns([
    column.accessor("number", { header: "Number", size: 90 }),
    column.accessor("name", { header: "Account", size: 215 }),
    column.accessor((row) => typeLabel(row.type), { id: "type", header: "Type", size: 85 }),
    column.accessor((row) => row.group === null ? "" : groupLabel(row.group), { id: "group", header: "Place in the statements", size: 185, cell: ({ row }) => row.original.group === null ? <Badge variant="outline">Not placed yet</Badge> : groupLabel(row.original.group) }),
    column.accessor((row) => row.role === null ? "" : roleLabel(row.role), { id: "role", header: "Used for", size: 160 }),
    column.accessor("isClosed", { header: "Status", size: 90, cell: ({ row }) => <Badge variant={row.original.isClosed ? "outline" : "secondary"}>{row.original.isClosed ? "Closed" : "Open"}</Badge> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.number}`} items={[
      { id: "edit", label: "Edit account", icon: Pencil, require: ledgerKeys.editAccount, onSelect: () => onStep({ kind: "edit", account: row.original }) },
      ...(row.original.isClosed ? [] : [{ id: "role", label: "Set what it is used for", icon: Tag, require: ledgerKeys.editRoles, onSelect: () => onStep({ kind: "role", account: row.original }) },
      { id: "close", label: "Close account", icon: Lock, destructive: true, require: ledgerKeys.closeAccount, onSelect: () => onStep({ kind: "close", account: row.original }) }]),
    ]} /> }),
  ]), [onStep]);
  return <ClientDataTable label="Accounts" columns={columns} rows={rows} getRowId={(row) => row.id} loading={query.isLoading || (query.isFetching && !query.currentData)} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The accounts could not be read." : null} emptyTitle={search ? "No accounts match" : "No accounts yet"} />;
}

export function AccountsPage() {
  const [step, setStep] = useState<Step | null>(null);
  const close = () => setStep(null);
  return <LedgerFrame title="Ledger accounts" description="The accounts entries are written to. A number and a type never change once created."
    action={() => <PermissionGuard require={ledgerKeys.createAccount}><Button size="sm" onClick={() => setStep({ kind: "new" })}><Plus />New account</Button></PermissionGuard>}>
    {(company) => <><AccountsTable company={company} onStep={setStep} />
      {step?.kind === "new" ? <NewAccountDialog company={company} onClose={close} /> : null}
      {step?.kind === "edit" ? <EditAccountDialog company={company} account={step.account} onClose={close} /> : null}
      {step?.kind === "role" ? <RoleDialog company={company} account={step.account} onClose={close} /> : null}
      {step?.kind === "close" ? <CloseAccountDialog company={company} account={step.account} onClose={close} /> : null}</>}
  </LedgerFrame>;
}
