import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { usePostApiV1ShippingLoadingRecordsMutation } from "../api/shipping-api";
import { useLoadingSupervisors } from "../hooks/use-loading-supervisors";
import { loadingProblems, owedPacks, replacementLines, type LoadingEntry } from "../lib/loading";
import { shippers, shippingAudit, shippingKeys, type ReadyForLoading } from "../lib/shipping";
import { ReplacementStock } from "./replacement-stock";

const whole = (value: string) => { const number = Number(value); return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0; };

/** Complete Loading: vehicle, container, supervisor and driver, and the packs loaded and damaged per line; a shortage needs its reason. Damaged packs can be replaced from stock. */
export function LoadingRecordDialog({ transaction, onClose }: { transaction: ReadyForLoading; onClose: () => void }) {
  const [vehicle, setVehicle] = useState("");
  const [container, setContainer] = useState("");
  const [supervisor, setSupervisor] = useState<SelectOption | null>(null);
  const [driver, setDriver] = useState("");
  const [phone, setPhone] = useState("");
  const [entries, setEntries] = useState<LoadingEntry[]>(() => transaction.lines.map((line) => ({ line, loaded: line.plannedPacks, damaged: 0, damageNotes: "", reason: "" })));
  const [chosen, setChosen] = useState<ReadonlyMap<string, number>>(new Map());
  const owed = owedPacks(transaction, entries);
  const replaced = replacementLines(owed, chosen);
  const [problems, setProblems] = useState<string[]>([]);
  const findSupervisors = useLoadingSupervisors();
  const [save, saving] = usePostApiV1ShippingLoadingRecordsMutation();
  const permission = usePermissionAction(shippingKeys.load);
  const change = (index: number, patch: Partial<LoadingEntry>) => setEntries((current) => current.map((entry, at) => at === index ? { ...entry, ...patch } : entry));
  const submit = async () => {
    const found = loadingProblems({ vehicle, supervisor: supervisor?.value ?? "", driver, phone }, entries, owed, chosen);
    setProblems(found);
    if (found.length > 0 || !supervisor) return;
    const denied = permission.check();
    if (denied) { setProblems([denied]); return; }
    const result = await save({ ...shippingAudit, domainEntitiesShippingCreateLoadingRecordRequest: {
      commercialTransactionId: transaction.commercialTransactionId, vehicle: vehicle.trim(), containerReference: container.trim() || null,
      loadingSupervisorId: supervisor.value, driverName: driver.trim(), driverPhone: phone.trim(),
      lines: entries.map((entry) => ({ allocateProductionOrderId: entry.line.allocateProductionOrderId, finishedGoodsTransferNoteId: entry.line.finishedGoodsTransferNoteId,
        loadedPacks: entry.loaded, damagedPacks: entry.damaged, damageNotes: entry.damaged > 0 ? entry.damageNotes.trim() || null : null,
        shortageReason: entry.loaded + entry.damaged < entry.line.plannedPacks ? entry.reason.trim() : null })), replacements: replaced } });
    if ("error" in result) { setProblems([apiErrorMessage(result.error)]); return; }
    const damaged = entries.reduce((sum, entry) => sum + entry.damaged, 0);
    toast.success(`Loading record ${result.data.code ?? ""} completed`, damaged > 0 ? { description: `${damaged.toLocaleString()} damaged packs sent back for repackaging.` } : undefined);
    onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !saving.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-5xl">
      <DialogHeader><DialogTitle>Create Loading Record · {transaction.code}</DialogTitle>
        <DialogDescription>{transaction.customerName} · {transaction.packingLists.join(", ")}</DialogDescription></DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <DialogBody className="space-y-4">
          {transaction.orderApproved ? null : <p role="status" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">This order is not approved yet. You can load it now; the waybill and dispatch wait for the approval.</p>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field><FieldLabel htmlFor="load-vehicle">Vehicle</FieldLabel><Input id="load-vehicle" value={vehicle} maxLength={100} onChange={(event) => setVehicle(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="load-container">Container</FieldLabel><Input id="load-container" value={container} maxLength={100} onChange={(event) => setContainer(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="load-supervisor">Loading Supervisor</FieldLabel>
              <SearchableSelect id="load-supervisor" label="Loading Supervisor" loadOptions={findSupervisors} value={supervisor} onChange={setSupervisor} clearable={false}
                placeholder="Choose a person" searchPlaceholder="Search by name" emptyMessage="No one matches this search" /></Field>
            <Field><FieldLabel htmlFor="load-driver">Driver name</FieldLabel><Input id="load-driver" value={driver} maxLength={200} onChange={(event) => setDriver(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="load-phone">Driver phone</FieldLabel><Input id="load-phone" type="tel" value={phone} maxLength={50} onChange={(event) => setPhone(event.target.value)} /></Field>
          </div>
          {entries.length > 0 ? <div className="overflow-x-auto"><table className="w-full min-w-[60rem] text-left text-sm">
            <thead className="text-xs text-muted-foreground"><tr>{["Packing list", "Product", "Batch", "Planned", "Loaded packs", "Damaged packs", "Notes"].map((label) => <th key={label} className="px-1 py-1 font-medium">{label}</th>)}</tr></thead>
            <tbody>{entries.map((entry, index) => <tr key={`${entry.line.allocateProductionOrderId}|${entry.line.finishedGoodsTransferNoteId}`} className="border-t align-middle">
              <td className="px-1 py-1">{entry.line.packingListCode ?? "–"}</td>
              <td className="px-1"><span className="block">{entry.line.productName ?? "–"}</span><span className="block text-xs text-muted-foreground">{entry.line.packingStyle ?? ""}</span></td>
              <td className="px-1">{entry.line.batchNumber ?? "–"}</td>
              <td className="px-1 tabular-nums"><span className="block">{entry.line.plannedPacks.toLocaleString()}</span>
                <span className="block text-xs text-muted-foreground">{shippers(entry.line.plannedPacks, entry.line.packsPerShipper)}</span></td>
              <td className="px-1"><Input type="number" min={0} max={entry.line.plannedPacks} step={1} aria-label={`Loaded packs for ${entry.line.batchNumber ?? "batch"}`} className="h-8 w-24"
                value={entry.loaded} onChange={(event) => change(index, { loaded: whole(event.target.value) })} /></td>
              <td className="px-1"><Input type="number" min={0} max={entry.line.plannedPacks} step={1} aria-label={`Damaged packs for ${entry.line.batchNumber ?? "batch"}`} className="h-8 w-24"
                value={entry.damaged} onChange={(event) => { const damaged = whole(event.target.value); change(index, { damaged, loaded: Math.min(entry.loaded, Math.max(0, entry.line.plannedPacks - damaged)) }); }} />
                {entry.damaged > 0 ? <span className="block text-xs text-muted-foreground">{shippers(entry.damaged, entry.line.packsPerShipper)}</span> : null}</td>
              <td className="space-y-1 px-1">
                {entry.damaged > 0 ? <Input aria-label={`Damage notes for ${entry.line.batchNumber ?? "batch"}`} placeholder="What is damaged" className="h-8" maxLength={500}
                  value={entry.damageNotes} onChange={(event) => change(index, { damageNotes: event.target.value })} /> : null}
                {entry.loaded + entry.damaged < entry.line.plannedPacks ? <Input aria-label={`Shortage reason for ${entry.line.batchNumber ?? "batch"}`} placeholder="Shortage reason" className="h-8" maxLength={500}
                  value={entry.reason} onChange={(event) => change(index, { reason: event.target.value })} /> : entry.damaged === 0 ? <span className="text-muted-foreground">–</span> : null}</td>
            </tr>)}</tbody></table></div> : null}
          <ReplacementStock owed={owed} chosen={chosen} onChange={(key, packs) => setChosen((current) => new Map(current).set(key, packs))} />
          <p className="text-sm text-muted-foreground">Loaded: <span className="tabular-nums font-medium text-foreground">{(entries.reduce((sum, entry) => sum + entry.loaded, 0) + replaced.reduce((sum, item) => sum + item.packs, 0)).toLocaleString()}</span> of{" "}
            <span className="tabular-nums">{(entries.reduce((sum, entry) => sum + entry.line.plannedPacks, 0) + transaction.owed.reduce((sum, item) => sum + item.packs, 0)).toLocaleString()}</span> packs</p>
          {problems.length > 0 ? <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-destructive">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={saving.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving.isLoading}>{saving.isLoading ? "Completing…" : "Complete Loading"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
