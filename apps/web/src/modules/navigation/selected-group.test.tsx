// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it } from "vitest";
import { TooltipProvider } from "../../components/ui/tooltip";
import { WorkspaceNavigation } from "../../components/shell/workspace-navigation";
import { availableNavigation, pagePath } from "./availability";
import { navigationCatalog } from "./catalog.generated";
import { activeNavigation, pageGroups, type NavigationGroup } from "./navigation-model";

const groups: NavigationGroup[] = [
  { id: "main", label: "Main", items: [{ id: "home", label: "Dashboard", path: "/home" }] },
  { id: "crm", label: "CRM", items: [{ id: "customers", label: "Customers", path: "/crm/customers" }] },
  { id: "quality-control", label: "Quality Control", items: [{ id: "qc-retests", label: "Retests", path: "/qc/retests" }] },
  { id: "quality-assurance", label: "Quality Assurance", items: [{ id: "qa-retests", label: "Retests", path: "/qc/retests" }] },
];
function page(pathname: string, shown = groups, tab = "module-navigation") {
  return <MemoryRouter><TooltipProvider><WorkspaceNavigation groups={shown} active={activeNavigation(shown, pathname)} pathname={pathname}
    navigationId={tab} sidebarOpen onOpenSidebar={() => {}} /></TooltipProvider></MemoryRouter>;
}
const open = () => screen.getByRole("complementary").getAttribute("aria-label");
/** A reload keeps the session but starts every component again. */
function reload(pathname: string, shown = groups) { cleanup(); return render(page(pathname, shown)); }

beforeEach(() => window.sessionStorage.clear());
afterEach(cleanup);

it("opens the module of a record that has no menu entry, also without anything remembered", () => {
  render(page("/crm/quotations/1"));
  expect(open()).toBe("CRM navigation");
});

it("stays on the module after a reload and on pages that belong to no module", () => {
  const view = render(page("/crm/customers"));
  view.rerender(page("/account"));
  expect(open()).toBe("CRM navigation");
  reload("/account");
  expect(open()).toBe("CRM navigation");
});

it("keeps the module picked from the rail through a reload, then follows the next page", () => {
  render(page("/crm/customers"));
  fireEvent.click(screen.getByRole("button", { name: "Quality Control" }));
  const view = reload("/crm/customers");
  expect(open()).toBe("Quality Control navigation");
  view.rerender(page("/home"));
  expect(open()).toBe("Main navigation");
  view.rerender(page("/crm/customers"));
  expect(open()).toBe("CRM navigation");
});

it("keeps the module in use when an entry is listed in two, and marks the entry there", () => {
  render(page("/home"));
  fireEvent.click(screen.getByRole("button", { name: "Quality Control" }));
  reload("/qc/retests");
  expect(open()).toBe("Quality Control navigation");
  expect(screen.getByRole("link", { name: "Retests" }).getAttribute("aria-current")).toBe("page");
});

it("ignores a remembered module the user may no longer see, and does not share it between tabs", () => {
  render(page("/crm/customers"));
  reload("/account", groups.filter((group) => group.id !== "crm"));
  expect(open()).toBe("Main navigation");
  cleanup();
  render(page("/account", groups, "module-navigation-2"));
  expect(open()).toBe("Main navigation");
});

it("places every workspace page in a module", () => {
  const pages = Object.keys(import.meta.glob("../../pages/**/page.tsx"))
    .filter((file) => file.includes("/(workspace)/")).map(pagePath).filter((path) => !path.includes("[..."));
  const available = availableNavigation(navigationCatalog, pages);
  expect(pages.length).toBeGreaterThan(100);
  expect(pages.filter((path) => pageGroups(available, path.replace(/\[[^\]]+\]/g, "x")).length === 0)).toEqual([]);
  expect(activeNavigation(available, "/crm/quotations/1")?.itemId).toBe("crm.production-order");
});
