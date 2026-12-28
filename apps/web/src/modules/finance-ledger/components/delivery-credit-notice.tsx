import { useAccess } from "@/shared/auth/use-access";
import { useDeliveryCreditQuery } from "../api/credit-api";
import { deliveryAction, deliveryCreditSchema } from "../lib/credit";
import { ledgerAudit, ledgerKeys } from "../lib/ledger";

/**
 * Says before a waybill is dispatched that finance will warn about or stop it. The server decides at the dispatch itself,
 * so without the right to see this, or when finance does not answer, nothing is shown and dispatch goes on as always.
 */
export function DeliveryCreditNotice({ waybillId }: { waybillId: string }) {
  const { has } = useAccess(); const { currentData } = useDeliveryCreditQuery({ ...ledgerAudit.credit, kind: 0, id: waybillId }, { skip: !has(ledgerKeys.viewDeliveryCredit), refetchOnMountOrArgChange: true });
  const parsed = deliveryCreditSchema.safeParse(currentData);
  if (!parsed.success || parsed.data.action === deliveryAction.off || !parsed.data.detail) return null;
  const stops = parsed.data.action === deliveryAction.stop;
  return <p role="status" className={`rounded-md border p-3 text-sm ${stops ? "border-destructive/50 bg-destructive/10" : "border-amber-500/50 bg-amber-500/10"}`}><span className="font-medium">{stops ? "Finance stops this delivery." : "Finance warns about this delivery."}</span> {parsed.data.detail}</p>;
}
