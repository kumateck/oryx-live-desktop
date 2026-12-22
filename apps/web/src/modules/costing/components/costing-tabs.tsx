import { useAccess } from "@/shared/auth/use-access";
import { NavLink } from "react-router";
import { cn } from "@/lib/utils";
import { commercialKeys, pendingPath, transactionsPath } from "../lib/commercial-transactions";
import { agreementsPath, costingPath } from "../lib/costing";
import { creditNoteKeys, creditNotesPath } from "../lib/credit-notes";
import { batchCostsPath, landedCostKeys, landedCostsPath } from "../lib/landed-costs";
import { materialSchedulePath } from "../lib/material-schedule";
import { productSchedulePath } from "../lib/product-schedule";

// Price lists, then the Costing activities of the Final Finished Goods Processes document (Pending Packing Lists, Commercial Transactions).
const views = [
  { to: costingPath, label: "Price lists", end: true, permission: "CanViewCostingPriceList" },
  { to: pendingPath, label: "Pending packing lists", end: false, permission: commercialKeys.view },
  { to: transactionsPath, label: "Commercial transactions", end: false, permission: commercialKeys.view },
  { to: creditNotesPath, label: "Credit notes", end: false, permission: creditNoteKeys.view },
  { to: landedCostsPath, label: "Landed costs", end: false, permission: landedCostKeys.view },
  { to: batchCostsPath, label: "Batch costs", end: false, permission: landedCostKeys.viewBatches },
  { to: materialSchedulePath, label: "Material cost schedule", end: false, permission: landedCostKeys.viewSchedule },
  { to: productSchedulePath, label: "Product costing schedule", end: false, permission: landedCostKeys.viewProductSchedule },
  { to: agreementsPath, label: "Customer agreements", end: false, permission: "ManageCosting" },
] as const;

/** Switches between the Costing views. Each is its own address, so either can be linked to. */
export function CostingTabs() {
  const { has } = useAccess();
  return <nav aria-label="Costing views" className="flex flex-wrap gap-1 border-b">
    {views.filter((view) => has(view.permission)).map((view) => <NavLink key={view.to} to={view.to} end={view.end} className={({ isActive }) => cn("-mb-px border-b-2 px-3 py-1.5 text-sm", isActive ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>{view.label}</NavLink>)}
  </nav>;
}
