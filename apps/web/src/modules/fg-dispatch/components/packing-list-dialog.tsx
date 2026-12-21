import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useGetApiV1CustomersQuery, useGetApiV1DepartmentQuery, useGetApiV1ProductionOrdersAllocateRequestsQuery, usePostApiV1ProductionOrdersAllocateMutation,
  usePutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdMutation } from "../api/packing-list-api";
import { audit } from "../lib/dispatch";
import { lineProblems, linePacks, newLineKey, skipsFefo, split, type PackingLine } from "../lib/packing-lines";
import { packingListKeys, requestsSchema, type PackingListRow } from "../lib/packing-lists";
import { PackingListLines } from "./packing-list-lines";

const headerSchema = z.object({
  customerId: z.string().min(1, "Choose the customer"),
  departmentId: z.string().min(1, "Choose the department"),
  requestId: z.string().min(1, "Choose the customer request"),
  date: z.string().min(1, "Enter the date"),
  notes: z.string().max(2000, "Keep the notes within 2,000 characters"),
  fefoReason: z.string().max(500, "Keep the reason within 500 characters"),
});
type Header = z.infer<typeof headerSchema>;
const today = () => new Date().toISOString().slice(0, 10);

/**
 * New Customer Packing List (Per Department), or editing one: customer, department and customer request load that request's
 * products with what is available; lines come from Auto-allocate FEFO or are added by hand; Save as Draft keeps it, Submit to
 * Costing starts its approval.
 */
