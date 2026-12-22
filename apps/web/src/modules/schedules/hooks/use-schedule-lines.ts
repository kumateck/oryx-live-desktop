import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { mergeOrderLines, mergeScheduleLines, repeatedLine } from "../lib/schedule-line-merge";
import { batchQuantity, batchSizes, type ScheduleLine } from "../lib/schedule-products";
import { scheduleLinesFormSchema, type ScheduleLineValues, type ScheduleLinesFormValues } from "../schemas/schedule-schema";
import { useScheduleOptions } from "./use-schedule-options";

const emptyLine = (): ScheduleLineValues => ({ product: null, packing: null, sizeType: batchSizes[0], market: null, count: 1, packsNeeded: null });

/**
 * The product lines of a schedule, as their own form: used when creating a schedule and when
 * adding products to one. `read` validates the lines and returns what to send, or null when
 * something is missing (the messages are then on the fields).
 */
export function useScheduleLines() {
  const options = useScheduleOptions();
  const form = useForm<ScheduleLinesFormValues>({ resolver: zodResolver(scheduleLinesFormSchema), defaultValues: { products: [emptyLine()] } });
  const fields = useFieldArray({ control: form.control, name: "products" });

  const read = async (): Promise<ScheduleLine[] | null> => {
    let lines: ScheduleLine[] | null = null;
    await options.loadFacts(form.getValues("products").map((line) => line.product));
    await form.handleSubmit((values) => {
      const next: ScheduleLine[] = [];
      for (const [index, item] of values.products.entries()) {
        if (!item.product || !item.packing) return;
        // Full batches of the same product, style and market go on one line; the server would accept the repeat.
        const earlier = repeatedLine(values.products, index);
        if (earlier !== null) { form.setError(`products.${index}.count`, { message: `Product ${earlier + 1} already has full batches of this product, packing style and market. Add these batches there.` }); return; }
        const facts = options.facts(item.product.value);
        if (!facts) { form.setError(`products.${index}.product`, { message: "This product's batch size could not be read. Try again." }); return; }
        const quantity = batchQuantity(facts, item.sizeType.value);
        if (quantity === null) { form.setError(`products.${index}.product`, { message: "This product has no full batch size" }); return; }
        next.push({ productId: item.product.value, packingId: item.packing.value, sizeType: item.sizeType.value, marketTypeId: item.market?.value ?? null, count: item.count, quantity });
      }
      lines = next;
    })();
    return lines;
  };

  /** Adds planned lines: full batches join a line already on the list for the same product, style and market. */
  const addPlanned = (planned: readonly ScheduleLineValues[]) => {
    if (planned.length === 0) return;
    fields.replace(mergeScheduleLines(form.getValues("products"), planned));
  };

  /** Adds lines planned from production orders, in place of the lines whose packs they already include. */
  const addFromOrders = (planned: readonly ScheduleLineValues[]) => {
    if (planned.length > 0) fields.replace(mergeOrderLines(form.getValues("products"), planned));
  };

  return { form, options, fields, read, add: () => fields.append(emptyLine()), addPlanned, addFromOrders, dirty: form.formState.isDirty };
}
export type ScheduleLinesState = ReturnType<typeof useScheduleLines>;
