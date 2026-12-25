import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useLedgerSettingsQuery } from "../api/ledger-api";
import { accountsAccess, budgetsAccess, companiesAccess, productionRatesAccess, ratesAccess, rulesAccess } from "../lib/access";
import { decision, ledgerAudit, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { settingsSchema } from "../lib/settings";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { CloseTasks, SettingChanges, SettingGroups } from "./setting-tables";

const views = [{ view: "settings", label: "Settings" }, { view: "close-tasks", label: "Close tasks" }, { view: "changes", label: "Changes" }] as const;
/** What a company sets on a page of its own. */
const elsewhere = [{ page: "setup", label: "Company and currencies", access: companiesAccess }, { page: "accounts", label: "Accounts", access: accountsAccess }, { page: "rates", label: "Exchange rates", access: ratesAccess },
  { page: "production-rates", label: "Production rates", access: productionRatesAccess }, { page: "rules", label: "Posting rules", access: rulesAccess }, { page: "budget-rules", label: "Budget rules", access: budgetsAccess }] as const;

function Settings({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const view = views.find((item) => item.view === params.get("view"))?.view ?? "settings";
  const query = useLedgerSettingsQuery({ ...ledgerAudit.settings, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? settingsSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The settings could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading settings" className="min-h-0 flex-1 space-y-2">{Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="h-10 w-full" />)}</div>;
  const shown = { company, settings: parsed.data }; const waiting = parsed.data.changes.filter((item) => item.status === decision.waiting).length;
  return <><div role="group" aria-label="Show" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item.view === view ? "default" : "outline"} aria-pressed={item.view === view}
    onClick={() => setParams({ company: company.id, view: item.view })}>{item.label}{item.view === "changes" && waiting ? ` (${waiting} ${waiting === 1 ? "waits" : "wait"})` : ""}</Button>)}</div>
    {view === "settings" ? <><p className="text-sm text-muted-foreground">Set on their own pages: {elsewhere.map((item) => <PermissionGuard key={item.page} require={item.access}><Link className="mr-3 underline" to={ledgerPath(item.page, company.id)}>{item.label}</Link></PermissionGuard>)}</p>
      <p className="text-sm text-muted-foreground">Bank payments and bank details of suppliers always need two people.</p><SettingGroups {...shown} /></> : view === "close-tasks" ? <CloseTasks {...shown} /> : <SettingChanges {...shown} />}</>;
}

/** What a company decides for itself: who needs a second person, how the month close checks, and its own close tasks. */
export function SettingsPage() {
  return <LedgerFrame title="Finance settings" description="How this company works. Every change needs another person, and documents keep the rule they were made under." keepView>{(company) => <Settings key={company.id} company={company} />}</LedgerFrame>;
}
