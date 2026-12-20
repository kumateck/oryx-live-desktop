import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMonthYear } from "@/shared/format/dates";
import { useGetApiV1ShippingBatchSubstitutionsCandidatesQuery, usePostApiV1ShippingBatchSubstitutionsMutation } from "../api/shipping-api";
import { candidatesSchema, shippingAudit, shippingKeys } from "../lib/shipping";

/** Record Batch Substitution: a packing list's undispatched batch, a replacement of the same product and packing, the packs and the reason. */
export function SubstitutionDialog({ onClose }: { onClose: () => void }) {
  const query = useGetApiV1ShippingBatchSubstitutionsCandidatesQuery({ ...shippingAudit });
  const lists = useMemo(() => { const parsed = candidatesSchema.safeParse(query.data ?? []); return parsed.success ? parsed.data : []; }, [query.data]);
  const [listId, setListId] = useState("");
  const [originalId, setOriginalId] = useState("");
  const [replacementId, setReplacementId] = useState("");
  const [packs, setPacks] = useState(0);
  const [reason, setReason] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const [request, requesting] = usePostApiV1ShippingBatchSubstitutionsMutation();
  const permission = usePermissionAction(shippingKeys.requestSubstitution);
  const list = lists.find((item) => item.id === listId) ?? null;
  const original = list?.batches.find((batch) => batch.finishedGoodsTransferNoteId === originalId) ?? null;
  const replacement = original?.replacements.find((batch) => batch.finishedGoodsTransferNoteId === replacementId) ?? null;
  const limit = Math.min(original?.packs ?? 0, replacement?.availablePacks ?? 0);
  const submit = async () => {
    const found: string[] = [];
    if (!list || !original || !replacement) found.push("Choose the packing list, the batch to replace and its replacement.");
    if (!Number.isInteger(packs) || packs <= 0) found.push("Enter the whole packs to substitute.");
    else if (original && replacement && packs > limit) found.push(`No more than ${limit.toLocaleString()} packs can be substituted.`);
    if (!reason.trim()) found.push("Give the reason for the substitution.");
    setProblems(found);
    if (found.length > 0 || !list || !original || !replacement) return;
    const denied = permission.check();
    if (denied) { setProblems([denied]); return; }
    const result = await request({ ...shippingAudit, domainEntitiesShippingRequestBatchSubstitution: { allocateProductionOrderId: list.id,
      originalNoteId: original.finishedGoodsTransferNoteId, replacementNoteId: replacement.finishedGoodsTransferNoteId, packs, reason: reason.trim() } });
    if ("error" in result) { setProblems([apiErrorMessage(result.error)]); return; }
    toast.success("Batch substitution sent for approval");
    onClose();
  };
  const pick = (setter: (value: string) => void, ...clear: ((value: string) => void)[]) => (value: string) => { setter(value); clear.forEach((reset) => reset("")); };
  return <Dialog open onOpenChange={(open) => { if (!open && !requesting.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Record Batch Substitution</DialogTitle><DialogDescription>Swap packs of a batch not yet dispatched for another batch of the same product and packing style.</DialogDescription></DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <DialogBody className="space-y-3">
          {query.error ? <p role="alert" className="text-sm text-destructive">{apiErrorMessage(query.error)}</p> : null}
          <Field><FieldLabel>Packing list</FieldLabel>
            <Select value={listId} onValueChange={pick(setListId, setOriginalId, setReplacementId)}><SelectTrigger aria-label="Packing list"><SelectValue placeholder={query.isLoading ? "Loading…" : lists.length ? "Choose a packing list" : "No packing list can be changed"} /></SelectTrigger>
              <SelectContent>{lists.map((item) => <SelectItem key={item.id} value={item.id}>{item.code ?? "Packing list"} · {item.customerName ?? ""}</SelectItem>)}</SelectContent></Select></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field><FieldLabel>Original batch</FieldLabel>
              <Select value={originalId} onValueChange={pick(setOriginalId, setReplacementId)} disabled={!list}><SelectTrigger aria-label="Original batch"><SelectValue placeholder="Choose a batch" /></SelectTrigger>
                <SelectContent>{(list?.batches ?? []).map((batch) => <SelectItem key={batch.finishedGoodsTransferNoteId} value={batch.finishedGoodsTransferNoteId}>
                  {batch.batchNumber ?? "No number"} · {batch.productName ?? ""} ({batch.packs.toLocaleString()} packs)</SelectItem>)}</SelectContent></Select></Field>
            <Field><FieldLabel>Replacement batch</FieldLabel>
              <Select value={replacementId} onValueChange={setReplacementId} disabled={!original}><SelectTrigger aria-label="Replacement batch"><SelectValue placeholder={original && original.replacements.length === 0 ? "No suitable batch in stock" : "Choose a batch"} /></SelectTrigger>
                <SelectContent>{(original?.replacements ?? []).map((batch) => <SelectItem key={batch.finishedGoodsTransferNoteId} value={batch.finishedGoodsTransferNoteId}>
                  {batch.batchNumber ?? "No number"} · EXP {formatMonthYear(batch.expiryDate) ?? "–"} ({batch.availablePacks.toLocaleString()} available)</SelectItem>)}</SelectContent></Select></Field>
          </div>
          <Field><FieldLabel htmlFor="swap-packs">Packs{replacement ? ` (up to ${limit.toLocaleString()})` : ""}</FieldLabel>
            <Input id="swap-packs" type="number" min={1} max={limit || undefined} step={1} className="w-40" value={packs} onChange={(event) => setPacks(Math.floor(Number(event.target.value) || 0))} /></Field>
          <Field><FieldLabel htmlFor="swap-reason">Reason</FieldLabel><Textarea id="swap-reason" rows={2} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} /></Field>
          {problems.length > 0 ? <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-destructive">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={requesting.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={requesting.isLoading}>{requesting.isLoading ? "Sending…" : "Record Substitution"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
