import { MissingApprovalNotice } from "@/shared/approvals/missing-approval-notice";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { materialsApi } from "@/shared/api/generated/materials";
import { warehouseApi } from "@/shared/api/generated/warehouse";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { ConfirmActionDialog } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { RecordState } from "@/shared/workflows/record-state";
import { useVerifiedMutation } from "@/shared/workflows/use-verified-mutation";
import { formatQuantityNumber, isUnlimitedWaterStock } from "@/shared/units/quantity";
import { shelfSchema, stockDiscrepancyAudit as audit, stockDiscrepancyPath, discrepancyReasons, stockCountFormSchema,
  type StockCountValues, type DiscrepancyShelf } from "../schemas/discrepancy";
import { DiscrepancyStockPickers } from "./discrepancy-stock-pickers";

function CountForm({ shelves }: { shelves: DiscrepancyShelf[] }) {
  const navigate = useNavigate();
  const form = useForm<StockCountValues>({ resolver: zodResolver(stockCountFormSchema),
    defaultValues: { material: null, batch: null, shelf: null, count: Number.NaN, reason: "0", notes: "" } });
  const [material, batch, selected, count] = useWatch({ control: form.control, name: ["material", "batch", "shelf", "count"] });
  const shelf = selected ? shelves.find((row) => row.id === selected.value
    && row.materialBatch.id === batch?.value && row.materialBatch.material?.id === material?.value) : undefined;
  const [review, setReview] = useState<{ values: StockCountValues; shelf: DiscrepancyShelf } | null>(null);
  const command = useVerifiedMutation<DiscrepancyShelf>("CanRecordStockDiscrepancy");
  const [read] = materialsApi.useLazyGetApiV1MaterialShelfQuery();
  const [create] = warehouseApi.usePostApiV1StockDiscrepancyMutation();
  const fields: WizardField<StockCountValues>[] = [
    { type: InputTypes.NUMBER, name: "count", label: `Physical count${shelf?.uoM?.symbol ? ` (${shelf.uoM.symbol})` : " (shelf unit)"}`, min: 0, step: 0.000001, required: true },
    { type: InputTypes.RADIO, name: "reason", label: "Reason", options: discrepancyReasons.map((label, value) => ({ value: String(value), label })) },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Observation and investigation notes", required: true, rows: 4 },
  ];
  const submit = form.handleSubmit((values) => {
    if (!shelf) { form.setError("shelf", { message: "Choose an available shelf for this batch" }); return; }
    if (values.count === shelf.quantity) { form.setError("count", { message: "Record a count that differs from the system" }); return; }
    setReview({ values: structuredClone(values), shelf: structuredClone(shelf) });
  });
  return <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
    <UnsavedChangesGuard when={form.formState.isDirty && !command.attempted} />
    <DiscrepancyStockPickers form={form} shelves={shelves} materialId={material?.value} batchId={batch?.value} />
    <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
    {shelf && isUnlimitedWaterStock(shelf.quantity, shelf.uoM?.symbol) ? <p role="status">Unlimited stock. A count variance does not apply.</p>
      : shelf && Number.isFinite(count) ? <p role="status">Recorded: {formatQuantityNumber(shelf.quantity, "entered")} {shelf.uoM?.symbol}. Variance: {formatQuantityNumber(count - shelf.quantity, "calculated")} {shelf.uoM?.symbol}.</p> : null}
    <p className="text-sm text-muted-foreground">Reporting preserves the count snapshot. Only an approved reconciliation changes inventory.</p>
    <Button type="submit">Review report</Button>
    {review ? <ConfirmActionDialog title="Submit this physical count?" description={`Recorded ${isUnlimitedWaterStock(review.shelf.quantity, review.shelf.uoM?.symbol) ? "Unlimited" : formatQuantityNumber(review.shelf.quantity, "entered")}; counted ${formatQuantityNumber(review.values.count, "entered")} ${review.shelf.uoM?.symbol ?? ""}. ${review.values.notes}`}
      confirmLabel="Send for approval" busyLabel="Verifying…" destructive={false} require="CanRecordStockDiscrepancy" onClose={() => setReview(null)} onConfirm={async () => command.run(review.shelf, async () => {
        const rows = shelfSchema.array().parse(await read(audit, false).unwrap());
        const fresh = rows.find((row) => row.id === review.shelf.id);
        if (!fresh) throw new Error("This shelf batch is no longer available.");
        return fresh;
      }, async () => {
        const reason = Number(review.values.reason);
        if (reason !== 0 && reason !== 1 && reason !== 2 && reason !== 3 && reason !== 4 && reason !== 5 && reason !== 6) throw new Error("The reason is invalid.");
        const result = await create({ ...audit, domainEntitiesStockAdjustmentsCreateStockDiscrepancy: { shelfMaterialBatchId: review.shelf.id, physicalQuantity: review.values.count, reasonCode: reason, notes: review.values.notes } });
        if ("error" in result) throw new Error(apiErrorMessage(result.error));
        void navigate(stockDiscrepancyPath(result.data));
      })} /> : null}
  </form>;
}
export function CreateStockDiscrepancyPage() {
  const query = materialsApi.useGetApiV1MaterialShelfQuery(audit);
  const parsed = useMemo(() => shelfSchema.array().safeParse(query.data), [query.data]);
  return <article className="min-w-0 space-y-4"><PageHeader title="Record stock discrepancy" crumbs={[{ label: "Stock discrepancies", to: "/warehouse/stock-discrepancies" }, { label: "New report" }]} />
    <MissingApprovalNotice type="StockDiscrepancy" />
    <RecordState loading={query.isLoading} data={parsed.success ? parsed.data : null} error={query.error ? apiErrorMessage(query.error) : null} retry={() => void query.refetch()}>{(shelves) => <CountForm shelves={shelves} />}</RecordState>
  </article>;
}
