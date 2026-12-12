import { useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { PermissionRequirement } from "@/shared/auth/access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { crewApi, crewPermissions, crewsSchema, patternPermissions, patternsSchema } from "@/shared/shifts/crew-api";
import { mondayOf } from "@/shared/shifts/pattern";
import { RosterOutcome } from "@/shared/shifts/roster-outcome";
import { publishedChangeKeys, useChangeReason } from "@/shared/shifts/use-change-reason";
import { rosterResultSchema, rosterUnreported, type RosterResult } from "@/shared/shifts/roster-result";
import { useShiftCategories } from "../hooks/use-shift-categories";
import type { Schedule } from "../schemas/contracts";
import { crewRosterBody, crewRosterSchema, type CrewRosterValues } from "../schemas/crew-roster";
import { CrewStarts } from "./crew-starts";

/** Rostering is one task; the other keys read the choices the form offers. */
export const rosterCrewsRequirement = (schedule: Schedule): PermissionRequirement => ({ kind: "all", permissions: ["CanCreateShiftSchedule", crewPermissions.view, patternPermissions.view, "CanViewShiftCategories", ...publishedChangeKeys(schedule)] });

export function RosterCrewsDialog({ schedule, onClose }: { schedule: Schedule; onClose: () => void }) {
  const gate = usePermissionAction(rosterCrewsRequirement(schedule));
  const change = useChangeReason(schedule);
  const categories = useShiftCategories();
  const crewQuery = crewApi.useShiftCrewsQuery({ departmentId: schedule.departmentId });
  const patternQuery = crewApi.useShiftPatternsQuery();
  const crews = useMemo(() => crewsSchema.safeParse(crewQuery.currentData), [crewQuery.currentData]);
  const patterns = useMemo(() => patternsSchema.safeParse(patternQuery.data), [patternQuery.data]);
  const [roster, { isLoading: busy }] = crewApi.useRosterCrewsMutation();
  const sent = useRef(false);
  const [message, setMessage] = useState("");
  const [outcome, setOutcome] = useState<RosterResult | null>(null);
  const form = useForm<CrewRosterValues>({ resolver: zodResolver(crewRosterSchema), defaultValues: { pattern: null, category: null, start: mondayOf(schedule.startDate), crews: [], replace: false } });
  const [patternId, chosen] = [useWatch({ control: form.control, name: "pattern" })?.value, useWatch({ control: form.control, name: "crews" })];
  const pattern = patterns.success ? patterns.data.find((item) => item.id === patternId) : undefined;
  const days = pattern?.days ?? [];
  // A shorter pattern may not have the day a crew was set to.
  const starts = chosen.map((crew) => crew.day <= Math.max(days.length, 1) ? crew : { ...crew, day: 1 });
  const loading = crewQuery.isLoading || patternQuery.isLoading;
  const unavailable = categories.error || crewQuery.error || patternQuery.error || (!loading && (!crews.success || !patterns.success));
  const fields: WizardField<CrewRosterValues>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "pattern", label: "Shift pattern", required: true, options: patterns.success ? patterns.data.map((item) => ({ value: item.id, label: item.name })) : [] },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "category", label: "Shift category", required: true, options: categories.options },
    { type: InputTypes.DATE, name: "start", label: "First day of the pattern", required: true, description: "Use the same date again on the next schedule to carry the rotation on without a break." },
    { type: InputTypes.SWITCH, name: "replace", label: "Replace their current shifts", description: "Takes these crews' remaining shifts off this schedule first. Anyone who cannot be rostered keeps theirs." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const body = crewRosterBody({ ...values, crews: starts });
    if (!body || sent.current) return;
    const refused = gate.check() ?? change.problem();
    if (refused) { setMessage(refused); return; }
    setMessage("");
    sent.current = true;
    const result = await roster({ scheduleId: schedule.id, body: { ...body, ...change.body } });
    if ("error" in result) {
      setMessage(apiErrorMessage(result.error));
      // The server saves all of it or none, so a refusal can be corrected and sent again. With no answer it may have been saved.
      sent.current = !(result.error && "status" in result.error && typeof result.error.status === "number" && result.error.status < 500);
      return;
    }
    const reported = rosterResultSchema.safeParse(result.data);
    if (reported.success) setOutcome(reported.data); else setMessage(rosterUnreported);
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Roster crews · {schedule.scheduleName}</DialogTitle>
        <DialogDescription>Each crew follows the pattern until the schedule ends, except public holidays and approved leave. Anyone who would go over the working-hours or rest limits is left out, and you are told why.</DialogDescription></DialogHeader>
      {outcome ? <><DialogBody><RosterOutcome result={outcome} /></DialogBody><DialogFooter><Button onClick={onClose}>Done</Button></DialogFooter></>
        : <form noValidate className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { void submit(event); }}>
          <DialogBody className="space-y-4">
            <fieldset disabled={busy || !gate.allowed || Boolean(unavailable)} className="space-y-4">
              <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
              {pattern?.problem ? <p role="alert" className="text-sm text-destructive">This pattern is over the limits: {pattern.problem}</p> : null}
              {pattern?.warnings.map((warning) => <p key={warning} className="text-sm text-muted-foreground">{warning}</p>)}
              {crews.success && !crews.data.length ? <p role="status" className="text-sm">This department has no crews yet. Add them under Shift crews.</p>
                : crews.success ? <CrewStarts crews={crews.data} days={days} value={starts} onChange={(next) => form.setValue("crews", next, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })} error={form.formState.errors.crews?.message} /> : null}
              {change.field}
            </fieldset>
            {loading ? <p role="status" className="text-sm text-muted-foreground">Loading crews and patterns…</p> : unavailable ? <p role="alert">The crews, patterns or categories could not be loaded. Close and retry.</p> : null}
            {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
          </DialogBody>
          <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
            <Button disabled={busy || loading || !gate.allowed || Boolean(unavailable)}>{busy ? "Rostering…" : "Roster crews"}</Button></DialogFooter>
        </form>}
    </DialogContent>
  </Dialog>;
}
