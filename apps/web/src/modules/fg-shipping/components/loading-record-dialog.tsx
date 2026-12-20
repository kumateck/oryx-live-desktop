import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useGetApiV1ShippingLoadingSupervisorsQuery, usePostApiV1ShippingLoadingRecordsMutation } from "../api/shipping-api";
import { loadingProblems, type LoadingEntry } from "../lib/loading";
import { shippers, shippingAudit, shippingKeys, type ReadyForLoading } from "../lib/shipping";

const whole = (value: string) => { const number = Number(value); return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0; };

/** Complete Loading: vehicle, container, supervisor and driver, and the packs actually loaded per line; a shortage needs its reason. */
export function LoadingRecordDialog({ transaction, onClose }: { transaction: ReadyForLoading; onClose: () => void }) {
  const [vehicle, setVehicle] = useState("");
  const [container, setContainer] = useState("");
  const [supervisor, setSupervisor] = useState("");
  const [driver, setDriver] = useState("");
  const [phone, setPhone] = useState("");
  const [entries, setEntries] = useState<LoadingEntry[]>(() => transaction.lines.map((line) => ({ line, loaded: line.plannedPacks, reason: "" })));
  const [problems, setProblems] = useState<string[]>([]);
  const supervisors = useGetApiV1ShippingLoadingSupervisorsQuery({ ...shippingAudit });
  const people = useMemo(() => (supervisors.data ?? []).flatMap((item) => item.id ? [{ id: item.id, label: `${item.name ?? "Unnamed"}${item.departmentName ? ` · ${item.departmentName}` : ""}` }] : []), [supervisors.data]);
  const [save, saving] = usePostApiV1ShippingLoadingRecordsMutation();
  const permission = usePermissionAction(shippingKeys.load);
  const change = (index: number, patch: Partial<LoadingEntry>) => setEntries((current) => current.map((entry, at) => at === index ? { ...entry, ...patch } : entry));
  const submit = async () => {
    const found = loadingProblems({ vehicle, supervisor, driver, phone }, entries);
    setProblems(found);
    if (found.length > 0) return;
    const denied = permission.check();
    if (denied) { setProblems([denied]); return; }
    const result = await save({ ...shippingAudit, domainEntitiesShippingCreateLoadingRecordRequest: {
      commercialTransactionId: transaction.commercialTransactionId, vehicle: vehicle.trim(), containerReference: container.trim() || null,
      loadingSupervisorId: supervisor, driverName: driver.trim(), driverPhone: phone.trim(),
      lines: entries.map((entry) => ({ allocateProductionOrderId: entry.line.allocateProductionOrderId, finishedGoodsTransferNoteId: entry.line.finishedGoodsTransferNoteId,
        loadedPacks: entry.loaded, shortageReason: entry.loaded < entry.line.plannedPacks ? entry.reason.trim() : null })) } });
    if ("error" in result) { setProblems([apiErrorMessage(result.error)]); return; }
    toast.success(`Loading record ${result.data.code ?? ""} completed`);
    onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !saving.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-5xl">
      <DialogHeader><DialogTitle>Create Loading Record · {transaction.code}</DialogTitle>
        <DialogDescription>{transaction.customerName} · {transaction.packingLists.join(", ")}</DialogDescription></DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <DialogBody className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field><FieldLabel htmlFor="load-vehicle">Vehicle</FieldLabel><Input id="load-vehicle" value={vehicle} maxLength={100} onChange={(event) => setVehicle(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="load-container">Container</FieldLabel><Input id="load-container" value={container} maxLength={100} onChange={(event) => setContainer(event.target.value)} /></Field>
            <Field><FieldLabel>Loading Supervisor</FieldLabel>
              <Select value={supervisor} onValueChange={setSupervisor}><SelectTrigger aria-label="Loading Supervisor"><SelectValue placeholder={supervisors.isLoading ? "Loading…" : "Choose a person"} /></SelectTrigger>
                <SelectContent>{people.map((person) => <SelectItem key={person.id} value={person.id}>{person.label}</SelectItem>)}</SelectContent></Select></Field>
            <Field><FieldLabel htmlFor="load-driver">Driver name</FieldLabel><Input id="load-driver" value={driver} maxLength={200} onChange={(event) => setDriver(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="load-phone">Driver phone</FieldLabel><Input id="load-phone" type="tel" value={phone} maxLength={50} onChange={(event) => setPhone(event.target.value)} /></Field>
          </div>
          <div className="overflow-x-auto"><table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="text-xs text-muted-foreground"><tr>{["Packing list", "Product", "Batch", "Planned", "Loaded packs", "Shortage reason"].map((label) => <th key={label} className="px-1 py-1 font-medium">{label}</th>)}</tr></thead>
            <tbody>{entries.map((entry, index) => <tr key={`${entry.line.allocateProductionOrderId}|${entry.line.finishedGoodsTransferNoteId}`} className="border-t align-middle">
              <td className="px-1 py-1">{entry.line.packingListCode ?? "–"}</td>
              <td className="px-1"><span className="block">{entry.line.productName ?? "–"}</span><span className="block text-xs text-muted-foreground">{entry.line.packingStyle ?? ""}</span></td>
              <td className="px-1">{entry.line.batchNumber ?? "–"}</td>
              <td className="px-1 tabular-nums"><span className="block">{entry.line.plannedPacks.toLocaleString()}</span>
                <span className="block text-xs text-muted-foreground">{shippers(entry.line.plannedPacks, entry.line.packsPerShipper)}</span></td>
              <td className="px-1"><Input type="number" min={0} max={entry.line.plannedPacks} step={1} aria-label={`Loaded packs for ${entry.line.batchNumber ?? "line"}`} className="h-8 w-24"
                value={entry.loaded} onChange={(event) => change(index, { loaded: whole(event.target.value) })} /></td>
              <td className="px-1">{entry.loaded < entry.line.plannedPacks ? <Input aria-label={`Shortage reason for ${entry.line.batchNumber ?? "line"}`} className="h-8" maxLength={500}
                value={entry.reason} onChange={(event) => change(index, { reason: event.target.value })} /> : <span className="text-muted-foreground">–</span>}</td>
            </tr>)}</tbody></table></div>
          <p className="text-sm text-muted-foreground">Loaded: <span className="tabular-nums font-medium text-foreground">{entries.reduce((sum, entry) => sum + entry.loaded, 0).toLocaleString()}</span> of{" "}
            <span className="tabular-nums">{entries.reduce((sum, entry) => sum + entry.line.plannedPacks, 0).toLocaleString()}</span> packs</p>
          {problems.length > 0 ? <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-destructive">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={saving.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving.isLoading}>{saving.isLoading ? "Completing…" : "Complete Loading"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
