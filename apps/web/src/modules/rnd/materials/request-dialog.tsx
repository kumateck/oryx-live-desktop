import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { rndApi } from "@/shared/api/generated/rnd";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { choiceSchema } from "@/shared/hr/hr-records";
import { InputTypes } from "@/shared/forms/input-types";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { ActionForm } from "../components/action-form";
import { keys } from "../lib/access";
import { audit, type Trial, type TrialStock } from "../lib/api";
import { amount, maybeNumber, orNull } from "../lib/values";

/** A material the trial can ask for, in the unit the department keeps it in. */
export interface Askable { id: string; unitId: string; name: string; unit: string; inFormula: boolean; needed: number | null; asked: number; available: number }
export const askable = (stock: readonly TrialStock[]): Askable[] => stock.flatMap((row) => row.materialId && row.uoMId ? [{ id: row.materialId, unitId: row.uoMId, name: row.materialName ?? "Material", unit: row.unit ?? "", inFormula: row.inFormula === true, needed: row.needed ?? null, asked: row.asked ?? 0, available: row.available ?? 0 }] : []);
/** What the formula still needs, after what was asked for already. */
export const stillNeeded = (row: Askable): number | null => { const rest = row.needed === null ? null : Number((row.needed - row.asked).toPrecision(12)); return rest !== null && rest > 0 ? rest : null; };

const schema = (rows: ReadonlyMap<string, Askable>) => z.object({ packaging: z.array(choiceSchema), quantities: z.record(z.string(), maybeNumber) }).superRefine(({ packaging, quantities }, check) => {
  const shown = new Set(packaging.map((item) => item.value));
  let some = false;
  for (const [id, row] of rows) {
    if (!row.inFormula && !shown.has(id)) continue;
    const quantity = quantities[id] ?? Number.NaN, fail = (message: string) => check.addIssue({ code: "custom", path: ["quantities", id], message });
    if (quantity < 0) fail("Enter more than zero"); else if (quantity > row.available) fail(`Only ${amount(row.available, row.unit) ?? "0"} is free`);
    if (quantity > 0) some = true; else if (!row.inFormula) fail("Enter how many are needed");
  }
  if (!some && shown.size === 0) check.addIssue({ code: "custom", path: ["quantities", [...rows.values()].find((row) => row.inFormula)?.id ?? ""], message: "Enter at least one quantity" });
});
type Values = z.infer<ReturnType<typeof schema>>;

function RequestForm({ trial, stock, onClose }: { trial: Trial; stock: readonly TrialStock[]; onClose: () => void }) {
  const [request] = rndApi.usePostApiV1RndTrialsByTrialIdRequisitionsMutation();
  const [rows] = useState(() => new Map(askable(stock).map((row) => [row.id, row])));
  const missing = stock.filter((row) => !row.uoMId).map((row) => row.materialName ?? "Material");
  const resolver = useMemo(() => zodResolver(schema(rows)), [rows]);
  const form = useForm<Values>({ resolver, defaultValues: { packaging: [], quantities: Object.fromEntries([...rows.values()].map((row) => [row.id, row.inFormula ? stillNeeded(row) ?? Number.NaN : Number.NaN])) } });
  const picked = useWatch({ control: form.control, name: "packaging" });
  const others = [...rows.values()].filter((row) => !row.inFormula), shown = [...rows.values()].filter((row) => row.inFormula || picked.some((item) => item.value === row.id));
  const fields: WizardField<Values>[] = [
    ...shown.map((row) => ({ type: InputTypes.NUMBER, name: `quantities.${row.id}`, label: `${row.name}, ${row.unit}`, min: 0, required: !row.inFormula,
      description: [row.needed === null ? "" : `Needs ${amount(row.needed, row.unit) ?? ""}.`, row.asked > 0 ? `${amount(row.asked, row.unit) ?? ""} asked for.` : "", `${amount(row.available, row.unit) ?? "0"} free.`].filter(Boolean).join(" ") } as const)),
    ...(others.length ? [{ type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "packaging", label: "Packaging", options: others.map((row) => ({ value: row.id, label: row.name })), placeholder: "Add packaging for this trial", className: "md:col-span-2" } as const] : []),
  ];
  return <ActionForm require={keys.requestMaterial} title="Ask for material" description={`Raw material and packaging go to the ${trial.department?.name ?? "department"} warehouse as stock requisitions. Leave empty what you do not need.`} form={form} fields={fields} wide submitLabel="Send requisition" done="Requisition sent" onClose={onClose}
    footnote={<>{missing.length ? <p role="status" className="text-sm">{trial.department?.name ?? "The department"} does not keep {missing.join(", ")}.</p> : null}<p className="text-sm text-muted-foreground">The batches are set aside for you: returned stock first, then the earliest expiry.</p></>}
    run={(values) => request({ ...audit, trialId: trial.id ?? "", domainEntitiesRndMaterialsRequestRndMaterialsRequest: { items: shown.flatMap((row) => { const quantity = orNull(values.quantities[row.id] ?? Number.NaN); return quantity ? [{ materialId: row.id, uoMId: row.unitId, quantity }] : []; }) } })} />;
}

/** Asks the trial's department for material by name and quantity, as a production plan does. */
export function RequestMaterialDialog({ trial, onClose }: { trial: Trial; onClose: () => void }) {
  const query = rndApi.useGetApiV1RndTrialsByTrialIdStockQuery({ ...audit, trialId: trial.id ?? "" }, { refetchOnMountOrArgChange: true });
  if (query.data && !query.isFetching && askable(query.data).length) return <RequestForm trial={trial} stock={query.data} onClose={onClose} />;
  const problem = query.error ? apiErrorMessage(query.error) : query.data && !query.isFetching ? `${trial.department?.name ?? "The department"} does not keep any material of this formula.` : null;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-3xl"><DialogHeader><DialogTitle>Ask for material</DialogTitle><DialogDescription>{problem ?? "Reading what the store has free…"}</DialogDescription></DialogHeader>
    {problem ? null : <Skeleton className="h-40 w-full" />}</DialogContent></Dialog>;
}
