import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { formatYieldPercent, packingDeviationSchema } from "@/shared/packing/yield-deviation";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { decisionEvidenceApi } from "../../api/decision-evidence";
import { DetailState, queryState } from "./detail-state";

const count = (value: number) => formatQuantityNumber(value, "calculated");

export function PackingDeviationDetails({ id }: { id: string }) {
  const query = decisionEvidenceApi.useDecisionEvidenceQuery({ type: "PackingDeviation", id, supplierId: null });
  const parsed = packingDeviationSchema.safeParse(query.data?.entries[0]?.data);
  return <DetailState {...queryState(query)} value={parsed.success ? parsed.data : null} label="packing deviation">{report => {
    const row = report.submission;
    const gain = row.yieldTotalQuantityPacked - report.expectedYield;
    return <div className="grid gap-3 lg:grid-cols-2">
      <DetailGroup title="Batch and measurements">
        <DetailItem label="Product" value={report.productName} />
        <DetailItem label="Batch" value={report.batchNumber} />
        <DetailItem label="Packing style" value={report.packingStyle} />
        {row.totalWeightReceived > 0 ? <>
          <DetailItem label="Received weight" value={formatQuantityNumber(row.totalWeightReceived, "entered") + " kg"} />
          <DetailItem label="Average unit weight" value={formatQuantityNumber(row.averageVolumeFilledPerBottle, "entered") + " mg"} />
        </> : <DetailItem label="Composition per bottle" value={formatQuantityNumber(row.averageVolumeFilledPerBottle, "entered") + " ml"} />}
      </DetailGroup>
      <DetailGroup title="Yield outside ±2%">
        <DetailItem label="Expected yield" value={count(report.expectedYield)} />
        <DetailItem label="Packed including samples" value={count(row.yieldTotalQuantityPacked)} />
        <DetailItem label="Gain or loss" value={count(gain) + " (" + formatYieldPercent(gain / report.expectedYield * 100) + ")"} />
        <DetailItem label="QC / retained / stability samples" value={[row.qualityControlAnalyticalSample, row.retainedSamples, row.stabilitySamples].map(count).join(" / ")} />
        <DetailItem label="Available for transfer" value={count(row.totalQuantityPacked)} />
        <DetailItem label="Production observations" value={row.percentageVarianceDescription} />
      </DetailGroup>
    </div>;
  }}</DetailState>;
}
