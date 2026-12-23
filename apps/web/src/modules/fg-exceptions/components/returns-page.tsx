import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { usePageSearch } from "@/shared/search/page-search";
import { exceptionKeys } from "../lib/exceptions";
import { BatchTab } from "./batch-tab";
import { ExceptionsTab } from "./exceptions-tab";
import { LogExceptionDialog } from "./log-exception-dialog";
import { ShipmentsTab } from "./shipments-tab";

const tabs = [{ id: "exceptions", label: "Returns & Exceptions" }, { id: "batch", label: "Batch Search" }, { id: "sent", label: "Sent Back to Customers" }] as const;

/** Returns, Recalls, Rework & Exceptions: packs taken out of trade, what was decided about them, and what went back to the customer. */
export function ReturnsPage() {
  const [active, select] = useTabParam(tabs, "exceptions");
  const [logging, setLogging] = useState(false);
  const search = usePageSearch("returns");
  return <section className="page-fill">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="eyebrow">FG WAREHOUSE</p><h1 className="text-xl font-semibold">Returns, Recalls, Rework &amp; Exceptions</h1>
        <p className="text-sm text-muted-foreground">Returned goods stay in restricted stock until someone decides what happens to them. The customer is never charged again.</p></div>
      <PermissionGuard require={exceptionKeys.log}><Button size="sm" onClick={() => setLogging(true)}><Plus />Log Return, Recall, or Rework</Button></PermissionGuard>
    </div>
    <Tabs label="Returns" tabs={tabs} active={active} onSelect={select}>
      {active === "exceptions" ? <ExceptionsTab search={search} /> : null}
      {active === "batch" ? <BatchTab /> : null}
      {active === "sent" ? <ShipmentsTab search={search} /> : null}
    </Tabs>
    {logging ? <LogExceptionDialog onClose={() => setLogging(false)} /> : null}
  </section>;
}
