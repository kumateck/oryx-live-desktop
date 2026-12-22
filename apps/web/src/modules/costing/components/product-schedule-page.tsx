import { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatMonthYear, monthYearValue } from "@/shared/date-pickers/date-utils";
import { MonthYearPicker } from "@/shared/date-pickers/month-year-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useProductCostingScheduleQuery } from "../api/landed-cost-api";
import { costingAudit } from "../lib/costing";
import { dollars } from "../lib/landed-costs";
import { scheduleMonth } from "../lib/material-schedule";
import { missingCosts, productScheduleSchema } from "../lib/product-schedule";
import { CostingTabs } from "./costing-tabs";
import { ProductSchedulePrint } from "./product-schedule-print";
import { ScheduleProducts, UsedTopUps } from "./product-schedule-tables";

/** What the materials used in production in a month cost, by product. */
export function ProductSchedulePage() {
  const [params, setParams] = useSearchParams();
  const [printing, setPrinting] = useState(false);
  const { year, month } = scheduleMonth(params.get("month"));
  const value = monthYearValue(year, month);
  const query = useProductCostingScheduleQuery({ ...costingAudit, year, month }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? productScheduleSchema.safeParse(query.currentData) : null, [query.currentData]);
  const schedule = parsed?.success ? parsed.data : null;
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The schedule could not be read." : null;
  const empty = schedule !== null && schedule.products.length === 0 && schedule.topUps.length === 0;
  const totals = schedule ? [{ label: "Raw materials", value: schedule.rawUsd }, { label: "Packaging materials", value: schedule.packagingUsd },
    { label: "Materials used", value: schedule.totalUsd }, { label: "Top-ups on material already used", value: schedule.topUpUsd }] : [];
  return <section className="space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-xl font-semibold">Product costing schedule</h1>
        <p className="text-sm text-muted-foreground">Materials used in production at cost price, in US dollars. No labour or overheads.</p></div>
      <div className="flex items-end gap-2">
        <div className="w-48"><label htmlFor="product-schedule-month" className="text-xs text-muted-foreground">Month used</label>
          <MonthYearPicker id="product-schedule-month" label="Month used" value={value} fromYear={2020} toYear={new Date().getFullYear()} onChange={(next) => setParams(next ? { month: next } : {}, { replace: true })} /></div>
        <Button size="sm" variant="outline" disabled={!schedule || empty} onClick={() => setPrinting(true)}><Printer />Print</Button>
      </div>
    </header>
    <CostingTabs />
    {error ? <div role="alert" className="space-y-2 text-sm text-destructive"><p>{error}</p><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Try again</Button></div> : null}
    {!schedule && !error ? <PageSkeleton label="Loading schedule" /> : null}
    {schedule ? <>
      {schedule.linesToCost ? <p role="status" className="rounded-md border bg-muted/40 px-3 py-2 text-sm">{missingCosts(schedule.linesToCost)} Open a product to see which.</p> : null}
      {empty ? <p className="rounded-lg border p-6 text-center text-sm text-muted-foreground">No materials were used in production in {formatMonthYear(value)}.</p> : <>
        <dl className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-4">{totals.map((total) => <div key={total.label}><dt className="text-xs text-muted-foreground">{total.label}</dt><dd className="font-medium">{dollars(total.value)}</dd></div>)}</dl>
        {schedule.products.length ? <ScheduleProducts key={value} schedule={schedule} /> : null}
        <UsedTopUps topUps={schedule.topUps} /></>}
      {printing ? <ProductSchedulePrint schedule={schedule} month={formatMonthYear(value)} onClose={() => setPrinting(false)} /> : null}
    </> : null}
  </section>;
}
