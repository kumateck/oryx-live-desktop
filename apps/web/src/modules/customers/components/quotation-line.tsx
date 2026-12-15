import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useLazyResolveQuotationPriceQuery } from "../api/customer-api";
import type { useProductChoices } from "../hooks/use-product-choices";
import { lineTotal } from "../lib/customers";
import { orderedPacks, type QuotationFormValues, type QuotationLineValues } from "../schemas/customer-schema";

export const emptyLine = (): QuotationLineValues => ({ product: null, packing: null, perShipper: 0, shippers: Number.NaN, loose: Number.NaN, unitPrice: Number.NaN, discount: 0, fromAgreement: null });

/** One product line of a quotation or amendment: product, packing style, shippers and loose packs, price and discount. */
export function Line({ form, index, customerId, currency, choices, onRemove }: { form: UseFormReturn<QuotationFormValues>; index: number; customerId: string; currency: string | null; choices: ReturnType<typeof useProductChoices>; onRemove: (() => void) | null }) {
  const [resolve, resolving] = useLazyResolveQuotationPriceQuery();
  // Why the price on record cannot be used, such as a list price in another currency. Prices are never converted.
  const [refusal, setRefusal] = useState("");
  const [product, packing, shippers, loose, unitPrice, discount, perShipper, fromAgreement] = useWatch({ control: form.control, name: [`items.${index}.product`, `items.${index}.packing`, `items.${index}.shippers`, `items.${index}.loose`, `items.${index}.unitPrice`, `items.${index}.discount`, `items.${index}.perShipper`, `items.${index}.fromAgreement`] });
  const quantity = orderedPacks({ shippers, loose, perShipper });
  const { ensurePacking, packingsOf } = choices;
  // Packing styles belong to the product: another product starts with none chosen and no price.
  useEffect(() => {
    if (!product) return;
    void ensurePacking(product.value);
    if (form.getFieldState(`items.${index}.product`).isDirty) { form.setValue(`items.${index}.packing`, null); form.setValue(`items.${index}.unitPrice`, Number.NaN); form.setValue(`items.${index}.fromAgreement`, null); }
  }, [product?.value]); // eslint-disable-line react-hooks/exhaustive-deps
  // Choosing the packing style looks up the price: the customer's agreed price if one is in effect, otherwise the list price.
  useEffect(() => {
    if (!product || !packing) return;
    // A prefilled line can render before its product's packing styles load; it keeps the shipper size it came with.
    const style = packingsOf(product.value).find((item) => item.value === packing.value);
    if (style || form.getFieldState(`items.${index}.packing`).isDirty) form.setValue(`items.${index}.perShipper`, style?.perShipper ?? 0);
    if (!form.getFieldState(`items.${index}.packing`).isDirty && !Number.isNaN(form.getValues(`items.${index}.unitPrice`))) return;
    let current = true;
    setRefusal("");
    void resolve({ customerId, productId: product.value, productPackingId: packing.value }).then((result) => {
      if (current && result.error) setRefusal(apiErrorMessage(result.error));
      if (!current || !result.data || typeof result.data.unitPrice !== "number") return;
      form.setValue(`items.${index}.unitPrice`, result.data.unitPrice, { shouldValidate: true });
      form.setValue(`items.${index}.fromAgreement`, result.data.fromAgreement === true);
    });
    return () => { current = false; };
  }, [product?.value, packing?.value]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = lineTotal(quantity > 0 ? quantity : null, Number.isNaN(unitPrice) ? null : unitPrice, discount);
  const hasShippers = perShipper > 0;
  const fields: WizardField<QuotationFormValues>[] = [
    { type: InputTypes.SELECT, name: `items.${index}.product`, label: `Product ${index + 1}`, mode: "single", source: "async", loadOptions: choices.products, required: true, placeholder: "Search for a product", className: "md:col-span-2" },
    { type: InputTypes.SELECT, name: `items.${index}.packing`, label: "Packing style", mode: "single", source: "sync", options: packingsOf(product?.value), required: true, disabled: !product, placeholder: product ? "Select a packing style" : "Choose the product first" },
    { type: InputTypes.NUMBER, name: `items.${index}.shippers`, label: "Shippers", min: 0, step: 1, disabled: !packing || !hasShippers,
      ...(hasShippers ? { description: `${perShipper.toLocaleString()} packs each.` } : packing ? { description: "This packing style has no shipper size." } : {}) },
    { type: InputTypes.NUMBER, name: `items.${index}.loose`, label: "Loose packs", min: 0, step: 1, disabled: !packing,
      ...(hasShippers ? { description: `Fewer than ${perShipper.toLocaleString()}.` } : {}) },
    { type: InputTypes.NUMBER, name: `items.${index}.unitPrice`, label: `Price per pack${currency ? ` (${currency})` : ""}`, min: 0, description: "The price of one pack. Leave empty to use the price on record." },
    { type: InputTypes.NUMBER, name: `items.${index}.discount`, label: "Discount %", min: 0, max: 100 },
  ];
  return <li className="space-y-2 rounded-md border p-3">
    <div className="flex items-start gap-2"><FormWizard form={form} fields={fields} className="min-w-0 flex-1 md:grid-cols-3 xl:grid-cols-6" />
      <Button type="button" size="icon-sm" variant="ghost" className="mt-6" aria-label={`Remove item ${index + 1}`} disabled={!onRemove} onClick={() => onRemove?.()}><Trash2 /></Button></div>
    <p role="status" className="text-sm text-muted-foreground">{quantity > 0 ? <>Total packs <span className="font-medium text-foreground">{quantity.toLocaleString()}</span>{hasShippers ? ` (${(Number.isFinite(shippers) ? shippers : 0).toLocaleString()} × ${perShipper.toLocaleString()} + ${(Number.isFinite(loose) ? loose : 0).toLocaleString()} loose)` : ""} · </> : null}
      {!packing ? "Choose the packing style to see the price." : resolving.isFetching ? "Looking up the price…" : refusal ? `${refusal} Enter the price to use.` : fromAgreement === true ? "The customer's agreed price is filled in." : fromAgreement === false ? "The product's list price is filled in." : "No price on record."}
      {total !== null ? <> · line total <span className="font-medium text-foreground">{formatMoney(total, currency)}</span></> : null}</p>
  </li>;
}
