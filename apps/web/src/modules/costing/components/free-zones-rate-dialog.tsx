import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatDate } from "@/shared/format/dates";
import { formatMoney } from "@/shared/procurement/price";
import { useFreeZonesRatesQuery, useSetFreeZonesRateMutation } from "../api/landed-cost-api";
import { useCurrencyOptions } from "../hooks/use-costing-choices";
import { costingAudit } from "../lib/costing";
import { freeZonesRateFormSchema, freeZonesRateSchema, landedCostKeys, type FreeZonesRateFormValues } from "../lib/landed-costs";
import { dateOnly } from "../lib/price-lists";

/** Sets the free zones fee per sea container from a date on. Earlier fees stay for the consignments they applied to. */
export function FreeZonesRateDialog({ onClose }: { onClose: () => void }) {
  const permission = usePermissionAction(landedCostKeys.setRate);
  const currencies = useCurrencyOptions();
  const query = useFreeZonesRatesQuery({ ...costingAudit });
  const rates = useMemo(() => freeZonesRateSchema.array().safeParse(query.data ?? []), [query.data]);
  const [save, saving] = useSetFreeZonesRateMutation();
  const [message, setMessage] = useState("");
  const form = useForm<FreeZonesRateFormValues>({ resolver: zodResolver(freeZonesRateFormSchema), defaultValues: { amount: Number.NaN, currency: null, from: null } });
  const fields: WizardField<FreeZonesRateFormValues>[] = [
    { type: InputTypes.NUMBER, name: "amount", label: "Fee per container", min: 0, required: true, description: "The same for 20 and 40 foot containers." },
    { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options, required: true, placeholder: "Select a currency" },
    { type: InputTypes.DATE, name: "from", label: "Starts on", required: true, description: "Used for shipments cleared on or after this date." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.currency || !values.from) return;
    setMessage("");
    const result = await save({ ...costingAudit, domainEntitiesCostingSetFreeZonesRateRequest: { amountPerContainer: values.amount, currencyId: values.currency.value, effectiveDate: dateOnly(values.from) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Free zones fee saved");
    onClose();
  });
  const list = rates.success ? rates.data : [];
  return <FormDialog allowed={permission.allowed} title="Free zones fee for sea" description="Added to every consignment received by sea, for each container. Costs already posted keep the fee they used."
    form={form} fields={fields} submitLabel="Save fee" busy={saving.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={query.error ? <p role="alert" className="text-sm text-destructive">{apiErrorMessage(query.error)}</p> : list.length ? <section aria-label="Fees set so far" className="border-t pt-3 text-sm">
      <h3 className="font-medium">Fees set so far</h3><ul>{list.map((rate) => <li key={rate.id} className="flex justify-between gap-3"><span>From {formatDate(rate.effectiveDate)}</span>
        <span>{formatMoney(rate.amountPerContainer, rate.currency)}</span></li>)}</ul></section> : null} />;
}
