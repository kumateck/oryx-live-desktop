import { useMemo, useState } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { usePostApiV1ProductionScheduleBatchPlanMutation } from "../api/schedule-api";
import { audit, schedulePermissions } from "../lib/schedule-access";
import { batchPlanText, plannedLines, readBatchPlan } from "../lib/batch-plan";
import type { ScheduleLinesFormValues, ScheduleLineValues } from "../schemas/schedule-schema";

/**
 * Packs wanted of one product, turned into full batches by the server from the packing style's expected yield.
 * The planner can still change the batches afterwards; this only fills them in.
 */
export function BatchPlanControl({ form, index, onAddLines }: { form: UseFormReturn<ScheduleLinesFormValues>; index: number; onAddLines: (lines: ScheduleLineValues[]) => void }) {
  const [plan, mutation] = usePostApiV1ProductionScheduleBatchPlanMutation();
  const permission = usePermissionAction(schedulePermissions.create);
  const [result, setResult] = useState<{ text: string; problem: boolean } | null>(null);
  const [product, packing, packs] = useWatch({ control: form.control, name: [`products.${index}.product`, `products.${index}.packing`, `products.${index}.packsNeeded`] });
  const fields = useMemo((): WizardField<ScheduleLinesFormValues>[] => [
    { type: InputTypes.NUMBER, name: `products.${index}.packsNeeded`, label: "Packs needed (optional)", min: 1, step: 1 },
  ], [index]);
  const wanted = typeof packs === "number" && Number.isFinite(packs) && packs > 0 ? packs : null;

  const workOut = async () => {
    setResult(null);
    if (!product || !packing || !wanted) return;
    const denied = permission.check();
    if (denied) { setResult({ text: denied, problem: true }); return; }
    const answer = await plan({ ...audit, domainEntitiesProductionSchedulesScheduleBatchPlanRequest: { lines: [{ productId: product.value, productPackingId: packing.value, packs: wanted }] } });
    if ("error" in answer) { setResult({ text: apiErrorMessage(answer.error), problem: true }); return; }
    const planned = readBatchPlan(answer.data?.[0]);
    if (planned.kind === "planned") {
      // This line takes the full batches (or the half batch alone); a half batch after full ones gets its own line.
      const [own, ...more] = plannedLines({ product, packing, market: form.getValues(`products.${index}.market`) ?? null }, planned, wanted);
      if (own) {
        form.setValue(`products.${index}.count`, own.count, { shouldDirty: true, shouldValidate: true });
        form.setValue(`products.${index}.sizeType`, own.sizeType, { shouldDirty: true });
      }
      if (more.length) onAddLines(more);
    }
    setResult({ text: batchPlanText(planned, wanted), problem: planned.kind === "problem" });
  };

  if (!permission.allowed) return null;
  return <div className="flex flex-wrap items-end gap-2">
    <div className="w-56"><FormWizard form={form} fields={fields} /></div>
    <Button type="button" size="sm" variant="outline" disabled={!product || !packing || !wanted || mutation.isLoading} onClick={() => void workOut()}
      aria-label={`Work out batches for product ${index + 1}`}>{mutation.isLoading ? <Spinner /> : <Calculator />}Work out batches</Button>
    {result ? <p role={result.problem ? "alert" : "status"} className={result.problem ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>{result.text}</p> : null}
  </div>;
}
