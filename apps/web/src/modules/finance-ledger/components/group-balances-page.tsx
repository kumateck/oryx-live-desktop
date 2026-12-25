import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { useGroupBalancesQuery } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import { groupBalanceSchema, type FinanceGroup, type GroupBalance } from "../lib/groups";
import { dateText, ledgerAudit } from "../lib/ledger";
import { GroupFrame } from "./group-frame";
import { rightCell, rightHead, twoLines } from "./paged-table";
import { StatementDay } from "./statement-dates";

const column = dataTableColumns<GroupBalance & { id: string }>();

function Balances({ group }: { group: FinanceGroup }) {
  const [day, setDay] = useState(() => dateText(new Date())); const query = useGroupBalancesQuery({ ...ledgerAudit.dealings, groupId: group.id, asOf: day }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, groupBalanceSchema.array(), "The balances could not be read.");
  const columns = useMemo(() => column.columns([
    column.accessor("claimCompany", { header: "Is owed", size: 185, cell: ({ row }) => twoLines(row.original.claimCompany) }), column.accessor("debtCompany", { header: "Owes", size: 185, cell: ({ row }) => twoLines(row.original.debtCompany) }),
    column.accessor("claim", { header: rightHead("In the books of the first"), size: 130, cell: ({ row: { original: item } }) => rightCell(formatMoney(item.claim, item.currency.symbol)) }), column.accessor("debt", { header: rightHead("In the books of the second"), size: 130, cell: ({ row: { original: item } }) => rightCell(formatMoney(item.debt, item.currency.symbol)) }),
    column.accessor("difference", { header: "Both sides", size: 115, cell: ({ row: { original: item } }) => item.difference === 0 ? <Badge>Agree</Badge> : <Badge variant="destructive">Differ by {formatMoney(Math.abs(item.difference), item.currency.symbol)}</Badge> }),
    column.accessor("waiting", { header: "Not accepted yet", size: 115, cell: ({ row: { original: item } }) => item.waiting ? twoLines(formatMoney(item.waitingAmount, item.currency.symbol), `${item.waiting} ${item.waiting === 1 ? "dealing" : "dealings"}`) : "–" }),
  ]), []);
  return <><StatementDay id="balances-day" label="At the end of" value={day} onChange={setDay} />
    <ClientDataTable label="Balances between companies" columns={columns} rows={(data ?? []).map((item, index) => ({ ...item, id: `${index}` }))} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={problem} onRetry={() => void query.refetch()} emptyTitle="The companies owe each other nothing" /></>;
}

/** What the companies owe each other. Each amount is read from the books of that company, so agreement is shown, not assumed. */
export function GroupBalancesPage() {
  return <GroupFrame title="Group balances" description="What the companies owe each other, by currency, from the books of each. Combined statements take these amounts out.">{(group) => <Balances key={group.id} group={group} />}</GroupFrame>;
}
