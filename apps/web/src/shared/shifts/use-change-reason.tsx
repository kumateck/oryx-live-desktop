import { useId, useState, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RosterStatus, type Schedule } from "./contracts";
import { rosterPermissions } from "./roster-api";

type Rostered = Pick<Schedule, "rosterStatus">;
/** The extra key a change needs once staff work to the roster. */
export const publishedChangeKeys = (schedule: Rostered): readonly string[] => schedule.rosterStatus === RosterStatus.Published ? [rosterPermissions.changePublished] : [];

/** Asks why a published roster changes. The server keeps the reason with the change; a draft needs none. */
export function useChangeReason(schedule: Rostered | null): { field: ReactNode; problem: () => string | null; body: { reason?: string } } {
  const id = useId();
  const [reason, setReason] = useState("");
  if (schedule?.rosterStatus !== RosterStatus.Published) return { field: null, problem: () => null, body: {} };
  return {
    problem: () => reason.trim() ? null : "Staff are already working to this roster. Give the reason for the change.",
    body: { reason: reason.trim() },
    field: <div className="space-y-1.5">
      <Label htmlFor={id}>Reason for the change <span aria-hidden="true" className="text-destructive">*</span></Label>
      <Textarea id={id} value={reason} rows={2} maxLength={1000} required aria-describedby={`${id}-note`} onChange={(event) => setReason(event.target.value)} />
      <p id={`${id}-note`} className="text-sm text-muted-foreground">This roster is published. The people whose shifts change are told, and the reason is kept in its history.</p>
    </div>,
  };
}
