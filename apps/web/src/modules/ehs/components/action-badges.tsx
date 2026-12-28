import { Badge } from "@/components/ui/badge";
import { actionOpen, actionStatusLabels, isOver, showDay, type ActionStatus } from "../lib/actions";

export function ActionStatusBadge({ status }: { status: ActionStatus }) {
  return <Badge variant={status === actionOpen ? "default" : isOver(status) ? "outline" : "secondary"}>{actionStatusLabels[status]}</Badge>;
}
/** The due date, with a mark when the work is late. */
export function DueDate({ dueDate, overdue }: { dueDate: string; overdue: boolean }) {
  return <span className="inline-flex flex-wrap items-center gap-1.5">{showDay(dueDate)}{overdue ? <Badge variant="destructive">Overdue</Badge> : null}</span>;
}
