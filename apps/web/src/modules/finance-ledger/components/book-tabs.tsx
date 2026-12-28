import { useSearchParams } from "react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ReactNode } from "react";

export interface BookTab { value: string; label: string; content: () => ReactNode }

/** Tabs whose choice is in the address, so a link or the back button returns to it. Only the open one is drawn. */
export function BookTabs({ label, tabs }: { label: string; tabs: readonly BookTab[] }) {
  const [params, setParams] = useSearchParams(); const asked = params.get("view"); const open = tabs.find((item) => item.value === asked) ?? tabs[0];
  if (!open) return null;
  return <Tabs value={open.value} className="min-h-0 flex-1" onValueChange={(value) => setParams((current) => { const next = new URLSearchParams(current); next.set("view", value); next.delete("status"); return next; })}>
    <TabsList aria-label={label}>{tabs.map((item) => <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>)}</TabsList>
    <TabsContent value={open.value} className="flex min-h-0 flex-col gap-3">{open.content()}</TabsContent>
  </Tabs>;
}
