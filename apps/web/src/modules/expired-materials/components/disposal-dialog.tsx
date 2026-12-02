import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import type { DomainEntitiesMaterialsBatchMaterialBatchDto } from "@/shared/api/generated/materials";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { InputTypes } from "@/shared/forms/input-types";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { MaterialKind } from "@/shared/reference-data/kind-tabs";
import { toLargestUnit } from "@/shared/units/quantity";
import { stockShelfLocation } from "@/shared/warehouse/stock-location";
import { disposalApi } from "../api/disposal-api";
import { disposalAudit, disposalPermissions } from "../lib/disposals";

type Batch = DomainEntitiesMaterialsBatchMaterialBatchDto;
type DisposalShelf = { value: string; label: string; quantity: number };
const schema = z.object({
  shelf: z.object({ value: z.string(), label: z.string() }).nullable().refine((value): boolean => value !== null, "Choose a shelf with expired stock."),
  reason: z.string().trim().min(3, "Enter a disposal reason.").max(1000),
});
type Values = z.infer<typeof schema>;

export function disposalShelves(record: Batch, now = Date.now()): DisposalShelf[] {
  const expiry = Date.parse(record.effectiveExpiryDate ?? "");
  if (!Number.isFinite(expiry) || expiry > now || expiry <= Date.parse("0001-01-01T00:00:00Z")) return [];
  return (record.shelves ?? []).flatMap((shelf) => {
    const location = shelf.warehouseLocationShelf;
    if (!shelf.id || !location?.id || !(shelf.quantity && shelf.quantity > 0)) return [];
    const amount = toLargestUnit(shelf.quantity, shelf.uoM?.symbol ?? record.uoM?.symbol, "calculated")?.text ?? String(shelf.quantity);
    return [{ value: shelf.id, label: `${stockShelfLocation(location) ?? "Shelf"} · ${amount}`, quantity: shelf.quantity }];
  });
}

export function DisposalDialog({ record, kind, shelves, onClose, onDone }: {
  record: Batch; kind: MaterialKind; shelves: DisposalShelf[]; onClose: () => void; onDone: () => void;
}) {
  const permission = usePermissionAction(disposalPermissions[kind].request);
  const [requestRaw, raw] = disposalApi.useRequestRawMaterialDisposalMutation();
  const [requestPackaging, packaging] = disposalApi.useRequestPackagingMaterialDisposalMutation();
  const [message, setMessage] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { shelf: shelves.length === 1 ? shelves[0] ?? null : null, reason: "" } });
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, name: "shelf", label: "Shelf stock", source: "sync", mode: "single", options: shelves, required: true },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Disposal reason", required: true },
  ];
  const submit = async (values: Values) => {
    const shelf = shelves.find((option) => option.value === values.shelf?.value);
    if (!shelf) { setMessage("Reload the batch and choose a current shelf."); return; }
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const request = kind === 0 ? requestRaw : requestPackaging;
    const result = await request({ ...disposalAudit, domainEntitiesMaterialsBatchRequestMaterialDisposal: {
      shelfStockId: shelf.value, expectedQuantity: shelf.quantity, reason: values.reason,
    } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Disposal requested");
    onDone();
  };
  return <SettingsFormDialog title={`Request disposal · ${record.batchNumber ?? "Batch"}`}
    description="Request approval for the full expired quantity on the selected shelf. The stock remains on the shelf until permanent disposal is recorded."
    form={form} fields={fields} saving={raw.isLoading || packaging.isLoading} submitDisabled={!permission.allowed} message={message}
    submitLabel="Request disposal" onSubmit={submit} onClose={onClose} />;
}
