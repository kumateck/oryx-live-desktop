import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { CopyAtrs, CopyTarget } from "../../hooks/use-copy-atrs";
import { atrItems, atrProblem, atrState, removalDropsStep, type AtrItem } from "../../lib/procedure-atr";

function AtrRow({ atrs, target, item }: { atrs: CopyAtrs; target: CopyTarget; item: AtrItem }) {
  const productId = target.product.value;
  const removed = atrs.removedFor(productId);
  const state = atrState(item, target.matches);
  const asked = atrs.askedState(productId, item);
  const name = `${item.operation} for ${target.product.label}`;
  return <li className="space-y-1 py-2">
    <p className="break-words"><span className="font-medium">{item.operation}</span><span className="text-muted-foreground"> · {item.people.join(", ")}</span></p>
    {state.kind === "ready" ? <p className="break-words text-muted-foreground">Uses this product’s own ATR: {state.ard.label}</p>
      : removed.has(item.key) ? <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground">{removalDropsStep(atrs.steps, removed, item.key) ? "Removed. The whole step is left out, because nobody else is assigned to it." : "ATR removed from this copy. The step stays."}</p>
        <Button type="button" size="sm" variant="ghost" aria-label={`Put back the ATR of ${name}`} onClick={() => atrs.setItemRemoved(productId, item.key, false)}>Put back</Button>
      </div> : <>
        <p className="break-words text-destructive">{atrProblem(state, target.product.label)}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" aria-label={`Remove the ATR of ${name}`} onClick={() => atrs.setItemRemoved(productId, item.key, true)}>Remove from list</Button>
          {state.kind === "unavailable" ? null : asked === "sent" ? <span role="status" className="text-muted-foreground">QC has been asked. Check again once it is done.</span>
            : <Button type="button" size="sm" variant="outline" disabled={asked === "sending"} aria-label={`Ask QC for the ATR of ${name}`} onClick={() => void atrs.ask(productId, item)}>
              {state.kind === "missing" ? "Ask QC to create it" : "Ask QC to correct it"}</Button>}
        </div>
        {typeof asked === "object" ? <p role="alert" className="break-words text-destructive">{asked.error}</p> : null}
      </>}
  </li>;
}

/** The ATRs each receiving product will use, and a decision for every one it does not have. */
export function CopyAtrReview({ atrs }: { atrs: CopyAtrs }) {
  const items = atrItems(atrs.steps);
  if (items.length === 0) return null;
  return <section aria-label="ATRs in this copy" className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-medium">ATRs</h3>
      {atrs.plans ? null : <Button type="button" size="sm" variant="outline" disabled={atrs.checking} onClick={() => void atrs.recheck()}>{atrs.checking ? <Spinner /> : <RefreshCw />}Check again</Button>}
    </div>
    {atrs.plans ? null : <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3">
      The procedure cannot be copied yet. For each ATR marked below, remove it from the list or ask QC to create it.</p>}
    {atrs.targets.map((target) => <div key={target.product.value} className="rounded-md border px-3 py-2">
      <h4 className="break-words font-medium">{target.product.label}</h4>
      {target.error ? <p role="alert" className="break-words text-destructive">Its ATRs could not be checked: {target.error}</p>
        : <ul className="divide-y">{items.map((item) => <AtrRow key={item.key} atrs={atrs} target={target} item={item} />)}</ul>}
    </div>)}
  </section>;
}
