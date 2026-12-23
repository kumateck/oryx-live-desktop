import { useEffect, useState } from "react";
import { z } from "zod";
import { pageGroups, type ActiveNavigation, type NavigationGroup } from "./navigation-model";

/** The open module; `pickedAt` is set while it was chosen from the rail and the user is still on the same page. */
const memorySchema = z.object({ id: z.string(), pickedAt: z.string().optional() });
type Memory = z.infer<typeof memorySchema>;
const storageKey = (id: string) => `oryx.workspace.module.${id}`;

function readMemory(id: string): Memory | null {
  try { return memorySchema.safeParse(JSON.parse(window.sessionStorage.getItem(storageKey(id)) ?? "null")).data ?? null; } catch { return null; }
}

/**
 * The module whose sidebar is open. It follows the page, and stays where the user is when the page belongs to several modules
 * or to none. It is kept for the session, so a reload does not send the sidebar back to the first module.
 */
export function useSelectedGroup({ groups, active, pathname, search, storageId }: {
  groups: readonly NavigationGroup[]; active: ActiveNavigation | null; pathname: string; search: string;
  /** One per desktop tab, so tabs do not change each other's module. */
  storageId: string;
}) {
  const [memory, setMemory] = useState<Memory | null>(() => readMemory(storageId));
  const held = memory && groups.some((group) => group.id === memory.id) ? memory : null;
  const picked = held?.pickedAt === pathname;
  const owners = pageGroups(groups, pathname, search);
  const id = held && (picked || owners.includes(held.id)) ? held.id : active?.groupId ?? owners[0] ?? held?.id;
  // Follow the page. Nothing is remembered while no module is known, such as before the menu has loaded.
  if (id && !picked && (memory?.id !== id || memory.pickedAt !== undefined)) setMemory({ id });
  useEffect(() => {
    if (memory) try { window.sessionStorage.setItem(storageKey(storageId), JSON.stringify(memory)); } catch { /* a convenience only */ }
  }, [memory, storageId]);
  const selected = groups.find((group) => group.id === id) ?? groups[0];
  return { selected, ownsPage: Boolean(selected && owners.includes(selected.id)), pick: (next: string) => setMemory({ id: next, pickedAt: pathname }) };
}
