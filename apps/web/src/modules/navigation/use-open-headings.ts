import { useState } from "react";
import { z } from "zod";
import type { ActiveNavigation, NavigationGroup, NavigationItem } from "./navigation-model";

const choicesSchema = z.record(z.string(), z.boolean());
type Choices = Readonly<Record<string, boolean>>;
const storageKey = (userId: string) => `oryx.workspace.headings.${userId}`;

function readChoices(userId: string | undefined): Choices {
  if (!userId) return {};
  try { return choicesSchema.safeParse(JSON.parse(window.localStorage.getItem(storageKey(userId)) ?? "null")).data ?? {}; } catch { return {}; }
}

/** A module with no more pages than this shows them all; a longer one opens only the headings above the current page. */
export const shortModulePages = 15;

function pageCount(items: readonly NavigationItem[]): number {
  return items.reduce((total, item) => total + (item.path ? 1 : 0) + pageCount(item.children ?? []), 0);
}

/**
 * Which headings of the open module are expanded. A heading the user opens or closes stays that way for them on
 * this computer. Going to a page always shows it, even under a heading they had closed.
 */
export function useOpenHeadings({ group, active, userId }: { group: NavigationGroup | undefined; active: ActiveNavigation | null; userId?: string | undefined }) {
  const [state, setState] = useState(() => ({ userId, choices: readChoices(userId) }));
  const [shown, setShown] = useState<{ itemId: string | null; headings: readonly string[] }>({ itemId: null, headings: [] });
  if (state.userId !== userId) setState({ userId, choices: readChoices(userId) });

  const itemId = active?.itemId ?? null;
  if (shown.itemId !== itemId) {
    const above = active ? [...active.trail, active.itemId] : [];
    // Headings opened by an earlier page stay open, so the list does not jump under the pointer.
    setShown({ itemId, headings: [...new Set([...shown.headings, ...above])] });
    if (above.some((id) => state.choices[id] === false)) {
      setState({ ...state, choices: Object.fromEntries(Object.entries(state.choices).filter(([id]) => !above.includes(id))) });
    }
  }

  const short = pageCount(group?.items ?? []) <= shortModulePages;
  const isOpen = (id: string) => state.choices[id] ?? (short || shown.headings.includes(id));
  const toggle = (id: string) => {
    const open = !isOpen(id);
    setState({ ...state, choices: { ...state.choices, [id]: open } });
    // Desktop tabs share the stored choices, so add to what is there now.
    if (userId) try { window.localStorage.setItem(storageKey(userId), JSON.stringify({ ...readChoices(userId), [id]: open })); } catch { /* a convenience only */ }
  };
  return { isOpen, toggle };
}
