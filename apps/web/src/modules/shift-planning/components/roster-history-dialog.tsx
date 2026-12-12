import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { rosterEvents, type RosterState } from "@/shared/shifts/roster-api";

const shifts = (count: number) => `${count} ${count === 1 ? "shift" : "shifts"}`;
/** Every step of the roster, newest first, with the shifts each published change moved. */
export function RosterHistoryDialog({ name, history, onClose }: { name: string; history: RosterState["history"]; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-2xl">
    <DialogHeader><DialogTitle>Roster history · {name}</DialogTitle><DialogDescription>Who prepared, approved and changed this roster, newest first.</DialogDescription></DialogHeader>
    <DialogBody>{history.length ? <ol className="divide-y text-sm">{history.map((item) => <li key={item.id} className="space-y-1 py-3 first:pt-0">
      <p className="flex flex-wrap items-baseline gap-x-2"><span className="font-medium">{rosterEvents[item.kind] ?? "Updated"}{item.version ? ` · version ${item.version}` : ""}</span>
        <span className="text-muted-foreground">{item.by ?? "Unknown"}, {formatDateTime(item.at) ?? item.at}</span></p>
      {item.reason ? <p className="break-words">{item.reason}</p> : null}
      {item.shiftsAdded || item.shiftsRemoved ? <p className="text-muted-foreground">{[item.shiftsAdded ? `${shifts(item.shiftsAdded)} added` : "", item.shiftsRemoved ? `${shifts(item.shiftsRemoved)} taken off` : ""].filter(Boolean).join(", ")}</p> : null}
      {item.changes.length ? <details><summary className="cursor-pointer">Show the shifts</summary><ul className="mt-1 space-y-0.5">{item.changes.map((change) =>
        <li key={`${change.name}:${change.scheduleDate}:${change.shiftName}:${change.added}`}>{change.name}, {formatDate(change.scheduleDate) ?? change.scheduleDate.slice(0, 10)}, {change.shiftName}: {change.added ? "added" : "taken off"}</li>)}</ul></details> : null}
    </li>)}</ol> : <p className="text-sm">Nothing is recorded yet. Rosters made before approvals were introduced start here as published.</p>}</DialogBody>
    <DialogFooter><Button onClick={onClose}>Close</Button></DialogFooter>
  </DialogContent></Dialog>;
}
