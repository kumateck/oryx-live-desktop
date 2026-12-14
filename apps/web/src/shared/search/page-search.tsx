import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, useSearchParams } from "react-router";
import { normalizeSearchTerm, searchParam, withSearchTerm } from "./search-term";

/** What the open page offers to the header search. */
export interface PageSearchTarget {
  /** Plural name of the records, for the placeholder: "users" gives "Search users". */
  label: string;
  /** True while the page is fetching results for the current term. */
  busy: boolean;
}

interface PageSearchContextValue {
  target: PageSearchTarget | null;
  register: (target: PageSearchTarget | null) => void;
}

const PageSearchContext = createContext<PageSearchContextValue | null>(null);
const PageSearchInputContext = createContext<{
  applied: string;
  draft: string;
  setDraft: (value: string) => void;
  clear: () => void;
} | null>(null);

/** Connects the header search box to whichever page is open. Placed once, in the workspace shell. */
export function PageSearchProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<PageSearchTarget | null>(null);
  const register = useCallback((next: PageSearchTarget | null) => {
    setTarget((current) => current?.label === next?.label && current?.busy === next?.busy ? current : next);
  }, []);
  const value = useMemo(() => ({ target, register }), [target, register]);
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const applied = normalizeSearchTerm(params.get(searchParam));
  const [entry, setEntry] = useState({ pathname, applied, draft: applied });
  const draft = entry.pathname === pathname && (entry.applied === applied || normalizeSearchTerm(entry.draft) === applied)
    ? entry.draft : applied;
  if (entry.pathname !== pathname || entry.applied !== applied) setEntry({ pathname, applied, draft });
  const setDraft = useCallback((value: string) => setEntry({ pathname, applied, draft: value }), [pathname, applied]);
  const filtering = target !== null;

  useEffect(() => {
    const term = normalizeSearchTerm(draft);
    if (!filtering || term === applied) return;
    const timer = window.setTimeout(() => {
      setParams((current) => withSearchTerm(current, term), { replace: true });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [filtering, draft, applied, pathname, setParams]);

  const clear = useCallback(() => {
    setDraft("");
    if (filtering && applied) setParams((current) => withSearchTerm(current, ""), { replace: true });
  }, [setDraft, filtering, applied, setParams]);
  const input = useMemo(() => ({ applied, draft, setDraft, clear }), [applied, draft, setDraft, clear]);
  return <PageSearchContext.Provider value={value}>
    <PageSearchInputContext.Provider value={input}>{children}</PageSearchInputContext.Provider>
  </PageSearchContext.Provider>;
}

export function usePageSearchInput() {
  const input = useContext(PageSearchInputContext);
  if (!input) throw new Error("Search inputs require PageSearchProvider.");
  return input;
}

export function usePageSearchTarget(): PageSearchTarget | null {
  return useContext(PageSearchContext)?.target ?? null;
}

/**
 * Called by a list page to receive the header search. Returns the term to filter by, read from the
 * address. The page announces what it searches and whether it is busy; it is forgotten when the page closes.
 */
export function usePageSearch(label: string, busy = false): string {
  const context = useContext(PageSearchContext);
  const register = context?.register;
  const [params] = useSearchParams();
  useEffect(() => { register?.({ label, busy }); }, [register, label, busy]);
  useEffect(() => () => register?.(null), [register]);
  return normalizeSearchTerm(params.get(searchParam));
}
