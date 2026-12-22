/**
 * Shared demo data for the three pinboard galleries.
 *
 * Not a gallery entry of its own — it exports no `ComponentExample[]`. One
 * catalogue for the bar, the directory window and the overview tiles, because
 * the point of the three is that they read the same list.
 */
import {
  Building,
  Building2,
  CalendarDays,
  CalendarPlus,
  ChartColumn,
  ClipboardCheck,
  GraduationCap,
  House,
  Inbox,
  ListChecks,
  Receipt,
  UserPlus,
  Users,
  Zap,
} from "lucide-react"
import { useEffect, useState } from "react"
import { emptyPinboard, type PinArea, type PinboardState } from "@/lib/pinboard"

const workspacePages = (workspace: string, counts: Record<string, number> = {}): PinArea[] => [
  {
    id: `${workspace}/appointments`,
    kind: "workspace-page",
    workspace,
    label: "appointments",
    href: `#${workspace}/appointments`,
    group: "day to day",
    icon: CalendarDays,
    count: counts.appointments,
    countLabel: counts.appointments ? `${counts.appointments} waiting` : undefined,
  },
  {
    id: `${workspace}/customers`,
    kind: "workspace-page",
    workspace,
    label: "customers",
    href: `#${workspace}/customers`,
    group: "day to day",
    icon: Users,
  },
  {
    id: `${workspace}/invoices`,
    kind: "workspace-page",
    workspace,
    label: "invoices",
    href: `#${workspace}/invoices`,
    group: "billing",
    icon: Receipt,
    count: counts.invoices,
    countLabel: counts.invoices ? `${counts.invoices} unpaid` : undefined,
  },
  {
    id: `${workspace}/reports`,
    kind: "workspace-page",
    workspace,
    label: "reports",
    href: `#${workspace}/reports`,
    group: "billing",
    icon: ChartColumn,
    isNew: workspace === "nord",
  },
]

/** Everything this user may open. In an app this comes from the server, already filtered by role. */
export const AREAS: PinArea[] = [
  { id: "home", kind: "page", label: "home", href: "#home", icon: House, isFixed: true },
  { id: "calendar", kind: "page", label: "my calendar", href: "#calendar", icon: CalendarDays },
  {
    id: "inbox",
    kind: "page",
    label: "inbox",
    href: "#inbox",
    icon: Inbox,
    count: 6,
    countLabel: "6 unread",
  },
  { id: "tasks", kind: "page", label: "my tasks", href: "#tasks", icon: ListChecks },

  { id: "workflows", kind: "workflows", label: "start something", href: "#workflows", icon: Zap },
  {
    id: "book",
    kind: "workflow",
    label: "book appointment",
    href: "#workflows/book",
    group: "appointments",
    icon: CalendarPlus,
    status: "next free slot tomorrow",
  },
  {
    id: "new-customer",
    kind: "workflow",
    label: "new customer",
    href: "#workflows/new-customer",
    group: "customers",
    icon: UserPlus,
    status: "2 drafts",
  },
  {
    id: "close-day",
    kind: "workflow",
    label: "close the day",
    href: "#workflows/close-day",
    group: "billing",
    icon: ClipboardCheck,
    status: "3 without notes",
    count: 3,
    countLabel: "3 without notes",
  },

  { id: "nord", kind: "workspace", label: "studio nord", href: "#nord", icon: Building, hue: "blue" },
  ...workspacePages("nord", { appointments: 4 }),
  { id: "sued", kind: "workspace", label: "studio süd", href: "#sued", icon: Building2, hue: "orange" },
  ...workspacePages("sued", { invoices: 2 }),
  {
    id: "akademie",
    kind: "workspace",
    label: "akademie",
    href: "#akademie",
    icon: GraduationCap,
    hue: "emerald",
  },
  ...workspacePages("akademie"),

  {
    id: "record/okafor",
    kind: "record",
    workspace: "nord",
    label: "Ada Okafor",
    href: "#nord/customers/okafor",
    initials: "AO",
  },
  {
    id: "record/lindqvist",
    kind: "record",
    workspace: "sued",
    label: "Mats Lindqvist",
    href: "#sued/customers/lindqvist",
    initials: "ML",
  },
  {
    id: "record/tanaka",
    kind: "record",
    workspace: "nord",
    label: "Yuki Tanaka",
    href: "#nord/customers/tanaka",
    initials: "YT",
  },
]

/** The same app for a user who belongs to one workspace: nothing to tell apart, so no hues. */
export const SINGLE_WORKSPACE_AREAS = AREAS.filter(
  (area) => area.id !== "sued" && area.id !== "akademie" && !["sued", "akademie"].includes(area.workspace ?? ""),
)

/** What a new user starts with, and what "reset to default" goes back to. */
export const DEFAULT_BAR: PinboardState = {
  ...emptyPinboard,
  entries: [
    "calendar",
    "inbox",
    "workflows",
    "book",
    "nord",
    "nord/appointments",
    "nord/customers",
    "sued",
    "sued/invoices",
  ],
}

export const RECENT_RECORDS = ["record/okafor", "record/lindqvist"]
export const FREQUENT_RECORDS = ["record/tanaka", "record/okafor"]

/**
 * The open page, for a demo with no router: the area whose `href` is the
 * location hash. An app passes its route's area id as `currentId` instead.
 */
export function useCurrentArea(areas: readonly PinArea[], initial: string | null) {
  const [current, setCurrent] = useState(initial)
  useEffect(() => {
    const onHashChange = () => {
      const area = areas.find((candidate) => candidate.href === window.location.hash)
      if (area) setCurrent(area.id)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [areas])
  return current
}
