import { useCallback, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { useLazyReceivedBatchesQuery, useLinkGroupGoodsMutation } from "../api/group-api";
import { linkFormSchema, receivedBatchSchema, type GroupGoods, type LinkFormValues, type ReceivedBatch } from "../lib/group-goods";
import { ledgerAudit, ledgerDate, ledgerKeys, rateText, type LedgerCompany } from "../lib/ledger";

const pageSize = 20;
const batchLabel = (item: ReceivedBatch) => [item.batchNumber ?? "No number", item.material, `${rateText(item.quantity)} ${item.unit ?? ""}`.trim(), item.grnNumber, ledgerDate(item.receivedOn), item.refusal].filter(Boolean).join(" · ");

/** Says which batch of the store is the batch that was bought from the group. */
export function LinkGroupGoodsDialog({ company, goods, onClose }: { company: LedgerCompany; goods: GroupGoods; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.linkGroupGoods); const [link, linking] = useLinkGroupGoodsMutation(); const [load] = useLazyReceivedBatchesQuery();
  const [message, setMessage] = useState(""); const [differing, setDiffering] = useState<ReadonlySet<string>>(new Set());
  const form = useForm<LinkFormValues>({ resolver: zodResolver(linkFormSchema), defaultValues: { batch: null, note: "" } }); const batch = form.watch("batch"); const needsNote = batch !== null && differing.has(batch.value);
  const batches = useCallback<SelectLoader>(async (search, page, signal) => {
    const request = load({ ...ledgerAudit.groupGoods, companyId: company.id, lotId: goods.lotId, page, pageSize, ...(search ? { searchQuery: search } : {}) }); signal.addEventListener("abort", () => request.abort(), { once: true });
    const answer = await request.unwrap(); const items = receivedBatchSchema.array().parse(answer.data ?? []);
    setDiffering((known) => new Set([...known, ...items.filter((item) => item.needsNote).map((item) => item.batchId)]));
    return { options: items.map((item) => ({ value: item.batchId, label: batchLabel(item), disabled: item.refusal !== null })), hasNext: page * pageSize < (answer.totalRecordCount ?? 0), hasPrevious: page > 1 };
  }, [company.id, goods.lotId, load]);
  const fields: WizardField<LinkFormValues>[] = [
    { type: InputTypes.SELECT, name: "batch", label: "Batch the store received", mode: "single", source: "async", loadOptions: batches, required: true, placeholder: "Search by number, material or GRN", className: "md:col-span-2", description: "Batches with the same number come first. Those that cannot be linked say why." },
    { type: InputTypes.TEXTAREA, name: "note", label: "How you know these are the same goods", required: needsNote, className: "md:col-span-2", description: needsNote ? "The number or the item differs from what was bought." : "Needed only when the number or the item differs." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.batch) return;
    if (differing.has(values.batch.value) && !values.note) { form.setError("note", { message: "Say how you know that these are the same goods" }); return; }
    setMessage(""); const result = await link({ ...ledgerAudit.groupGoods, companyId: company.id, lotId: goods.lotId, domainEntitiesFinanceLedgerLinkFinanceGroupGoodsRequest: { batchId: values.batch.value, note: values.note || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Batch linked"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Link a received batch to ${goods.number}`} description={`${goods.itemName} from ${goods.seller ?? "the group"}: ${rateText(goods.bought - goods.linked)} ${goods.unit} not linked yet. Quality decisions, use and counts of the received batch then move these goods in the books.`}
    form={form} fields={fields} submitLabel="Link batch" busy={linking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
