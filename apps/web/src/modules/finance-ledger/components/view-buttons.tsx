import { Button } from "@/components/ui/button";

/** Two or more views of one page. */
export function ViewButtons<TView extends string>({ label, views, current, onChoose }: { label: string; views: readonly { view: TView; label: string }[]; current: TView; onChoose: (view: TView) => void }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item.view === current ? "default" : "outline"} aria-pressed={item.view === current} onClick={() => onChoose(item.view)}>{item.label}</Button>)}</div>;
}
