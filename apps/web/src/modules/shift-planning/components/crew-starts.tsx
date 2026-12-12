import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PatternDay, ShiftCrew } from "@/shared/shifts/crew-api";
import { spreadStarts } from "@/shared/shifts/pattern";
import type { CrewRosterValues } from "../schemas/crew-roster";

type Chosen = CrewRosterValues["crews"];
const people = (crew: ShiftCrew) => {
  const out = crew.members.filter((member) => !member.canBeRostered).length;
  return `${crew.members.length} ${crew.members.length === 1 ? "person" : "people"}${out ? `, ${out} no longer in the department` : ""}`;
};
/** Which crews to roster, and the day of the pattern each is on when it starts. */
export function CrewStarts({ crews, days, value, onChange, error }: { crews: readonly ShiftCrew[]; days: readonly PatternDay[]; value: Chosen; onChange: (value: Chosen) => void; error?: string | undefined }) {
  const spread = () => { const starts = spreadStarts(value.length, days.length); onChange(value.map((crew, index) => ({ ...crew, day: starts[index] ?? 1 }))); };
  return <fieldset className="space-y-2">
    <legend className="text-sm font-medium">Crews</legend>
    <p className="text-sm text-muted-foreground">Start each crew on a different day of the pattern, so that together they cover every shift.</p>
    <ul className="divide-y rounded-md border">
      {crews.map((crew) => {
        const chosen = value.find((item) => item.id === crew.id);
        return <li key={crew.id} className="flex flex-wrap items-center gap-3 p-2">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
            <Checkbox checked={Boolean(chosen)} disabled={!crew.members.length} onCheckedChange={(checked) => onChange(checked === true ? [...value, { id: crew.id, day: 1 }] : value.filter((item) => item.id !== crew.id))} />
            <span className="min-w-0 break-words"><span className="font-medium">{crew.name}</span> <span className="text-muted-foreground">{people(crew)}</span></span>
          </label>
          {chosen && days.length ? <Select value={String(chosen.day)} onValueChange={(day) => onChange(value.map((item) => item.id === crew.id ? { ...item, day: Number(day) } : item))}>
            <SelectTrigger aria-label={`First day of ${crew.name}`} className="w-56"><SelectValue /></SelectTrigger>
            <SelectContent>{days.map((day) => <SelectItem key={day.position} value={String(day.position)}>Day {day.position} · {day.shiftTypeId ? day.shiftName ?? "Unnamed shift" : "Day off"}</SelectItem>)}</SelectContent>
          </Select> : null}
        </li>;
      })}
    </ul>
    {value.length > 1 && days.length ? <Button type="button" variant="outline" size="sm" onClick={spread}>Spread crews evenly</Button> : null}
    {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
  </fieldset>;
}
