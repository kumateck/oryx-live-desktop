import assert from "node:assert/strict";
import test from "node:test";
import { navigationCatalog } from "../apps/web/src/modules/navigation/catalog.generated.ts";
import { activeNavigation, navigationPages, navigationTrail, visibleNavigation, type NavigationGroup, type NavigationItem } from "../apps/web/src/modules/navigation/navigation-model.ts";
import { navigationSections, withSections } from "../apps/web/src/modules/navigation/sections.ts";
import { withProductRecalls } from "../apps/web/src/modules/product-recalls/navigation.ts";

const catalog: readonly NavigationGroup[] = withProductRecalls(navigationCatalog);
const sectioned = withSections(catalog);
const owners = new Map<string, readonly NavigationItem[]>();
const collect = (item: NavigationItem) => { if (item.children) { owners.set(item.id, item.children); item.children.forEach(collect); } };
for (const group of catalog) { owners.set(group.id, group.items); group.items.forEach(collect); }
const user = (...permissions: string[]) => ({ state: "authenticated" as const, permissions: new Set(permissions) });

test("every entry of a sectioned module is placed in exactly one section", () => {
  for (const [ownerId, sections] of Object.entries(navigationSections)) {
    const placed = sections.flatMap((section) => section.items.map((key) => `${ownerId}.${key}`)).sort();
    const entries = (owners.get(ownerId) ?? []).map((item) => item.id).sort();
    assert.deepEqual(placed, entries, `${ownerId}: place each entry once in modules/navigation/sections.ts`);
  }
});

test("sections keep every page, address and permission", () => {
  const paths = (groups: readonly NavigationGroup[]) => navigationPages(groups).map((page) => page.path).sort();
  assert.deepEqual(paths(sectioned), paths(catalog));
  const context = user("CanViewVendors");
  assert.deepEqual(paths(withSections(visibleNavigation(catalog, context))), paths(visibleNavigation(catalog, context)));
});

test("a section with nothing the user may see is not shown", () => {
  const visible = withSections(visibleNavigation(catalog, user("CanViewVendors")));
  assert.deepEqual(visible.find((group) => group.id === "quality-assurance")?.items.map((item) => item.label), ["Suppliers"]);
});

test("an entry that has not been placed is still shown, after the sections", () => {
  const extra: NavigationItem = { id: "ehs.new-page", label: "New page", path: "/ehs/new-page" };
  const [ehs] = withSections(catalog.filter((group) => group.id === "ehs").map((group) => ({ ...group, items: [...group.items, extra] })));
  assert.equal(ehs?.items.at(-1), extra);
});

test("the trail names the section, and a page sharing its section's name is shown once as a link", () => {
  assert.deepEqual(navigationTrail(sectioned, "/finance-ledger/tax-codes").map((crumb) => crumb.label), ["Finance Ledger", "Tax", "Tax Codes"]);
  assert.deepEqual(navigationTrail(sectioned, "/finance-ledger/tax"), [{ label: "Finance Ledger" }, { label: "Tax", path: "/finance-ledger/tax" }]);
  assert.equal(activeNavigation(sectioned, "/finance-ledger/loans/42")?.itemId, "finance-ledger.loans");
});
