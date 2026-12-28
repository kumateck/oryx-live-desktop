import { canAccess, type AccessContext } from "../../shared/auth/access.ts";

export interface NavigationItem {
  readonly id: string;
  readonly label: string;
  /** App path, optionally with a query string that selects a tab. */
  readonly path?: string;
  /** Pages that belong to this entry though their addresses do not start with its path. */
  readonly covers?: readonly string[];
  /** Shown when the user holds any of these. Absent means no permission is required. */
  readonly permissions?: readonly string[];
  /** Shown only to these accounts (by email, ignoring case), in addition to any permissions. */
  readonly accounts?: readonly string[];
  readonly children?: readonly NavigationItem[];
}

export interface NavigationGroup {
  readonly id: string;
  readonly label: string;
  readonly items: readonly NavigationItem[];
}

function allowed(item: NavigationItem, context: AccessContext): boolean {
  if (item.accounts && !canAccess({ kind: "account", emails: item.accounts }, context)) return false;
  return item.permissions
    ? canAccess({ kind: "some", permissions: item.permissions }, context)
    : canAccess({ kind: "authenticated" }, context);
}

function visibleItem(item: NavigationItem, context: AccessContext): NavigationItem | null {
  if (!allowed(item, context)) return null;
  if (!item.children) return item;
  const children = item.children.flatMap((child) => visibleItem(child, context) ?? []);
  // A heading with nothing visible under it is hidden; an entry with its own page stays.
  if (children.length === 0) return item.path ? { id: item.id, label: item.label, path: item.path } : null;
  return { ...item, children };
}

/** Groups and entries the user may see, in catalog order. Empty groups are dropped. */
export function visibleNavigation(groups: readonly NavigationGroup[], context: AccessContext): NavigationGroup[] {
  return groups.flatMap((group) => {
    const items = group.items.flatMap((item) => visibleItem(item, context) ?? []);
    return items.length ? [{ ...group, items }] : [];
  });
}

/** How well an entry's path matches the current address: higher is more specific, -1 is no match. */
function matchScore(path: string, pathname: string, search: string): number {
  const [itemPath = "", itemQuery = ""] = path.split("?");
  if (pathname !== itemPath && !pathname.startsWith(`${itemPath}/`)) return -1;
  const exact = pathname === itemPath ? 1000 : 0;
  if (!itemQuery) return exact + itemPath.length * 2;
  const current = new URLSearchParams(search);
  const wanted = [...new URLSearchParams(itemQuery)];
  return wanted.every(([key, value]) => current.get(key) === value) ? exact + itemPath.length * 2 + 1 : -1;
}

export interface ActiveNavigation { readonly groupId: string; readonly itemId: string; readonly trail: readonly string[] }

/** The entry that best matches the address, with the IDs of its ancestors. */
export function activeNavigation(groups: readonly NavigationGroup[], pathname: string, search = ""): ActiveNavigation | null {
  let best: (ActiveNavigation & { score: number }) | null = null;
  const visit = (groupId: string, item: NavigationItem, trail: readonly string[]) => {
    const score = Math.max(-1, ...[item.path, ...(item.covers ?? [])].map((path) => path ? matchScore(path, pathname, search) : -1));
    // Later entries win ties so a child is preferred over a parent that shares its path.
    if (score >= 0 && (!best || score >= best.score)) best = { groupId, itemId: item.id, trail, score };
    for (const child of item.children ?? []) visit(groupId, child, [...trail, item.id]);
  };
  for (const group of groups) for (const item of group.items) visit(group.id, item, []);
  return best;
}

function entryPaths(item: NavigationItem): string[] {
  return [...(item.path ? [item.path] : []), ...(item.covers ?? []), ...(item.children ?? []).flatMap(entryPaths)];
}

/**
 * The groups a page belongs to, in catalog order. Some entries are listed in two modules. A page no entry leads to, such as
 * a record opened after saving, belongs to the groups whose entries share the longest start of its address.
 */
export function pageGroups(groups: readonly NavigationGroup[], pathname: string, search = ""): string[] {
  const paths = groups.map((group) => ({ id: group.id, paths: group.items.flatMap(entryPaths) }));
  const scored = paths.map((group) => ({ id: group.id, score: Math.max(-1, ...group.paths.map((path) => matchScore(path, pathname, search))) }));
  const best = Math.max(-1, ...scored.map((group) => group.score));
  if (best >= 0) return scored.filter((group) => group.score === best).map((group) => group.id);
  const segments = pathname.split("/").filter(Boolean);
  for (let length = segments.length; length > 0; length -= 1) {
    const start = `/${segments.slice(0, length).join("/")}`;
    const near = paths.filter((group) => group.paths.some((path) => {
      const address = path.split("?")[0] ?? "";
      return address === start || address.startsWith(`${start}/`);
    }));
    if (near.length) return near.map((group) => group.id);
  }
  return [];
}

export interface NavigationMatch { readonly label: string; readonly path: string; readonly context: string }

/** Flat list of pages for search, with the group and heading each one sits under. */
export function navigationPages(groups: readonly NavigationGroup[]): NavigationMatch[] {
  const pages = new Map<string, NavigationMatch>();
  const visit = (item: NavigationItem, context: string) => {
    if (item.path && !pages.has(item.path)) pages.set(item.path, { label: item.label, path: item.path, context });
    for (const child of item.children ?? []) visit(child, `${context} · ${item.label}`);
  };
  for (const group of groups) for (const item of group.items) visit(item, group.label);
  return [...pages.values()];
}

export interface NavigationCrumb { readonly label: string; readonly path?: string }

/**
 * Where a page sits in the navigation: its group, any headings above it, and the sidebar entry
 * itself. Only the entry is a page, so only it carries a path; group and headings are plain text.
 */
export function navigationTrail(groups: readonly NavigationGroup[], pathname: string, search = ""): NavigationCrumb[] {
  const active = activeNavigation(groups, pathname, search);
  const group = groups.find((item) => item.id === active?.groupId);
  if (!active || !group) return [];
  const crumbs: NavigationCrumb[] = [{ label: group.label }];
  let level: readonly NavigationItem[] = group.items;
  for (const id of [...active.trail, active.itemId]) {
    const item = level.find((candidate) => candidate.id === id);
    if (!item) break;
    // A heading and its first entry often share a name ("Dashboard" over "Overview" is fine, "Users" over "Users" is noise):
    // the name is shown once, and links to the page when there is one.
    if (crumbs.length > 1 && crumbs[crumbs.length - 1]?.label === item.label) crumbs.pop();
    if (crumbs[crumbs.length - 1]?.label !== item.label) {
      crumbs.push(id === active.itemId && item.path ? { label: item.label, path: item.path } : { label: item.label });
    }
    level = item.children ?? [];
  }
  return crumbs;
}
