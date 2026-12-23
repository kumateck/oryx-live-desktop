import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { InputTypes } from "@/shared/forms/input-types";
import { useConsolidateMutation, useCostListMutation } from "../api/commercial-transaction-api";
import { commercialAudit, commercialKeys, notesSchema, previewSchema, productTotals, transactionsPath, type Preview } from "../lib/commercial-transactions";
import { CurrencyTotals, linePrice, packs } from "./commercial-cells";

type Notes = { notes: string };
const fields: readonly WizardField<Notes>[] = [
  { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", placeholder: "Anything Finance should know about this transaction" },
];

/** "Cost list": the priced summary of the chosen packing lists, a note, and Consolidate & price. */
export function CostListDialog({ packingListIds, onClose, onDone }: { packingListIds: readonly string[]; onClose: () => void; onDone: () => void }) {
  const navigate = useNavigate();
  const permission = usePermissionAction(commercialKeys.create);
  const [load, loading] = useCostListMutation();
  const [consolidate, consolidating] = useConsolidateMutation();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState("");
  const form = useForm<Notes>({ resolver: zodResolver(notesSchema), defaultValues: { notes: "" } });
  useEffect(() => {
    void load({ ...commercialAudit, domainEntitiesCommercialTransactionsCreateCommercialTransactionRequest: { packingListIds: [...packingListIds] } })
      .then((result) => {
        if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
        const parsed = previewSchema.safeParse(result.data);
        if (parsed.success) setPreview(parsed.data); else setMessage("The cost list could not be read.");
      });
  }, [load, packingListIds]);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await consolidate({ ...commercialAudit, domainEntitiesCommercialTransactionsCreateCommercialTransactionRequest:
      { packingListIds: [...packingListIds], notes: values.notes.trim() || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`Commercial transaction ${result.data.code ?? ""} created`);
    onDone(); onClose(); void navigate(transactionsPath);
  });
  const busy = consolidating.isLoading;
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-3xl">
      <DialogHeader><DialogTitle>Cost list</DialogTitle>
        <DialogDescription>Each product is priced today: the customer's agreement first, otherwise the Price List Master. Prices are not converted between currencies.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-4">
          {loading.isLoading || (!preview && !message) ? <div aria-label="Loading cost list" className="space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-24 w-full" /></div> : null}
          {preview ? <CostSummary preview={preview} /> : null}
          <FormWizard form={form} fields={fields} className="grid-cols-1" />
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy || !permission.allowed || !preview?.canConsolidate}>{busy ? <><Spinner />Saving…</> : "Consolidate & price"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

function CostSummary({ preview }: { preview: Preview }) {
  const lists = new Set(preview.lines.map((line) => line.packingListId)).size;
  return <section aria-label="Cost list summary" className="space-y-3 text-sm">
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
      <div><dt className="text-muted-foreground">Customer</dt><dd className="font-medium">{preview.customerName}</dd></div>
      <div><dt className="text-muted-foreground">Packing lists</dt><dd className="font-medium">{lists}</dd></div>
      <div><dt className="text-muted-foreground">Total packs</dt><dd className="font-medium">{packs(preview.totalPacks)}</dd></div>
      <div><dt className="text-muted-foreground">Value</dt><dd className="font-medium"><CurrencyTotals totals={preview.totals} /></dd></div>
    </dl>
    {preview.problems.length > 0 ? <div role="alert" className="rounded-md border border-destructive/40 p-2 text-destructive">
      <p className="font-medium">These products cannot be priced, so the lists cannot be consolidated yet:</p>
      <ul className="list-disc pl-5">{preview.problems.map((problem) => <li key={problem}>{problem}</li>)}</ul></div> : null}
    <table className="w-full text-left"><caption className="sr-only">Priced products</caption>
      <thead className="text-xs text-muted-foreground"><tr><th className="py-1 font-medium">PL Ref</th><th className="font-medium">Product</th>
        <th className="font-medium">Packs</th><th className="font-medium">Price per pack</th><th className="font-medium">Source</th><th className="text-right font-medium">Amount</th></tr></thead>
      <tbody>{preview.lines.map((line) => <tr key={`${line.packingListId}|${line.productPackingId}`} className="border-t align-top">
        <td className="py-1">{line.packingListReference}</td><td>{line.productName}<span className="block text-xs text-muted-foreground">{line.packingStyle}</span></td>
        <td className="tabular-nums"><PackQuantity packs={line.packs} perShipper={line.packsPerShipper} /></td><td className="tabular-nums">{linePrice(line)}{line.discountPercent > 0 ? <span className="block text-xs text-muted-foreground">less {line.discountPercent}%</span> : null}</td>
        <td className="text-xs">{line.problem ?? line.priceSourceReference}</td>
        <td className="text-right tabular-nums">{line.amount === null ? "–" : linePrice({ ...line, unitPrice: line.amount })}</td></tr>)}</tbody>
    </table>
    <p className="text-xs text-muted-foreground">By product: {productTotals(preview.lines).map((item) => `${item.product} ${item.packingStyle} ${packs(item.packs)}`).join(" · ")}</p>
  </section>;
}
