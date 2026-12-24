import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";

/** The views of one page as buttons. The chosen one stays in the address, so a refresh and a link keep it. */
export function ViewButtons({ label, views, current }: { label: string; views: readonly { view: string; label: string }[]; current: string }) {
  const [, setParams] = useSearchParams();
  const choose = (view: string) => setParams((now) => { const next = new URLSearchParams(now); if (view === views[0]?.view) next.delete("view"); else next.set("view", view); return next; }, { replace: true });
  return <div role="group" aria-label={label} className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item.view === current ? "default" : "outline"} aria-pressed={item.view === current} onClick={() => choose(item.view)}>{item.label}</Button>)}</div>;
}
