import { useState } from "react";
import { Plus } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { BatchHoursDialog, BatchHoursTable } from "./batch-hours";
import { DailyAreas } from "./daily-areas";
import { DailyCheckResult } from "./daily-check";
import { DailyFacts } from "./daily-facts";
import { DailyPayments } from "./daily-payments";
import { LedgerFrame } from "./ledger-frame";
import { ViewButtons } from "./view-buttons";

const views = [
  { view: "areas", label: "What is connected", key: ledgerKeys.viewDaily, show: DailyAreas }, { view: "records", label: "Records", key: ledgerKeys.viewDaily, show: DailyFacts },
  { view: "payments", label: "Payments to confirm", key: ledgerKeys.viewDaily, show: DailyPayments }, { view: "check", label: "Nightly check", key: ledgerKeys.viewDaily, show: DailyCheckResult },
  { view: "hours", label: "Hours of batches", key: ledgerKeys.viewBatchHours, show: BatchHoursTable },
] as const;

function useDailyView() {
  const { has } = useAccess(); const [params] = useSearchParams(); const allowed = views.filter((item) => has(item.key));
  return { allowed, view: allowed.find((item) => item.view === params.get("view")) ?? allowed[0] };
}

function DailyView({ company }: { company: LedgerCompany }) {
  const { allowed, view } = useDailyView(); if (!view) return null;
  const Show = view.show;
  return <>{allowed.length > 1 ? <ViewButtons label="Show" views={allowed} current={view.view} /> : null}<Show key={company.id} company={company} /></>;
}

/** What the stores, quality control, production and sales do every day, and how it reaches the books. */
export function DailyWorkPage() {
  const [adding, setAdding] = useState(false); const { view } = useDailyView();
  return <LedgerFrame title="Daily work" description="Connected daily work reaches the books by itself. What ORYX cannot decide waits here for a person." keepView
    action={() => view?.view === "hours" ? <PermissionGuard require={ledgerKeys.createBatchHours}><Button size="sm" onClick={() => setAdding(true)}><Plus />Enter hours</Button></PermissionGuard> : null}>
    {(company) => <><DailyView company={company} />{adding ? <BatchHoursDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
