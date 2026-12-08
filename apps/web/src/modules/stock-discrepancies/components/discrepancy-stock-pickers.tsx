import { useId, useMemo } from "react";
import { useController, type UseFormReturn } from "react-hook-form";
import { FieldFrame } from "@/shared/forms/field-frame";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { formatQuantityNumber } from "@/shared/units/quantity";
import type { DiscrepancyShelf, StockCountValues } from "../schemas/discrepancy";

type PickerName = "material" | "batch" | "shelf";
type Form = UseFormReturn<StockCountValues>;

function StockPicker({ form, name, label, options, disabled, onChange }: {
  form: Form; name: PickerName; label: string; options: SelectOption[];
  disabled?: boolean; onChange?: () => void;
}) {
  const id = useId();
  const { field, fieldState } = useController({ control: form.control, name });
  const error = fieldState.error?.message;
  return <FieldFrame id={id} label={label} required error={error}>
    <SearchableSelect id={id} label={label} ref={field.ref} options={options} value={field.value} disabled={disabled}
      placeholder={`Choose ${name === "material" ? "a material" : name === "batch" ? "a batch" : "a shelf"}`}
      aria-required aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
      onChange={(option) => {
        if (option?.value === field.value?.value) return;
        field.onChange(option);
        onChange?.();
      }} />
  </FieldFrame>;
}

export function DiscrepancyStockPickers({ form, shelves, materialId, batchId }: {
  form: Form; shelves: DiscrepancyShelf[]; materialId: string | undefined; batchId: string | undefined;
}) {
  const materials = useMemo(() => {
    const options = new Map<string, SelectOption>();
    for (const { materialBatch: { material } } of shelves) {
      if (!material?.id) continue;
      const label = [material.code, material.name].filter(Boolean).join(" · ") || "Unnamed material";
      options.set(material.id, { value: material.id, label });
    }
    return Array.from(options.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [shelves]);
  const materialShelves = useMemo(() => materialId ? shelves.filter((row) => row.materialBatch.material?.id === materialId) : [], [shelves, materialId]);
  const batches = useMemo(() => {
    const options = new Map<string, SelectOption>();
    for (const { materialBatch: batch } of materialShelves) {
      const label = [batch.batchNumber || "Unnumbered batch", batch.arNumber].filter(Boolean).join(" · ");
      options.set(batch.id, { value: batch.id, label });
    }
    return Array.from(options.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [materialShelves]);
  const locations = useMemo(() => batchId ? materialShelves.filter((row) => row.materialBatch.id === batchId).map((row) => {
    const shelf = row.warehouseLocationShelf;
    const rack = shelf?.warehouseLocationRack;
    const location = [rack?.warehouseLocation?.warehouse?.name, rack?.name, shelf?.name || shelf?.code || "Unnamed shelf"].filter(Boolean).join(" / ");
    const quantity = formatQuantityNumber(row.quantity, "entered");
    return { value: row.id, label: `${location} · ${quantity} ${row.uoM?.symbol ?? ""}`.trim() };
  }) : [], [materialShelves, batchId]);
  const resetShelf = () => {
    form.setValue("shelf", null, { shouldDirty: true });
    form.setValue("count", Number.NaN, { shouldDirty: true });
    form.clearErrors(["shelf", "count"]);
  };
  return <div className="grid gap-3 md:grid-cols-3">
    <StockPicker form={form} name="material" label="Material" options={materials} onChange={() => {
      form.setValue("batch", null, { shouldDirty: true });
      form.clearErrors("batch");
      resetShelf();
    }} />
    <StockPicker form={form} name="batch" label="Batch" options={batches} disabled={!materialId} onChange={resetShelf} />
    <StockPicker form={form} name="shelf" label="Shelf" options={locations} disabled={!batchId} onChange={() => {
      form.setValue("count", Number.NaN, { shouldDirty: true });
      form.clearErrors("count");
    }} />
  </div>;
}
