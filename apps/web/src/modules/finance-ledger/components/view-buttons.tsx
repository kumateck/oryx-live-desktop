import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";

/** Two or more views of one page as buttons. Without onChoose the chosen one stays in the address, so a refresh and a link keep it. */
export function ViewButtons<TView extends string>({ label, views, current, onChoose }: { label: string; views: readonly { view: TView; label: string }[]; current: TView; onChoose?: (view: TView) => void }) {
  const [, setParams] = useSearchParams();
  const keepInAddress = (view: TView) => setParams((now) => { const next = new URLSearchParams(now); if (view === views[0]?.view) next.delete("view"); else next.set("view", view); return next; }, { replace: true });
  const choose = onChoose ?? keepInAddress;
  return <div role="group" aria-label={label} className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item.view === current ? "default" : "outline"} aria-pressed={item.view === current} onClick={() => choose(item.view)}>{item.label}</Button>)}</div>;
}
