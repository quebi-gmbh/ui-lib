import { CalendarDays, Inbox, ListChecks, Receipt } from "lucide-react"
import { PinboardProvider } from "@/components/pinboard"
import { PinboardDirectory } from "@/components/pinboard-directory"
import { emptyPinboard, type PinArea } from "@/lib/pinboard"
import type { OgScene } from "./types"

const AREAS: PinArea[] = [
  { id: "calendar", kind: "page", label: "calendar", href: "#calendar", icon: CalendarDays },
  { id: "inbox", kind: "page", label: "inbox", href: "#inbox", icon: Inbox, count: 6 },
  { id: "tasks", kind: "page", label: "tasks", href: "#tasks", icon: ListChecks },
  { id: "invoices", kind: "page", label: "invoices", href: "#invoices", icon: Receipt, isNew: true },
]

/**
 * The window open on a catalogue of four pages: the search field, one section,
 * and a pin on every row — two of them already in the bar. Workflows,
 * workspaces and records would each add a section the stage has no room for,
 * and the two targets per row are what the picture has to show.
 */
export const pinboardDirectoryOgScene: OgScene = {
  scale: 1.6,
  render: () => (
    <PinboardProvider
      areas={AREAS}
      value={{ ...emptyPinboard, entries: ["calendar", "inbox"] }}
      onChange={() => {}}
      defaultDirectoryOpen
    >
      <PinboardDirectory shortcut={null} className="sm:max-w-xl" />
    </PinboardProvider>
  ),
}
