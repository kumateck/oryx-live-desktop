import { CircleAlert, Info, OctagonX } from "lucide-react";
import { Link } from "react-router";
import { useAccess } from "@/shared/auth/use-access";
import { groupAccountsAccess, groupRatesAccess, groupsAccess } from "../lib/access";
import { companiesOf, problemEffect, type GroupProblem, type GroupReport } from "../lib/group-statements";
import { groupPath, type GroupPageName } from "../lib/groups";

const icons = [OctagonX, CircleAlert, Info] as const;
/** Where a problem is put right, when a page of the group can do it. The numbers are the server's. */
const places: Readonly<Record<number, { page: GroupPageName; label: string; access: typeof groupsAccess; view?: string }>> = { 0: { page: "group-accounts", label: "Match accounts", access: groupAccountsAccess, view: "matches" }, 1: { page: "group-rates", label: "Open group rates", access: groupRatesAccess },
  2: { page: "group-rates", label: "Open answers", access: groupRatesAccess, view: "inflation" }, 3: { page: "groups", label: "Open shares", access: groupsAccess }, 6: { page: "group-rates", label: "Give an answer", access: groupRatesAccess, view: "inflation" } };

function Problem({ report, problem }: { report: GroupReport; problem: GroupProblem }) {
  const { allows } = useAccess(); const Icon = icons[problem.effect] ?? Info; const place = places[problem.code]; const names = companiesOf(report, problem);
  return <li className="flex gap-2 text-sm"><Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${problem.effect === 0 ? "text-destructive" : problem.effect === 1 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`} />
    <span className="min-w-0 break-words">{names ? <span className="font-medium">{names}: </span> : null}{problem.detail} <span className="text-muted-foreground">{problemEffect[problem.effect] ?? ""}.</span>
      {place && allows(place.access) ? <> <Link className="underline" to={`${groupPath(place.page, report.groupId)}${place.view ? `&view=${place.view}` : ""}`}>{place.label}</Link></> : null}</span></li>;
}

/** What stands in the way of the figures or of publishing them, the most serious first. */
export function GroupProblems({ report }: { report: GroupReport }) {
  if (!report.problems.length) return null;
  return <ul aria-label="What needs attention" className="max-h-32 shrink-0 space-y-1 overflow-y-auto rounded-lg border bg-card p-3">{[...report.problems].sort((one, two) => one.effect - two.effect).map((problem, index) => <Problem key={`${problem.code}:${index}`} report={report} problem={problem} />)}</ul>;
}
