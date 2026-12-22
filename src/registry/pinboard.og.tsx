import { CalendarPlus, ClipboardCheck } from "lucide-react"
import { PinboardProvider, PinTile } from "@/components/pinboard"
import { emptyPinboard, type PinArea } from "@/lib/pinboard"
import type { OgScene } from "./types"

const AREAS: PinArea[] = [
  {
    id: "book",
    kind: "workflow",
    label: "book appointment",
    href: "#book",
    icon: CalendarPlus,
    status: "next slot tomorrow",
  },
  {
    id: "close",
    kind: "workflow",
    label: "close the day",
    href: "#close",
    icon: ClipboardCheck,
    status: "3 without notes",
  },
]

/**
 * Two tiles, one pinned and one not: the pin is the component, and it only
 * reads as a state next to its opposite.
 */
export const pinboardOgScene: OgScene = {
  scale: 1.6,
  render: () => (
    <PinboardProvider
      areas={AREAS}
      value={{ ...emptyPinboard, entries: ["book"] }}
      onChange={() => {}}
    >
      <div className="grid w-120 grid-cols-2 gap-3">
        <PinTile area="book" />
        <PinTile area="close" />
      </div>
    </PinboardProvider>
  ),
}
