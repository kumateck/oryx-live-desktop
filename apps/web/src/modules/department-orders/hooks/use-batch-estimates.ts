import { useEffect, useMemo, useState } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { usePostApiV1ProductionScheduleBatchPlanMutation } from "../api/department-order-api";
import { departmentOrderPermissions } from "../lib/department-orders";
import type { DepartmentOrderLine } from "../schemas/department-order-schema";

export type BatchEstimate = { kind: "plan"; full: number; half: boolean } | { kind: "problem"; problem: string };

/**
 * The batches still to make for each product, from the server's batch plan (the packing style's expected yield).
 * Only asked for by users who may plan schedules, since the plan is part of scheduling; others see no estimate.
 */
export function useBatchEstimates(lines: readonly DepartmentOrderLine[], audit: { module: string; subModule: string }): ReadonlyMap<string, BatchEstimate> | null {
  const { has } = useAccess();
  const allowed = has(departmentOrderPermissions.planBatches);
  const [plan] = usePostApiV1ProductionScheduleBatchPlanMutation();
  const [estimates, setEstimates] = useState<ReadonlyMap<string, BatchEstimate> | null>(null);
  const wanted = useMemo(() => lines.flatMap((line) => line.product.id && line.product.packingId && line.remaining > 0
    ? [{ key: line.key, productId: line.product.id, productPackingId: line.product.packingId, packs: line.remaining }] : []), [lines]);
  const request = JSON.stringify(wanted);
  useEffect(() => {
    if (!allowed || wanted.length === 0) { setEstimates(null); return; }
    let current = true;
    void plan({ ...audit, domainEntitiesProductionSchedulesScheduleBatchPlanRequest: { lines: wanted.map(({ key: _key, ...line }) => line) } }).then((result) => {
      if (!current || "error" in result || !Array.isArray(result.data)) return;
      const map = new Map<string, BatchEstimate>();
      result.data.forEach((row, index) => {
        const key = wanted[index]?.key;
        if (!key) return;
        map.set(key, row.problem ? { kind: "problem", problem: row.problem } : { kind: "plan", full: row.fullBatches ?? 0, half: row.halfBatch === true });
      });
      setEstimates(map);
    });
    return () => { current = false; };
    // The request text stands for the lines asked about.
  }, [allowed, request, plan, audit.module, audit.subModule]); // eslint-disable-line react-hooks/exhaustive-deps
  return estimates;
}
