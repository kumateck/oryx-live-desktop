import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { dateOnly } from "../lib/price-lists";
import { useAttachCustomerPoMutation, useLazyCommercialTransactionQuery, useCommercialTransactionQuery, useRecordCustomerPoMutation } from "../api/commercial-transaction-api";
import { sharedNumber, commercialAudit, commercialKeys, customerPoSchema, detailSchema, matchingPoLines, type CustomerPoValues } from "../lib/commercial-transactions";
import { linePrice, packs } from "./commercial-cells";

const fields: readonly WizardField<CustomerPoValues>[] = [
  { type: InputTypes.TEXT, name: "customerPoNumber", label: "Customer PO number", required: true },
  { type: InputTypes.DATE, name: "customerPoDate", label: "PO date", required: true },
  { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", className: "md:col-span-2" },
];

/** "Record PO": the customer's PO number, date and file, and its packs for each PFI line, reconciled by the server. */
export function RecordPoDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const permission = usePermissionAction(commercialKeys.recordPo);
  const query = useCommercialTransactionQuery({ ...commercialAudit, id });
  const [reload] = useLazyCommercialTransactionQuery();
  const [attach] = useAttachCustomerPoMutation();
  const [record] = useRecordCustomerPoMutation();
  const parsed = useMemo(() => query.currentData ? detailSchema.safeParse(query.currentData) : null, [query.currentData]);
  const detail = parsed?.success ? parsed.data : null;
  const [file, setFile] = useState<File | null>(null);
  const [poPacks, setPoPacks] = useState<ReadonlyMap<string, number>>(new Map());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const form = useForm<CustomerPoValues>({ resolver: zodResolver(customerPoSchema), defaultValues: { customerPoNumber: "", customerPoDate: new Date(), notes: "" } });
  const submit = form.handleSubmit(async (values) => {
    if (!detail) return;
    if (!file) { setMessage("Attach the customer's purchase order."); return; }
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setBusy(true); setMessage("");
    try {
      const attached = await attach({ ...commercialAudit, id, file });
      if ("error" in attached) { setMessage(apiErrorMessage(attached.error)); return; }
      const fresh = detailSchema.safeParse((await reload({ ...commercialAudit, id })).data);
      const newest = fresh.success ? fresh.data.attachments.find((item) => item.name === file.name) ?? fresh.data.attachments[0] : undefined;
      if (!fresh.success || !newest) { setMessage("The file was attached but could not be found. Reload and try again."); return; }
      // Uploading took a moment: check again before the reconciliation is written.
      const again = permission.check(); if (again) { setMessage(again); return; }
      const result = await record({ ...commercialAudit, id, domainEntitiesCommercialTransactionsRecordCustomerPoRequest: {
        version: fresh.data.version, customerPoNumber: values.customerPoNumber.trim(), customerPoDate: dateOnly(values.customerPoDate),
        attachmentId: newest.id, notes: values.notes.trim() || null, lines: matchingPoLines(detail.lines, poPacks) } });
      if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
      toast.success(`Customer PO reconciled for ${detail.code}`); onClose();
    } finally { setBusy(false); }
  });
  return <Dialog open onOpenChange={(next) => { if (!next && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-3xl">
      <DialogHeader><DialogTitle>Record PO{detail ? ` · ${detail.code}` : ""}</DialogTitle>
        <DialogDescription>Every PFI product must appear on the PO with the same packs, price and currency. When it matches the approved PFI, the order goes to loading without another approval.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-4">
          {!detail && !query.error ? <div aria-label="Loading PFI" className="space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-24 w-full" /></div> : null}
          {query.error ? <p role="alert" className="text-sm text-destructive">{apiErrorMessage(query.error)}</p> : null}
          <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
          <div className="space-y-1"><Label htmlFor="customer-po-file">PO attachment</Label>
            <Input id="customer-po-file" type="file" accept=".pdf,image/*" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></div>
          {detail ? <table className="w-full text-left text-sm"><caption className="text-left font-medium">PFI {sharedNumber(detail.pfiCode)} products</caption>
            <thead className="text-xs text-muted-foreground"><tr><th className="py-1 font-medium">Product</th><th className="font-medium">PFI packs</th>
              <th className="font-medium">Price per pack</th><th className="font-medium">PO packs</th></tr></thead>
            <tbody>{detail.lines.map((line) => <tr key={line.lineId ?? line.productPackingId} className="border-t align-top">
              <td className="py-1">{line.productName}<span className="block text-xs text-muted-foreground">{line.packingListReference} · {line.packingStyle}</span></td>
              <td className="tabular-nums">{packs(line.packs)}</td><td className="tabular-nums">{linePrice(line)}</td>
              <td><Input type="number" min={0} step="any" aria-label={`PO packs for ${line.productName ?? "product"} on ${line.packingListReference ?? "packing list"}`} className="h-8 w-28"
                defaultValue={line.packs} onChange={(event) => { const lineId = line.lineId; if (!lineId) return; const value = Number(event.target.value);
                  setPoPacks((current) => new Map(current).set(lineId, Number.isFinite(value) ? value : 0)); }} /></td></tr>)}</tbody></table> : null}
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy || !detail || !permission.allowed}>{busy ? <><Spinner />Reconciling…</> : "Reconcile customer PO"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
