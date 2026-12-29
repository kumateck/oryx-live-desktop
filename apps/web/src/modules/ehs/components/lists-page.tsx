import { useSearchParams } from "react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ehsListOf, ehsLists } from "../lib/ehs";
import { EhsHeader } from "./ehs-header";
import { ListPanel } from "./list-panel";

/** The choice of list is in the address, so a link or the back button returns to it. */
export function EhsListsPage() {
  const [params, setParams] = useSearchParams();
  const list = ehsListOf(params.get("list"));
  return <section className="page-fill">
    <EhsHeader title="EHS lists" description="The choices people see when they fill in incidents, observations, findings, costs, regulations and licences." />
    <Tabs value={list.value} className="min-h-0 flex-1" onValueChange={(value) => setParams({ list: value })}>
      <TabsList aria-label="EHS lists" className="h-auto max-w-full flex-wrap justify-start">{ehsLists.map((item) => <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>)}</TabsList>
      <TabsContent value={list.value} className="flex min-h-0 flex-col gap-3"><ListPanel key={list.value} list={list} /></TabsContent>
    </Tabs>
  </section>;
}
