import { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatMonthYear, monthYearValue } from "@/shared/date-pickers/date-utils";
import { MonthYearPicker } from "@/shared/date-pickers/month-year-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useMaterialCostScheduleQuery } from "../api/landed-cost-api";
import { costingAudit } from "../lib/costing";
import { dollars } from "../lib/landed-costs";
import { materialScheduleSchema, scheduleMonth } from "../lib/material-schedule";
import { CostingTabs } from "./costing-tabs";
import { MaterialSchedulePrint } from "./material-schedule-print";
import { ScheduleLines, ScheduleTopUps } from "./material-schedule-tables";

/** The raw and packaging materials costed in a month, with their batch numbers. */
export function MaterialSchedulePage() {
  const [params, setParams] = useSearchParams();
  const [printing, setPrinting] = useState(false);
  const { year, month } = scheduleMonth(params.get("month"));
  const value = monthYearValue(year, month);
  const query = useMaterialCostScheduleQuery({ ...costingAudit, year, month }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? materialScheduleSchema.safeParse(query.currentData) : null, [query.currentData]);
  const schedule = parsed?.success ? parsed.data : null;
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The schedule could not be read." : null;
  const empty = schedule !== null && schedule.lines.length === 0 && schedule.topUps.length === 0;
  const totals = schedule ? [{ label: "Invoice value", value: schedule.amountUsd }, { label: "Cost allocation", value: schedule.allocationUsd },
    { label: "Materials costed", value: schedule.totalUsd }, { label: "Top-ups", value: schedule.topUpUsd }] : [];
  return <section className="space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-xl font-semibold">Material cost schedule</h1>
        <p className="text-sm text-muted-foreground">Raw and packaging materials costed in the month, by batch, in US dollars.</p></div>
      <div className="flex items-end gap-2">
        <div className="w-48"><label htmlFor="schedule-month" className="text-xs text-muted-foreground">Month costed</label>
          <MonthYearPicker id="schedule-month" label="Month costed" value={value} fromYear={2020} toYear={new Date().getFullYear()} onChange={(next) => setParams(next ? { month: next } : {}, { replace: true })} /></div>
        <Button size="sm" variant="outline" disabled={!schedule || empty} onClick={() => setPrinting(true)}><Printer />Print</Button>
      </div>
    </header>
    <CostingTabs />
    {error ? <div role="alert" className="space-y-2 text-sm text-destructive"><p>{error}</p><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Try again</Button></div> : null}
    {!schedule && !error ? <PageSkeleton label="Loading schedule" /> : null}
    {schedule ? <>
      {schedule.invoicesToCost ? <p role="status" className="rounded-md border bg-muted/40 px-3 py-2 text-sm">{schedule.invoicesToCost} supplier invoice{schedule.invoicesToCost === 1 ? "" : "s"} cleared or
        arrived by the end of this month {schedule.invoicesToCost === 1 ? "is" : "are"} still to be costed. An invoice is listed in the month it is costed.</p> : null}
      {empty ? <p className="rounded-lg border p-6 text-center text-sm text-muted-foreground">No materials were costed in {formatMonthYear(value)}.</p> : <>
        <dl className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-4">{totals.map((total) => <div key={total.label}><dt className="text-xs text-muted-foreground">{total.label}</dt><dd className="font-medium">{dollars(total.value)}</dd></div>)}</dl>
        {schedule.lines.length ? <ScheduleLines schedule={schedule} /> : null}
        <ScheduleTopUps topUps={schedule.topUps} /></>}
      {printing ? <MaterialSchedulePrint schedule={schedule} month={formatMonthYear(value)} onClose={() => setPrinting(false)} /> : null}
    </> : null}
  </section>;
}
