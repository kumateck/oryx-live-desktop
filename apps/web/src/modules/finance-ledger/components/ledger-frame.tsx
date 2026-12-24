import type { ReactNode } from "react";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { currencyName, decision, ledgerRoot, type LedgerCompany } from "../lib/ledger";

export const PreviewBadge = () => <Badge variant="outline">Preview, not official books</Badge>;

export function StatusBadge({ status, label }: { status: number; label: string }) {
  return <Badge variant={status === decision.approved ? "default" : status === decision.rejected ? "destructive" : "secondary"}>{label}</Badge>;
}

export function ProblemNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive">{message}{onRetry ? <Button size="sm" variant="outline" onClick={onRetry}>Retry</Button> : null}</div>;
}

/** The part every ledger page shares: which company's books are open, and that they are a preview. */
export function LedgerFrame({ title, description, action, keepView = false, children }: { title: string; description: string; action?: (company: LedgerCompany) => ReactNode; keepView?: boolean; children: (company: LedgerCompany) => ReactNode }) {
  const state = useLedgerCompany(keepView);
  if (state.status === "loading") return <PageSkeleton />;
  const company = state.status === "ready" ? state.company : null;
  return <section className="page-fill">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-semibold">{title}</h1><PreviewBadge /></div>
        <p className="text-sm text-muted-foreground">{description}</p></div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {state.status === "ready" && state.companies.length ? <Select value={company?.id ?? ""} onValueChange={state.choose}>
          <SelectTrigger size="sm" aria-label="Company" className="max-w-72"><SelectValue placeholder="Choose a company" /></SelectTrigger>
          <SelectContent>{state.companies.map((item) => <SelectItem key={item.id} value={item.id}>{item.legalName}</SelectItem>)}</SelectContent></Select> : null}
        {company ? action?.(company) : null}</div>
    </header>
    {state.status === "error" ? <ProblemNote message={state.message} onRetry={state.retry} />
      : company ? <><p className="text-xs text-muted-foreground">Practice company. Amounts are in {currencyName(company.ledgerCurrency)}.</p>{children(company)}</>
        : state.companies.length ? <ProblemNote message="This company was not found, or you have no access to it. Choose another one." />
          : <p className="text-sm text-muted-foreground">You have no access to a company yet. Open <Link className="underline" to={ledgerRoot}>Ledger companies</Link> to create one, or ask for access.</p>}
  </section>;
}
