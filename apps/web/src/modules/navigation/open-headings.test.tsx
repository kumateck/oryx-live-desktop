// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it } from "vitest";
import { WorkspaceNavigation } from "../../components/shell/workspace-navigation";
import { TooltipProvider } from "../../components/ui/tooltip";
import { activeNavigation, type NavigationGroup } from "./navigation-model";

beforeEach(() => { window.localStorage.clear(); window.sessionStorage.clear(); });
afterEach(cleanup);

const section = (name: string, pages: number) => ({ id: `m:${name}`, label: name, children: Array.from({ length: pages }, (_, index) => ({ id: `m.${name}-${index}`, label: `${name} ${index}`, path: `/m/${name}-${index}` })) });
const long: NavigationGroup[] = [{ id: "m", label: "Module", items: [section("Cash", 10), section("Tax", 10)] }];
const short: NavigationGroup[] = [{ id: "m", label: "Module", items: [section("Cash", 2), section("Tax", 2)] }];

const sidebar = (groups: NavigationGroup[], pathname: string, userId: string) => <MemoryRouter><TooltipProvider>
  <WorkspaceNavigation groups={groups} active={activeNavigation(groups, pathname)} pathname={pathname} sidebarOpen onOpenSidebar={() => undefined} userId={userId} />
</TooltipProvider></MemoryRouter>;
const isOpen = (name: string) => screen.getByText(name, { selector: "summary span" }).closest("details")?.open;
const click = (name: string) => userEvent.click(screen.getByText(name, { selector: "summary span" }));

it("opens every heading of a short module", () => {
  render(sidebar(short, "/elsewhere", "u1"));
  expect([isOpen("Cash"), isOpen("Tax")]).toEqual([true, true]);
});

it("opens only the heading above the current page in a long module", () => {
  render(sidebar(long, "/m/Tax-3", "u1"));
  expect([isOpen("Cash"), isOpen("Tax")]).toEqual([false, true]);
});

it("remembers an opened heading for that user only", async () => {
  const first = render(sidebar(long, "/m/Tax-3", "u1"));
  await click("Cash");
  expect(isOpen("Cash")).toBe(true);
  first.unmount();
  const again = render(sidebar(long, "/m/Tax-3", "u1"));
  expect(isOpen("Cash")).toBe(true);
  again.rerender(sidebar(long, "/m/Tax-3", "u2"));
  expect(isOpen("Cash")).toBe(false);
});

it("lets the current heading be closed, and shows a page again when the user goes to it", async () => {
  const view = render(sidebar(long, "/m/Tax-3", "u1"));
  await click("Tax");
  expect(isOpen("Tax")).toBe(false);
  view.rerender(sidebar(long, "/m/Cash-1", "u1"));
  expect([isOpen("Cash"), isOpen("Tax")]).toEqual([true, false]);
  view.rerender(sidebar(long, "/m/Tax-4", "u1"));
  expect([isOpen("Cash"), isOpen("Tax")]).toEqual([true, true]);
});

it("ignores a damaged stored value", () => {
  window.localStorage.setItem("oryx.workspace.headings.u1", "{not json");
  render(sidebar(long, "/m/Tax-3", "u1"));
  expect(isOpen("Tax")).toBe(true);
});
