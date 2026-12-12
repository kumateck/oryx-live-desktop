import { z } from "zod";
import { day } from "@/shared/shifts/calendar";
import type { Handover, HandoverBody, HandoverOptions } from "@/shared/shift-handover/handover-api";

const option = z.object({ value: z.string().min(1), label: z.string() });
const chosen = (message: string) => option.nullable().refine((value): boolean => Boolean(value), message);
const notes = z.string().max(4000, "Keep this under 4000 characters");
/** `batchNotes` holds the note on each chosen batch, by the id of its production run. */
export const handoverFormSchema = z.object({
  department: chosen("Choose the department"), line: chosen("Choose the line or room"), date: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the day"),
  outgoing: chosen("Choose the shift that is leaving"), incoming: chosen("Choose the shift coming in"),
  workDone: notes, problems: notes, equipment: notes, safety: notes,
  batches: z.array(option), batchNotes: z.record(z.string(), z.string().max(2000, "Keep the note under 2000 characters").optional()),
}).refine((values) => !values.outgoing || values.outgoing.value !== values.incoming?.value, { path: ["incoming"], message: "Choose a different shift from the one leaving" });
export type HandoverFormValues = z.infer<typeof handoverFormSchema>;
export type OpenBatch = HandoverOptions["departments"][number]["openBatches"][number];

export const batchLabel = (batch: OpenBatch): string => [`${batch.batchNumber}, ${batch.productName}`, batch.stepName].filter(Boolean).join(" · ");
const batchOption = (batch: OpenBatch) => ({ value: batch.productionActivityId, label: batchLabel(batch) });
export const batchOptions = (batches: readonly OpenBatch[]) => batches.map(batchOption);

const written = (value: string): Date => {
  const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : new Date(value);
};
export function handoverValues(item: Handover | null): HandoverFormValues {
  return {
    department: item ? { value: item.departmentId, label: item.departmentName } : null, line: item ? { value: item.shiftCategoryId, label: item.lineName } : null, date: item ? written(item.date) : new Date(),
    outgoing: item ? { value: item.outgoingShiftTypeId, label: item.outgoingShift } : null, incoming: item ? { value: item.incomingShiftTypeId, label: item.incomingShift } : null,
    workDone: item?.workDone ?? "", problems: item?.problems ?? "", equipment: item?.equipment ?? "", safety: item?.safety ?? "",
    batches: batchOptions(item?.batches ?? []), batchNotes: Object.fromEntries((item?.batches ?? []).map((batch) => [batch.productionActivityId, batch.note ?? ""])),
  };
}
const orNull = (value: string | undefined): string | null => value?.trim() || null;
/** Null while something the server needs is still missing. */
export function handoverBody(values: HandoverFormValues): HandoverBody | null {
  if (!values.department || !values.line || !values.date || !values.outgoing || !values.incoming) return null;
  return {
    departmentId: values.department.value, shiftCategoryId: values.line.value, date: `${day(values.date)}T00:00:00Z`, outgoingShiftTypeId: values.outgoing.value, incomingShiftTypeId: values.incoming.value,
    workDone: orNull(values.workDone), problems: orNull(values.problems), equipment: orNull(values.equipment), safety: orNull(values.safety),
    batches: values.batches.map((batch) => ({ productionActivityId: batch.value, note: orNull(values.batchNotes[batch.value]) })),
  };
}
