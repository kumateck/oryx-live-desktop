import { useEffect, useRef, useState } from "react";
import { usePageSearchInput, usePageSearchTarget } from "./page-search";
import { isSearchShortcut, isTypingTarget, normalizeSearchTerm } from "./search-term";

/** State of the header search box: what is typed, where it is sent, and the keyboard shortcut. */
export function useHeaderSearch() {
  const target = usePageSearchTarget();
  const { applied, draft, setDraft, clear } = usePageSearchInput();
  const [open, setOpen] = useState(applied !== "");
  const input = useRef<HTMLInputElement>(null);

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

  return {
    target, input, draft, setDraft, open, applied,
    pending: Boolean(target) && (normalizeSearchTerm(draft) !== applied || target?.busy === true),
    show: () => { setOpen(true); requestAnimationFrame(() => input.current?.focus()); },
    hide: () => { clear(); setOpen(false); },
    clear,
  };
}
