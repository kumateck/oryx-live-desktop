import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useEditAssetMutation } from "../api/ledger-api";
import { useAssetSearches } from "../hooks/use-asset-options";
import type { Asset } from "../lib/assets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

const words = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
const editSchema = z.object({ name: words(200).min(1, "Name the asset"), serial: words(100), equipment: z.object({ value: z.string(), label: z.string() }).nullable(), note: words(1000) });
type EditValues = z.infer<typeof editSchema>;

/** What describes the asset. Its amounts, life and place change by a request that another person approves. */
export function AssetEditDialog({ company, asset, onClose }: { company: LedgerCompany; asset: Asset; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editAsset); const search = useAssetSearches(company);
  const [edit, editing] = useEditAssetMutation(); const [message, setMessage] = useState("");
  const form = useForm<EditValues>({ resolver: zodResolver(editSchema), defaultValues: { name: asset.name, serial: asset.serialNumber ?? "", note: asset.note ?? "", equipment: asset.equipment ? { value: asset.equipment.id, label: [asset.equipment.number, asset.equipment.name].filter(Boolean).join(" ") || "Unnamed" } : null } });
  const fields: WizardField<EditValues>[] = [{ type: InputTypes.TEXT, name: "name", label: "Name", required: true }, { type: InputTypes.TEXT, name: "serial", label: "Serial number" },
    { type: InputTypes.SELECT, name: "equipment", label: "Equipment record", mode: "single", source: "async", loadOptions: search.equipment, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "note", label: "Note", className: "md:col-span-2" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await edit({ ...ledgerAudit.assets, companyId: company.id, id: asset.id, domainEntitiesFinanceLedgerEditFinanceAssetRequest: { name: values.name, serialNumber: values.serial || null, note: values.note || null, equipmentId: values.equipment?.value ?? null, version: asset.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Details saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Details of ${asset.number}`} description="No amount changes, so nobody has to approve this." form={form} fields={fields} submitLabel="Save" busy={editing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
