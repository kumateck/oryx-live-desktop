import { useEffect } from "react";
import { Trash2 } from "lucide-react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import type { ProductChoices } from "../hooks/use-product-choices";
import { linePacks } from "../lib/quotations";
import type { QuotationFormValues } from "../schemas/quotation-schema";

/**
 * One product line: the product, its packing style (chosen from the product's styles), the packs per shipper the style
 * carries, and the shippers and loose packs ordered.
 */
export function QuotationLine({ form, index, choices, onRemove }: { form: UseFormReturn<QuotationFormValues>; index: number; choices: ProductChoices; onRemove: (() => void) | null }) {
  const [product, packing, shippers, loose, perShipper] = useWatch({ control: form.control, name: [`lines.${index}.product`, `lines.${index}.packing`, `lines.${index}.shippers`, `lines.${index}.loose`, `lines.${index}.perShipper`] });
  const { ensurePacking, packingsOf } = choices;
  // Packing styles belong to the product: another product starts with none chosen.
  useEffect(() => {
    if (!product) return;
    void ensurePacking(product.value);
    if (form.getFieldState(`lines.${index}.product`).isDirty) { form.setValue(`lines.${index}.packing`, null); form.setValue(`lines.${index}.perShipper`, 0); }
  }, [product?.value]); // eslint-disable-line react-hooks/exhaustive-deps
  // Packs per shipper is preloaded from the packing style. A saved line keeps its own until the styles load.
  useEffect(() => {
    if (!product || !packing) return;
    const style = packingsOf(product.value).find((item) => item.value === packing.value);
    if (style) form.setValue(`lines.${index}.perShipper`, style.perShipper);
  }, [product?.value, packing?.value, packingsOf]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasShippers = perShipper > 0;
  const total = linePacks(shippers, loose, perShipper);
  const fields: WizardField<QuotationFormValues>[] = [
    { type: InputTypes.SELECT, name: `lines.${index}.product`, label: `Product ${index + 1}`, mode: "single", source: "async", loadOptions: choices.products, required: true, placeholder: "Search for a product", className: "md:col-span-2" },
    { type: InputTypes.SELECT, name: `lines.${index}.packing`, label: "Packing style", mode: "single", source: "sync", options: packingsOf(product?.value), required: true, disabled: !product, placeholder: product ? "Select a packing style" : "Choose the product first" },
    { type: InputTypes.NUMBER, name: `lines.${index}.perShipper`, label: "Pack per shipper", disabled: true, ...(packing && !hasShippers ? { description: "This packing style has no shipper size." } : {}) },
    { type: InputTypes.NUMBER, name: `lines.${index}.shippers`, label: "Shippers", min: 0, step: 1, disabled: !packing || !hasShippers },
    { type: InputTypes.NUMBER, name: `lines.${index}.loose`, label: "Loose packs", min: 0, step: 1, disabled: !packing },
  ];
  return <li className="space-y-1 rounded-md border p-3">
    <div className="flex items-start gap-2"><FormWizard form={form} fields={fields} className="min-w-0 flex-1 md:grid-cols-3 xl:grid-cols-6" />
      <Button type="button" size="icon-sm" variant="ghost" className="mt-6" aria-label={`Remove product ${index + 1}`} disabled={!onRemove} onClick={() => onRemove?.()}><Trash2 /></Button></div>
    <p role="status" className="text-sm text-muted-foreground">{total > 0 ? <>Total packs <span className="font-medium text-foreground">{total.toLocaleString()}</span></> : "Enter shippers or loose packs."}</p>
  </li>;
}
