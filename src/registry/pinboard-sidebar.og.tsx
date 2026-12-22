import { Building, CalendarDays, Inbox } from "lucide-react"
import { Card } from "@/components/card"
import { PinboardProvider } from "@/components/pinboard"
import { PinboardSidebar } from "@/components/pinboard-sidebar"
import { emptyPinboard, type PinArea } from "@/lib/pinboard"
import type { OgScene } from "./types"

const AREAS: PinArea[] = [
  { id: "inbox", kind: "page", label: "inbox", href: "#inbox", icon: Inbox, count: 6 },
  { id: "nord", kind: "workspace", label: "studio nord", href: "#nord", icon: Building, hue: "blue" },
  {
    id: "appointments",
    kind: "workspace-page",
    workspace: "nord",
    label: "appointments",
    href: "#appointments",
    icon: CalendarDays,
  },
  // A second workspace, not in the bar: hues are only drawn when there are two to tell apart.
  { id: "sued", kind: "workspace", label: "studio süd", href: "#sued", hue: "orange" },
]

/**
 * The bar in a box the height of the stage: the filled directory entry, one
 * plain row with a count, and one group — a filled head over its tinted,
 * current entry. That is every surface the bar has, in three rows.
 *
 * No logo, no shortcut chip and no second line: at this scale the stage has
 * room for the fixed entry, three rows and the footer, and nothing else.
 */
export const pinboardSidebarOgScene: OgScene = {
  scale: 1.4,
  render: () => (
    <Card className="h-64 w-68 overflow-hidden p-0">
      <PinboardProvider
        areas={AREAS}
        value={{ ...emptyPinboard, entries: ["inbox", "nord", "appointments"] }}
        onChange={() => {}}
        currentId="appointments"
      >
        <PinboardSidebar shortcut={null} className="border-r-0" />
      </PinboardProvider>
    </Card>
  ),
}
