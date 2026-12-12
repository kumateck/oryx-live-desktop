import { Button } from "@/components/ui/button";
import { formatDate } from "@/shared/format/dates";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormSectionSkeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { payrollConfigApi } from "../api/config-api";
import type { TaxSchedule } from "../schemas/contracts";
import { ConfigActions } from "./config-actions";
const money = (value: number): string => value.toLocaleString(undefined, { maximumFractionDigits: 2 });
/** Yearly amounts, as GRA publishes them, with the monthly amount payroll staff know them by. */
export function bandLabel(bands: TaxSchedule["bands"], index: number): string {
  const from = index === 0 ? 0 : (bands[index - 1]?.upTo ?? 0);
  const to = bands[index]?.upTo;
  return to == null ? `Above ${money(from)}` : `${money(from)} to ${money(to)}`;
}
function Schedule({ row }: { row: TaxSchedule }) {
  return (
    <section aria-label={`Tax bands from ${formatDate(row.effectiveFrom)}`} className="space-y-2 rounded-md border p-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">
          From {formatDate(row.effectiveFrom)}
          <span className="ml-2 text-sm font-normal text-muted-foreground">{row.current ? "In force today" : ""}</span>
        </h2>
        <ConfigActions record={{ kind: "band", row }} />
      </div>
      {row.problem ? (
        <p role="alert" className="text-sm text-destructive">
          {row.problem} Payroll cannot run on it. Delete it and add the full set again.
        </p>
      ) : null}
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted-foreground">
            <th className="py-1 font-normal">Yearly income (GHS)</th>
            <th className="py-1 text-right font-normal">Ends at, a month (GHS)</th>
            <th className="py-1 text-right font-normal">Rate (%)</th>
          </tr>
        </thead>
        <tbody>
          {row.bands.map((band, index) => (
            <tr key={index} className="border-t">
              <td className="py-1">{bandLabel(row.bands, index)}</td>
              <td className="py-1 text-right">{band.upTo === null ? "No limit" : money(band.upTo / 12)}</td>
              <td className="py-1 text-right">{band.rate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
export function TaxSchedules() {
  const query = payrollConfigApi.usePayrollTaxSchedulesQuery();
  if (query.isLoading)
    return (
      <SkeletonRegion label="Loading tax bands">
        <FormSectionSkeleton />
      </SkeletonRegion>
    );
  if (query.error)
    return (
      <section role="alert" className="space-y-3">
        <p>{apiErrorMessage(query.error)}</p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Retry tax bands
        </Button>
      </section>
    );
  const rows = query.currentData ?? [];
  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
      <p className="text-sm text-muted-foreground">
        Each set of bands applies until the next one starts. Payroll uses the latest set that has started by the last day of the period. When GRA changes the
        bands, add a new set with the date it starts.
      </p>
      {rows.length ? rows.map((row) => <Schedule key={row.id} row={row} />) : <p className="text-sm">No tax bands yet. Payroll cannot be submitted without them.</p>}
    </div>
  );
}
