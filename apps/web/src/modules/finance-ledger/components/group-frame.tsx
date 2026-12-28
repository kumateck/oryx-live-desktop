import type { ReactNode } from "react";
import { Link } from "react-router";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAccess } from "@/shared/auth/use-access";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useFinanceGroup } from "../hooks/use-finance-group";
import { groupPath, type FinanceGroup } from "../lib/groups";
import { currencyName, ledgerKeys } from "../lib/ledger";
import { PreviewBadge, ProblemNote } from "./ledger-frame";

/** The part every page of a group shares: which group is open, and that it is a preview. */
export function GroupFrame({ title, description, action, none, children }: { title: string; description: string; action?: (group: FinanceGroup) => ReactNode; none?: ReactNode; children: (group: FinanceGroup) => ReactNode }) {
  const state = useFinanceGroup(); const { has } = useAccess();
  if (state.status === "loading") return <PageSkeleton />;
  const group = state.status === "ready" ? state.group : null;
  return <section className="page-fill">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-semibold">{title}</h1><PreviewBadge /></div>
        <p className="text-sm text-muted-foreground">{description}</p></div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {state.status === "ready" && state.groups.length ? <Select value={group?.id ?? ""} onValueChange={state.choose}>
          <SelectTrigger size="sm" aria-label="Group" className="max-w-72"><SelectValue placeholder="Choose a group" /></SelectTrigger>
          <SelectContent>{state.groups.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent></Select> : null}
        {group ? action?.(group) : null}{none}</div>
    </header>
    {state.status === "error" ? <ProblemNote message={state.message} onRetry={state.retry} />
      : group ? <><p className="text-xs text-muted-foreground">{group.companies.length} {group.companies.length === 1 ? "company" : "companies"}. Combined amounts are in {currencyName(group.currency)}.</p>{children(group)}</>
        : state.groups.length ? <ProblemNote message="This group was not found, or you have no access to it. Choose another one." />
          : <p className="text-sm text-muted-foreground">You belong to no group yet. {has(ledgerKeys.createGroup) ? <>Create one on <Link className="underline" to={groupPath("groups", "").split("?")[0] ?? ""}>Group companies</Link>, or ask</> : "Ask"} someone who assigns access to add you. A company on its own needs no group.</p>}
  </section>;
}
