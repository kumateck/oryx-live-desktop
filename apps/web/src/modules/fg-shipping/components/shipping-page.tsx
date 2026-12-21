import { useMemo } from "react";
import { NoAccess } from "@/shared/auth/no-access";
import { useAccess } from "@/shared/auth/use-access";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { usePageSearch } from "@/shared/search/page-search";
import { shippingKeys } from "../lib/shipping";
import { LoadingRecordsTab } from "./loading-records-tab";
import { ReadyForLoadingTab } from "./ready-for-loading-tab";
import { SubstitutionsTab } from "./substitutions-tab";
import { WaybillsTab } from "./waybills-tab";

type ShippingTab = "ready" | "loading" | "waybills" | "substitution";
const all: readonly (TabItem<ShippingTab> & { key: string })[] = [
  { id: "ready", label: "Transactions Ready for Loading", key: shippingKeys.view },
  { id: "loading", label: "Loading Records & Container Capacity", key: shippingKeys.view },
  { id: "waybills", label: "Waybills, Dispatch & Delivery Confirmation", key: shippingKeys.view },
  { id: "substitution", label: "Batch Substitution", key: shippingKeys.viewSubstitutions },
];

/** Loading, Waybills & Delivery: each tab shows only to people holding its view key. */
export function ShippingPage() {
  const { has } = useAccess();
  const tabs = useMemo(() => all.filter((tab) => has(tab.key)), [has]);
  const [active, select] = useTabParam(tabs, tabs[0]?.id ?? "ready");
  const search = usePageSearch("shipping");
  if (tabs.length === 0) return <NoAccess />;
  return <section className="page-fill">
    <div><p className="eyebrow">FG WAREHOUSE</p><h1 className="text-xl font-semibold">Loading, Waybills &amp; Delivery</h1>
      <p className="text-sm text-muted-foreground">Load transactions before or after approval; issue waybills and dispatch once the order is approved, then confirm delivery.</p></div>
    <Tabs label="Shipping" tabs={tabs} active={active} onSelect={select}>
      {active === "ready" ? <ReadyForLoadingTab /> : null}
      {active === "loading" ? <LoadingRecordsTab search={search} /> : null}
      {active === "waybills" ? <WaybillsTab search={search} /> : null}
      {active === "substitution" ? <SubstitutionsTab search={search} /> : null}
    </Tabs>
  </section>;
}
