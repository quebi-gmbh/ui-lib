import { CalendarPlus } from "lucide-react"
import { useState } from "react"
import { Avatar } from "@/components/avatar"
import { Heading } from "@/components/heading"
import {
  PinboardProvider,
  PinOverview,
  PinParentLink,
  PinToggle,
  usePinboard,
} from "@/components/pinboard"
import { PinboardDirectory } from "@/components/pinboard-directory"
import { PinboardSidebar } from "@/components/pinboard-sidebar"
import type { PinArea, PinboardState } from "@/lib/pinboard"
import {
  AREAS,
  DEFAULT_BAR,
  FREQUENT_RECORDS,
  RECENT_RECORDS,
  SINGLE_WORKSPACE_AREAS,
  useCurrentArea,
} from "./pinboard-fixtures.examples"
import type { ComponentExample } from "./types"

/** The page beside the bar: the way back, the name, the pin — and tiles on an overview page. */
function Page() {
  const { byId, currentId } = usePinboard()
  const area = currentId ? byId.get(currentId) : undefined
  if (!area) return null
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <PinParentLink area={area.id} />
        <div className="flex items-center gap-2">
          <Heading level={3}>{area.label}</Heading>
          <PinToggle area={area.id} />
        </div>
      </div>
      {area.kind === "workflows" && <PinOverview of="workflows" />}
      {area.kind === "workspace" && <PinOverview of={area.id} />}
    </div>
  )
}

/**
 * The whole arrangement: one provider, the bar, the page, and the window.
 * `value` would be loaded for the signed-in user and `onChange` would save it.
 */
export function PinboardShell({
  areas = AREAS,
  initial = DEFAULT_BAR,
  current = "calendar",
  shortcut = null,
}: {
  areas?: PinArea[]
  initial?: PinboardState
  current?: string
  shortcut?: string | null
}) {
  const [bar, setBar] = useState(initial)
  const currentId = useCurrentArea(areas, current)
  return (
    <PinboardProvider
      areas={areas}
      value={bar}
      onChange={setBar}
      resetValue={DEFAULT_BAR}
      currentId={currentId}
    >
      <div className="flex h-160 w-full overflow-hidden border border-quebi-hairline">
        <PinboardSidebar
          logo={({ isRail }) => (
            <span className="font-display font-light text-xl">{isRail ? "q" : "quebi"}</span>
          )}
          homeHref="#home"
          shortcut={shortcut ? "⌘K" : null}
          footer={({ isRail }) => (
            <div className="flex items-center gap-2 px-1">
              <Avatar size="sm" initials="LS" alt="Lena Sommer" />
              {!isRail && <span className="truncate text-quebi-fg text-sm">Lena Sommer</span>}
            </div>
          )}
        />
        <main className="relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-8">
          <Page />
        </main>
      </div>
      <PinboardDirectory
        shortcut={shortcut}
        recent={RECENT_RECORDS}
        frequent={FREQUENT_RECORDS}
        recordsHref="#records"
        actions={(query) => [
          {
            id: "appointment",
            label: "new appointment",
            description: `“${query}”`,
            icon: CalendarPlus,
            href: "#workflows/book",
          },
        ]}
      />
    </PinboardProvider>
  )
}

export const pinboardSidebarExamples: ComponentExample[] = [
  {
    title: "A bar the user composed",
    description:
      "Two workspace groups and the workflow group, each under its head. Press a head's arrow to fold it, the first entry or ctrl/⌘ K to open everything, and the slider button to customise: drag a row, or select one and use the buttons — alt + arrows and delete work on the focused row. Drag the right edge to resize; below the minimum it snaps to icons.",
    frame: "none",
    render: () => <PinboardShell shortcut="k" />,
  },
  {
    title: "The open page is not in the bar",
    description:
      "It is shown anyway, dashed, exactly where it would be pinned — at the end of its workspace's group — with a pin to keep it. Studio nord is folded here; its arrow says how many rows it hides.",
    frame: "none",
    render: () => (
      <PinboardShell current="sued/customers" initial={{ ...DEFAULT_BAR, folded: ["nord"] }} />
    ),
  },
  {
    title: "Outside its group",
    description:
      "A workspace's page above its head keeps the tint and says which workspace on a second line; a workflow away from the workflow group carries the action mark. The row height does not change.",
    frame: "none",
    render: () => (
      <PinboardShell
        current="nord/invoices"
        initial={{
          ...DEFAULT_BAR,
          entries: ["nord/invoices", "close-day", "akademie/customers", "nord", "nord/appointments"],
        }}
      />
    ),
  },
  {
    title: "Icon rail",
    description:
      "Names move into tooltips, a count becomes a dot, and the hues keep the groups apart. Focus the right edge and press the right arrow to widen it again.",
    frame: "none",
    render: () => <PinboardShell initial={{ ...DEFAULT_BAR, isCollapsed: true }} />,
  },
  {
    title: "One workspace, no colours",
    description: "With a single workspace there is nothing to tell apart, so no hue is drawn.",
    frame: "none",
    render: () => (
      <PinboardShell
        areas={SINGLE_WORKSPACE_AREAS}
        initial={{
          ...DEFAULT_BAR,
          entries: ["calendar", "inbox", "nord", "nord/appointments", "nord/customers"],
        }}
      />
    ),
  },
]
