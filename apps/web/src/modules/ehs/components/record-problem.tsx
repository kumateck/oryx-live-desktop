import { Link } from "react-router";
import { Button } from "@/components/ui/button";

/** Shown in place of a record that could not be opened. */
export function RecordProblem({ title, message, back, onRetry }: { title: string; message: string; back: { to: string; label: string }; onRetry: () => void }) {
  return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center"><h1 className="text-lg font-semibold">{title}</h1><p className="text-sm text-muted-foreground">{message}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={onRetry}>Retry</Button><Button asChild size="sm"><Link to={back.to}>{back.label}</Link></Button></div></div>;
}
