import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { usePageSearchTarget } from "./page-search";
import { isSearchShortcut, isTypingTarget, normalizeSearchTerm, searchParam, withSearchTerm } from "./search-term";

/** State of the header search box: what is typed, where it is sent, and the keyboard shortcut. */
export function useHeaderSearch() {
  const target = usePageSearchTarget();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const applied = normalizeSearchTerm(params.get(searchParam));
  const [entry, setEntry] = useState({ pathname, draft: applied });
  const draft = entry.pathname === pathname ? entry.draft : applied;
  if (entry.pathname !== pathname) setEntry({ pathname, draft: applied });
  const setDraft = (value: string) => setEntry({ pathname, draft: value });
  const [open, setOpen] = useState(applied !== "");
  const input = useRef<HTMLInputElement>(null);

  // Typing filters the open page once the user pauses. Pages that take no search are left alone.
  useEffect(() => {
    const term = normalizeSearchTerm(draft);
    if (!target || term === applied) return;
    const timer = window.setTimeout(() => {
      setParams((current) => withSearchTerm(current, term), { replace: true });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [target, draft, applied, pathname, setParams]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!isSearchShortcut(event, isTypingTarget(event.target))) return;
      event.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => { input.current?.focus(); input.current?.select(); });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const clear = () => {
    setDraft("");
    if (target && applied) setParams((current) => withSearchTerm(current, ""), { replace: true });
  };
  return {
    target, input, draft, setDraft, open, applied,
    pending: Boolean(target) && (normalizeSearchTerm(draft) !== applied || target?.busy === true),
    show: () => { setOpen(true); requestAnimationFrame(() => input.current?.focus()); },
    hide: () => { clear(); setOpen(false); },
    clear,
  };
}
