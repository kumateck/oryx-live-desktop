import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { shippingKeys, useLoadingSupervisors } from "@/modules/fg-shipping/public";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { formatCount } from "@/shared/packing/packs";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useLoadReturnMutation, useReadyQuery } from "../api/exceptions-api";
import { exceptionAudit, exceptionSchema } from "../lib/exceptions";
import { loadProblems } from "../lib/loading";

/** Loads a customer's repackaged goods straight back to them: one vehicle, one waybill, no packing list and no charge. */
export function LoadReturnDialog({ customerId, customerName, onClose }: { customerId: string; customerName: string | null; onClose: () => void }) {
  const query = useReadyQuery({ ...exceptionAudit, customerId });
  const parsed = useMemo(() => query.currentData ? exceptionSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const records = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const [changed, setChanged] = useState<ReadonlyMap<string, number>>(new Map());
  const [vehicle, setVehicle] = useState("");
  const [driver, setDriver] = useState("");
  const [phone, setPhone] = useState("");
  const [supervisor, setSupervisor] = useState<SelectOption | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const findSupervisors = useLoadingSupervisors();
  const [load, loading] = useLoadReturnMutation();
  const permission = usePermissionAction(shippingKeys.load);
  const lines = records.map((record) => ({ record, packs: changed.get(record.id) ?? record.readyPacks }));
  const total = lines.reduce((sum, line) => sum + line.packs, 0);
  const readError = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned records the app could not read." : null;
  const submit = async () => {
    const found = loadProblems({ vehicle, driver, phone, supervisor: supervisor?.value ?? "" }, lines.map((line) => ({ code: line.record.code, packs: line.packs, ready: line.record.readyPacks })));
    setProblems(found);
    if (found.length > 0 || !supervisor) return;
    const denied = permission.check(); if (denied) { setProblems([denied]); return; }
    const result = await load({ ...exceptionAudit, domainEntitiesFinishedGoodsLoadReturnedGoodsRequest: { customerId, vehicle: vehicle.trim(), driverName: driver.trim(), driverPhone: phone.trim(),
      loadingSupervisorId: supervisor.value, lines: lines.filter((line) => line.packs > 0).map((line) => ({ exceptionId: line.record.id, packs: line.packs })) } });
    if ("error" in result) { setProblems([apiErrorMessage(result.error)]); return; }
    toast.success(`${formatCount(total)} packs loaded for ${customerName ?? "the customer"}`, { description: "Print the waybill and dispatch it under Sent Back to Customers." });
    onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !loading.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-4xl">
      <DialogHeader><DialogTitle>Load for {customerName ?? "customer"}</DialogTitle>
        <DialogDescription>Repackaged goods go straight back to the customer. They are not added to saleable stock and are not invoiced again.</DialogDescription></DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <DialogBody className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field><FieldLabel htmlFor="return-vehicle">Vehicle</FieldLabel><Input id="return-vehicle" value={vehicle} maxLength={100} onChange={(event) => setVehicle(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="return-supervisor">Loading Supervisor</FieldLabel><SearchableSelect id="return-supervisor" label="Loading Supervisor" loadOptions={findSupervisors} value={supervisor} onChange={setSupervisor}
              clearable={false} placeholder="Choose a person" searchPlaceholder="Search by name" emptyMessage="No one matches this search" /></Field>
            <Field><FieldLabel htmlFor="return-driver">Driver name</FieldLabel><Input id="return-driver" value={driver} maxLength={200} onChange={(event) => setDriver(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="return-phone">Driver phone</FieldLabel><Input id="return-phone" type="tel" value={phone} maxLength={50} onChange={(event) => setPhone(event.target.value)} /></Field>
          </div>
          {query.isLoading ? <div aria-label="Loading records" className="space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-20 w-full" /></div> : null}
          {lines.length > 0 ? <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted-foreground"><tr>{["Record", "Product", "Batch", "Ready", "Load packs"].map((label) => <th key={label} className="px-1 py-1 font-medium">{label}</th>)}</tr></thead>
            <tbody>{lines.map(({ record, packs }) => <tr key={record.id} className="border-t">
              <td className="px-1 py-1">{record.code}</td><td className="px-1">{record.productName ?? "–"}<span className="block text-xs text-muted-foreground">{record.packingStyle ?? ""}</span></td>
              <td className="px-1">{record.batchNumber ?? "–"}</td><td className="px-1"><PackQuantity packs={record.readyPacks} perShipper={record.packsPerShipper} /></td>
              <td className="px-1"><Input type="number" min={0} max={record.readyPacks} step={1} className="h-8 w-24" aria-label={`Load packs for ${record.code}`} value={packs}
                onChange={(event) => { const value = Number(event.target.value); setChanged((current) => new Map(current).set(record.id, Number.isFinite(value) ? value : 0)); }} /></td>
            </tr>)}</tbody></table> : query.isLoading || readError ? null : <p className="text-sm text-muted-foreground">Nothing is ready to go back to this customer.</p>}
          {readError ? <p role="alert" className="text-sm text-destructive">{readError}</p> : null}
          {problems.length > 0 ? <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-destructive">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={loading.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading.isLoading || lines.length === 0 || !permission.allowed}>{loading.isLoading ? <><Spinner />Loading…</> : "Complete Loading"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
