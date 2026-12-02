import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { formDate, utcBoundary } from "@/shared/format/date-boundary";
import { filterProblem, noFilters, type IssuedFilters } from "../lib/filters";

const all = "all";

/** Department and issue-date filters for the issued records and their printouts. */
export function IssuedFiltersBar({ filters, departments, ownDepartment, onChange }: {
  filters: IssuedFilters; departments: readonly { value: string; label: string }[]; ownDepartment: string | null; onChange: (filters: IssuedFilters) => void;
}) {
  const problem = filterProblem(filters);
  const day = (value: Date | null) => value ? utcBoundary(value).slice(0, 10) : "";
  const active = filters.departmentId || filters.from || filters.to;
  return <div className="space-y-1">
    <div className="flex flex-wrap items-end gap-3">
      {ownDepartment !== null ? <div><p className="text-sm font-medium">Department</p><p className="text-sm text-muted-foreground">{ownDepartment}</p></div>
      : <div className="space-y-1"><Label htmlFor="issued-department">Department</Label>
        <Select value={filters.departmentId || all} onValueChange={(value) => onChange({ ...filters, departmentId: value === all ? "" : value })}>
          <SelectTrigger id="issued-department" className="w-60"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value={all}>All production departments</SelectItem>
            {departments.map((department) => <SelectItem key={department.value} value={department.value}>{department.label}</SelectItem>)}</SelectContent>
        </Select></div>}
      <div className="space-y-1"><Label htmlFor="issued-from">Issued from</Label>
        <DatePicker id="issued-from" label="Issued from" value={formDate(filters.from)} onChange={(value) => onChange({ ...filters, from: day(value) })} /></div>
      <div className="space-y-1"><Label htmlFor="issued-to">Issued to</Label>
        <DatePicker id="issued-to" label="Issued to" value={formDate(filters.to)} invalid={Boolean(problem)} onChange={(value) => onChange({ ...filters, to: day(value) })} /></div>
      {active ? <Button type="button" variant="ghost" size="sm" onClick={() => onChange(noFilters)}><X />Clear filters</Button> : null}
    </div>
    {problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
  </div>;
}
