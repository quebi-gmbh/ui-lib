import { useState } from "react"
import { Heading } from "@/components/heading"
import {
  PinboardProvider,
  PinboardUndo,
  PinOverview,
  PinParentLink,
  PinTile,
  PinToggle,
} from "@/components/pinboard"
import { AREAS, DEFAULT_BAR } from "./pinboard-fixtures.examples"
import type { ComponentExample } from "./types"

/** A provider with the bar held in state. An app loads `value` for the user and saves in `onChange`. */
function Board({ children }: { children: React.ReactNode }) {
  const [bar, setBar] = useState(DEFAULT_BAR)
  return (
    <PinboardProvider areas={AREAS} value={bar} onChange={setBar}>
      {children}
    </PinboardProvider>
  )
}

export const pinboardExamples: ComponentExample[] = [
  {
    title: "The pin in a page header",
    description:
      "Every page and every record carries the same pin beside its name, and the way back to what it is part of. Removing leaves an undo behind for a few seconds.",
    render: () => (
      <Board>
        <div className="flex w-80 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <PinParentLink area="nord/customers" />
            <div className="flex items-center gap-2">
              <Heading level={3}>customers</Heading>
              <PinToggle area="nord/customers" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Heading level={4}>Ada Okafor</Heading>
            <PinToggle area="record/okafor" />
          </div>
          <PinboardUndo />
        </div>
      </Board>
    ),
  },
  {
    title: "Tiles",
    description: "One area on an overview page: icon, name, one line of status, and the pin.",
    render: () => (
      <Board>
        <div className="grid w-full max-w-xl grid-cols-2 gap-3">
          <PinTile area="book" />
          <PinTile area="close-day" />
        </div>
      </Board>
    ),
  },
  {
    title: "Workflow overview",
    description:
      "Every workflow under its purpose, straight from the catalogue — a new one appears here before anyone has pinned it.",
    frame: "none",
    render: () => (
      <Board>
        <PinOverview of="workflows" />
      </Board>
    ),
  },
  {
    title: "Workspace overview",
    description: "The same page for one workspace: all of its pages, in their groups.",
    frame: "none",
    render: () => (
      <Board>
        <PinOverview of="nord" />
      </Board>
    ),
  },
]