export function PackingListDialog({ editing, onClose }: { editing?: PackingListRow; onClose: () => void }) {
  const form = useForm<Header>({ resolver: zodResolver(headerSchema), defaultValues: {
    customerId: editing?.customerId ?? "", departmentId: editing?.departmentId ?? "", requestId: editing?.requestId ?? "",
    date: editing?.date?.slice(0, 10) ?? today(), notes: editing?.notes ?? "", fefoReason: "" } });
  const [customerId, departmentId, requestId] = useWatch({ control: form.control, name: ["customerId", "departmentId", "requestId"] });
  const customers = useGetApiV1CustomersQuery({ ...audit, pageSize: 1000 });
  const departments = useGetApiV1DepartmentQuery({ ...audit, type: 0, pageSize: 100 });
  const requests = useGetApiV1ProductionOrdersAllocateRequestsQuery({ ...audit, customerId, departmentId, ...(editing ? { packingListId: editing.id } : {}) },
    { skip: !customerId || !departmentId, refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => requestsSchema.safeParse(requests.data ?? []), [requests.data]);
  const options = parsed.success ? parsed.data : [];
  const request = options.find((item) => item.departmentProductionOrderId === requestId) ?? null;
  const products = useMemo(() => request?.products ?? [], [request]);
  const [lines, setLines] = useState<PackingLine[]>([]);
  // An edited list's lines are laid out once its request's products (and their packs per shipper) are known.
  const [seeded, setSeeded] = useState(!editing);
  if (!seeded && editing && request) {
    setSeeded(true);
    setLines(editing.lines.map((line) => ({ key: newLineKey(), productId: line.productId, noteId: line.noteId,
      ...split(line.packs, products.find((product) => product.productId === line.productId)?.packsPerShipper ?? 0) })));
  }
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState<"draft" | "submit" | null>(null);
  const [create] = usePostApiV1ProductionOrdersAllocateMutation();
  const [update] = usePutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdMutation();
  const permission = usePermissionAction(editing ? packingListKeys.edit : packingListKeys.create);
  const needsReason = skipsFefo(lines, products);
  const save = (submit: boolean) => form.handleSubmit(async (values) => {
    const found = lineProblems(lines, products);
    if (needsReason && !values.fefoReason.trim()) found.push("These batches skip an earlier-expiring batch: give the FEFO exception reason.");
    setProblems(found);
    if (found.length > 0 || !request) return;
    const denied = permission.check();
    if (denied) { setProblems([denied]); return; }
    setBusy(submit ? "submit" : "draft");
    const body = { productionOrderId: request.productionOrderId, departmentId: values.departmentId, departmentProductionOrderId: request.departmentProductionOrderId,
      packingDate: values.date, notes: values.notes.trim() || null, submit, fefoExceptionReason: needsReason ? values.fefoReason.trim() : null,
      products: products.flatMap((product) => {
        const mine = lines.filter((line) => line.productId === product.productId && line.noteId);
        return mine.length === 0 ? [] : [{ productId: product.productId, productPackingId: product.productPackingId ?? "",
          fulfilledQuantities: mine.map((line) => ({ finishedGoodsTransferNoteId: line.noteId ?? "", quantity: linePacks(line, product.packsPerShipper) })) }];
      }) };
    const result = editing ? await update({ ...audit, allocateProductionOrderId: editing.id, domainEntitiesProductionOrdersAllocateProductionOrderRequest: body })
      : await create({ ...audit, domainEntitiesProductionOrdersAllocateProductionOrderRequest: body });
    setBusy(null);
    if ("error" in result) { setProblems([apiErrorMessage(result.error)]); return; }
    toast.success(submit ? "Packing list submitted to Costing" : "Packing list saved as a draft");
    onClose();
  })();
  const pick = (name: "customerId" | "departmentId" | "requestId", value: string) => {
    form.setValue(name, value, { shouldValidate: true });
    if (name !== "requestId") form.setValue("requestId", "");
    setLines([]);
  };
  const select = (name: "customerId" | "departmentId" | "requestId", label: string, items: { value: string; label: string }[], placeholder: string, disabled = false) =>
    <Controller control={form.control} name={name} render={({ field, fieldState }) => <Field data-invalid={fieldState.invalid}>
      <FieldLabel>{label}</FieldLabel>
      <Select value={field.value} onValueChange={(value) => pick(name, value)} disabled={disabled || Boolean(editing && name !== "requestId")}>
        <SelectTrigger aria-label={label}><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
      </Select>
      <FieldError errors={[fieldState.error]} /></Field>} />;
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-6xl">
      <DialogHeader><DialogTitle>{editing ? `Edit ${editing.code}` : "New Customer Packing List (Per Department)"}</DialogTitle>
        <DialogDescription>Select customer and department to load that department's available approved products.</DialogDescription></DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void save(true); }}>
        <DialogBody className="space-y-4">
          {editing?.transaction ? <p role="status" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">This list is already costed in {editing.transaction}. Saving a change stops its PFI and invoice: Costing must cost it again, and the new documents need a new approval.</p> : null}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {select("customerId", "Customer", (customers.data?.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: item.name ?? "Unnamed customer" }] : []), "Choose a customer")}
            {select("departmentId", "Department", (departments.data?.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: item.name ?? "Unnamed department" }] : []), "Choose a department")}
            {select("requestId", "Customer Request/Orders", options.map((item) => ({ value: item.departmentProductionOrderId, label: `${item.code ?? "Request"} · ${item.orderCode ?? ""}` })),
              !customerId || !departmentId ? "Choose customer and department" : requests.isFetching ? "Loading requests…" : options.length ? "Choose a request" : "No open requests", !customerId || !departmentId)}
            <Field data-invalid={Boolean(form.formState.errors.date)}><FieldLabel htmlFor="packing-date">Date</FieldLabel>
              <Input id="packing-date" type="date" {...form.register("date")} /><FieldError errors={[form.formState.errors.date]} /></Field>
          </div>
          {requests.error ? <p role="alert" className="text-sm text-destructive">{apiErrorMessage(requests.error)}</p> : null}
          {request ? <PackingListLines products={products} lines={lines} onChange={setLines} /> : null}
          <Field><FieldLabel htmlFor="packing-notes">Notes</FieldLabel><Textarea id="packing-notes" rows={2} {...form.register("notes")} /></Field>
          {needsReason ? <Field data-invalid={Boolean(form.formState.errors.fefoReason)}><FieldLabel htmlFor="fefo-reason">FEFO exception reason</FieldLabel>
            <Textarea id="fefo-reason" rows={2} placeholder="Why a later-expiring batch is packed before an earlier one" {...form.register("fefoReason")} /></Field> : null}
          {problems.length > 0 ? <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-destructive">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul> : null}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={busy !== null} onClick={onClose}>Cancel</Button>
          <Button type="button" variant="outline" disabled={busy !== null || !request} onClick={() => void save(false)}>{busy === "draft" ? "Saving…" : "Save as Draft"}</Button>
          <Button type="submit" disabled={busy !== null || !request}>{busy === "submit" ? "Submitting…" : "Submit to Costing"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
