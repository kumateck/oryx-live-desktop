import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/shared/format/dates";
import { ContractAttention, contractAttentions, type ContractRow } from "@/shared/hr/contracts-api";

const late = new Set([ContractAttention.ContractOver, ContractAttention.ProbationOver]);

/** What needs doing about somebody's contract, and by when. */
export function attentionText(row: Pick<ContractRow, "attention" | "attentionDate">): string {
  const date = formatDate(row.attentionDate);
  return row.attention === ContractAttention.None ? "" : date ? `${contractAttentions[row.attention] ?? "Needs attention"} on ${date}` : contractAttentions[row.attention] ?? "Needs attention";
}
export function AttentionBadge({ row }: { row: Pick<ContractRow, "attention" | "attentionDate"> }) {
  if (row.attention === ContractAttention.None) return null;
  return <Badge variant={late.has(row.attention) ? "destructive" : "secondary"} className="h-auto whitespace-normal text-left">{attentionText(row)}</Badge>;
}
