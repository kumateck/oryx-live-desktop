import { useServerTable } from "@/shared/datatable";
import { usePageSearch } from "@/shared/search/page-search";
import { useRecallBatchesQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { recallPath } from "../lib/trace";
import { LedgerFrame } from "./ledger-frame";
import { StartsTable } from "./starts-table";

function Choose({ company }: { company: LedgerCompany }) {
  const search = usePageSearch("batches or items"); const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${search}` });
  const query = useRecallBatchesQuery({ ...ledgerAudit.trace, companyId: company.id, ...(search ? { searchQuery: search } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  return <StartsTable label="Batches" sales={false} company={company} query={query} table={table} path={recallPath} empty={search ? "No batch or item has this name" : "No batches yet"} />;
}

/** Choose the material or product batch that would be recalled. */
export function RecallPage() {
  return <LedgerFrame title="Recall value" description="Choose a material or product batch to see what a recall is worth. This page only calculates; it starts no recall.">{(company) => <Choose key={company.id} company={company} />}</LedgerFrame>;
}
