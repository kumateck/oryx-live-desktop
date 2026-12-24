import { useMemo, useState } from "react";
import { ListChecks, Plus, UserPlus } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLedgerCompaniesQuery } from "../api/ledger-api";
import { companySchema, currencyName, ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { CompanyDialog } from "./company-dialog";
import { PreviewBadge } from "./ledger-frame";
import { PeopleDialog } from "./people-dialog";

const column = dataTableColumns<LedgerCompany>();

/** The companies whose books this person may open. */
export function CompaniesPage() {
  const navigate = useNavigate();
  const { has } = useAccess();
  const query = useLedgerCompaniesQuery(ledgerAudit.companies, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.data ? companySchema.array().safeParse(query.data) : null, [query.data]);
  const [creating, setCreating] = useState(false);
  const [people, setPeople] = useState<LedgerCompany | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("legalName", { header: "Company", size: 260 }),
    column.accessor((row) => currencyName(row.ledgerCurrency), { id: "currency", header: "Books kept in", size: 160 }),
    column.accessor("firstDate", { header: "Financial year", size: 190, cell: ({ row }) => `${ledgerDate(row.original.firstDate)} to ${ledgerDate(row.original.lastDate)}` }),
    column.accessor("rateMaxAgeDays", { header: "Rates usable for", size: 120, cell: ({ row }) => `${row.original.rateMaxAgeDays} days` }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.legalName}`}
      items={[{ id: "setup", label: "Setup and readiness", icon: ListChecks, require: ledgerKeys.viewCompanies, onSelect: () => void navigate(ledgerPath("setup", row.original.id)) },
        { id: "people", label: "People with access", icon: UserPlus, require: ledgerKeys.assignPeople, onSelect: () => setPeople(row.original) }]} /> }),
  ]), [navigate]);
  const first = ([["entries", ledgerKeys.viewEntries], ["trial-balance", ledgerKeys.viewStatements], ["accounts", ledgerKeys.viewAccounts], ["rates", ledgerKeys.viewRates]] as const).find(([, key]) => has(key))?.[0];
  return <section className="page-fill">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-semibold">Ledger companies</h1><PreviewBadge /></div>
        <p className="text-sm text-muted-foreground">Each company has its own books. Practice companies hold no real ORYX records.</p></div>
      <PermissionGuard require={ledgerKeys.createCompany}><Button size="sm" onClick={() => setCreating(true)}><Plus />New practice company</Button></PermissionGuard>
    </header>
    <ClientDataTable label="Ledger companies" columns={columns} rows={parsed?.success ? parsed.data : []} getRowId={(row) => row.id} loading={query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The companies could not be read." : null}
      {...(first ? { onRowOpen: (row: LedgerCompany) => void navigate(ledgerPath(first, row.id)) } : {})} emptyTitle="No companies yet" emptyDescription="Create a practice company, or ask someone who assigns access to add you to one." />
    {creating ? <CompanyDialog onClose={() => setCreating(false)} /> : null}
    {people ? <PeopleDialog company={people} onClose={() => setPeople(null)} /> : null}
  </section>;
}
