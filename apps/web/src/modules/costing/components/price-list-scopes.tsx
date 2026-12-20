import { Button } from "@/components/ui/button";
import { useSearchParams } from "react-router";
import { masterLabel, scopeLabel, type PriceListScope } from "../lib/price-lists";

const scopes: readonly PriceListScope[] = [null, 0, 1];

/** Chooses the Price List Master or, as history, one of the earlier division lists. */
export function PriceListScopes({ division, history }: { division: PriceListScope; history: boolean }) {
  const [, setParams] = useSearchParams();
  if (!history) return null;
  return <div role="group" aria-label="Price list" className="flex flex-wrap gap-1">{scopes.map((value) =>
    <Button key={value ?? "master"} size="sm" variant={division === value ? "default" : "outline"} aria-pressed={division === value}
      onClick={() => setParams((current) => {
        const next = new URLSearchParams(current);
        if (value === null) next.delete("division"); else next.set("division", String(value));
        return next;
      }, { replace: true })}>{value === null ? masterLabel : scopeLabel(value)}</Button>)}</div>;
}
