import { Link } from "react-router";
import { ChevronRight, Circle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import type { NavigationGroupId } from "../../modules/navigation/catalog.generated";
import { groupIcons } from "../../modules/navigation/group-icons";
import { activeNavigation, type ActiveNavigation, type NavigationGroup, type NavigationItem } from "../../modules/navigation/navigation-model";
import { useOpenHeadings } from "../../modules/navigation/use-open-headings";
import { useSelectedGroup } from "../../modules/navigation/use-selected-group";

function isGroupId(id: string): id is NavigationGroupId {
  return id in groupIcons;
}

type Headings = ReturnType<typeof useOpenHeadings>;

function Entry({ item, active, depth, headings }: { item: NavigationItem; active: ActiveNavigation | null; depth: number; headings: Headings }) {
  const current = active?.itemId === item.id;
  if (!item.children) return item.path ? <Link to={item.path} aria-current={current ? "page" : undefined}
    className={`sidebar-link ${current ? "active" : ""}`} style={{ paddingLeft: 10 + depth * 12 }}>{item.label}</Link> : null;
  return <details className="sidebar-section" open={headings.isOpen(item.id)}>
    <summary style={{ paddingLeft: 10 + depth * 12 }} onClick={(event) => { event.preventDefault(); headings.toggle(item.id); }}><span className="min-w-0 flex-1">{item.label}</span><ChevronRight aria-hidden="true" className="sidebar-section-chevron" /></summary>
    {item.path ? <Link to={item.path} aria-current={current ? "page" : undefined}
      className={`sidebar-link ${current ? "active" : ""}`} style={{ paddingLeft: 22 + depth * 12 }}>{item.label} overview</Link> : null}
    {item.children.map((child) => <Entry key={child.id} item={child} active={active} depth={depth + 1} headings={headings} />)}
  </details>;
}

export function WorkspaceNavigation({ groups, active, pathname, search = "", sidebarOpen, onOpenSidebar, navigationId = "module-navigation", userId }: {
  groups: readonly NavigationGroup[];
  active: ActiveNavigation | null;
  pathname: string;
  search?: string;
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  navigationId?: string;
  /** Headings opened or closed are remembered for this user. */
  userId?: string | undefined;
}) {
  const { selected, ownsPage, pick } = useSelectedGroup({ groups, active, pathname, search, storageId: navigationId });
  // An entry listed in two modules is marked in the one that is open.
  const marked = selected && ownsPage ? activeNavigation([selected], pathname, search) : active;
  const headings = useOpenHeadings({ group: selected, active: marked, userId });

  return <>
    <nav className="icon-rail" aria-label="Modules">
      {groups.map((group) => {
        const Icon = isGroupId(group.id) ? groupIcons[group.id] : Circle;
        const isSelected = group.id === selected?.id;
        return <Tooltip key={group.id}>
          <TooltipTrigger asChild>
            <button type="button" aria-label={group.label} aria-pressed={isSelected}
              className={`rail-link ${isSelected ? "active" : ""} ${active?.groupId === group.id ? "current" : ""}`}
              onClick={() => { pick(group.id); onOpenSidebar(); }}>
              <Icon aria-hidden="true" size={19} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={6}>{group.label}</TooltipContent>
        </Tooltip>;
      })}
    </nav>
    {sidebarOpen && selected ? <aside id={navigationId} className="module-sidebar" aria-label={`${selected.label} navigation`}>
      <div className="sidebar-heading"><h2>{selected.label}</h2></div>
      <div className="sidebar-items" key={selected.id}>
        {selected.items.map((item) => <Entry key={item.id} item={item} active={marked} depth={0} headings={headings} />)}
      </div>
    </aside> : null}
  </>;
}
