import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { isOpenSwap, ownShiftPermissions, swapApi, swapReturnText, swapShiftText, swapsSchema, swapStatuses, SwapStatus, type ShiftSwap } from "@/shared/shifts/swap-api";

type Answer = "accept" | "decline" | "cancel";
const asks: Record<Answer, { title: string; description: string; confirm: string; busy: string; done: string }> = {
  accept: { title: "Agree to this swap?", description: "Both of you keep your own shifts until the swap is approved. If no approval is set up, it happens now.", confirm: "Agree", busy: "Sending…", done: "You agreed to the swap" },
  decline: { title: "Decline this swap?", description: "Your colleague is told that you cannot take the shift.", confirm: "Decline", busy: "Declining…", done: "Swap declined" },
  cancel: { title: "Cancel your swap request?", description: "You keep your own shift.", confirm: "Cancel request", busy: "Cancelling…", done: "Swap request cancelled" },
};
const recent = 5;

/** Swaps the person was asked to take, then the ones they asked for or already settled. */
export function MySwaps({ employeeId }: { employeeId: string }) {
  const query = swapApi.useMyShiftSwapsQuery();
  const [answer] = swapApi.useAnswerShiftSwapMutation();
  const gate = usePermissionAction(ownShiftPermissions.swap);
  const [choice, setChoice] = useState<{ id: string; answer: Answer } | null>(null);
  const parsed = useMemo(() => query.data ? swapsSchema.safeParse(query.data) : null, [query.data]);
  if (query.error || (parsed && !parsed.success)) return <div role="alert" className="flex flex-wrap items-center gap-3 text-sm"><p>{query.error ? apiErrorMessage(query.error) : "Your swap requests could not be read."}</p>
    <Button size="sm" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div>;
  const swaps = parsed?.data ?? [];
  if (!swaps.length) return null;
  const waitsForMe = (swap: ShiftSwap) => swap.colleagueId === employeeId && swap.status === SwapStatus.AwaitingColleague;
  const shown = [...swaps.filter(waitsForMe), ...swaps.filter((swap) => !waitsForMe(swap) && isOpenSwap(swap)), ...swaps.filter((swap) => !isOpenSwap(swap)).slice(0, recent)];
  const ask = choice ? asks[choice.answer] : null;
  return <section aria-label="Swap requests" className="rounded-lg border text-sm">
    <h2 className="border-b p-3 font-medium">Swap requests</h2>
    <ul className="max-h-72 divide-y overflow-y-auto">{shown.map((swap) => {
      const asked = swap.requesterId === employeeId, back = swapReturnText(swap);
      return <li key={swap.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
        <div className="min-w-0 flex-1 space-y-0.5 break-words">
          <p>{asked ? <>You asked <span className="font-medium">{swap.colleagueName}</span> to take</> : <><span className="font-medium">{swap.requesterName}</span> asks you to take</>} {swapShiftText(swap)}</p>
          {back ? <p>{asked ? "You take in return" : "They take in return"} {back}</p> : null}
          {swap.reason ? <p className="text-muted-foreground">{swap.reason}</p> : null}
          {swap.decisionComment ? <p className="text-muted-foreground">Decision: {swap.decisionComment}</p> : null}
        </div>
        <Badge variant={isOpenSwap(swap) ? "secondary" : "outline"}>{swapStatuses[swap.status]}</Badge>
        <PermissionGuard require={ownShiftPermissions.swap}><div className="flex gap-2">
          {waitsForMe(swap) ? <><Button size="sm" onClick={() => setChoice({ id: swap.id, answer: "accept" })}>Agree</Button><Button size="sm" variant="outline" onClick={() => setChoice({ id: swap.id, answer: "decline" })}>Decline</Button></> : null}
          {asked && isOpenSwap(swap) ? <Button size="sm" variant="outline" onClick={() => setChoice({ id: swap.id, answer: "cancel" })}>Cancel request</Button> : null}
        </div></PermissionGuard>
      </li>;
    })}</ul>
    {choice && ask ? <ConfirmActionDialog require={ownShiftPermissions.swap} destructive={choice.answer !== "accept"} title={ask.title} description={ask.description} confirmLabel={ask.confirm} busyLabel={ask.busy} onClose={() => setChoice(null)} onConfirm={async () => {
      const denied = gate.check();
      if (denied) return denied;
      const result = await answer(choice);
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success(ask.done);
      return null;
    }} /> : null}
  </section>;
}
