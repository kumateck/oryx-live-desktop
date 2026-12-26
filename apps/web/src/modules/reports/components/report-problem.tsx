import { Button } from "@/components/ui/button";

export function ReportProblem({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div role="alert" className="space-y-2"><p className="text-sm">{message}</p><Button type="button" size="sm" variant="outline" onClick={onRetry}>Retry</Button></div>;
}
