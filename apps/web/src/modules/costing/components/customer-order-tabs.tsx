import { NavLink } from "react-router";
import { cn } from "@/lib/utils";
import { approvedOrdersPath, customerOrdersPath } from "../lib/commercial-transactions";

/** The two Customer Purchase Order tabs of the Final Finished Goods Processes document. Both need the same view key. */
export function CustomerOrderTabs() {
  return <nav aria-label="Customer purchase order views" className="flex flex-wrap gap-1 border-b">
    {[{ to: customerOrdersPath, label: "Yet to send PFI" }, { to: approvedOrdersPath, label: "Approved to customer orders" }].map((view) =>
      <NavLink key={view.to} to={view.to} end className={({ isActive }) => cn("-mb-px border-b-2 px-3 py-1.5 text-sm",
        isActive ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>{view.label}</NavLink>)}
  </nav>;
}
