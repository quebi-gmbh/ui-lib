import { CalendarPlus } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/button"
import { Kbd } from "@/components/keyboard"
import { PinboardProvider, usePinboard } from "@/components/pinboard"
import { PinboardDirectory } from "@/components/pinboard-directory"
import type { PinArea } from "@/lib/pinboard"
import {
  AREAS,
  DEFAULT_BAR,
  FREQUENT_RECORDS,
  RECENT_RECORDS,
  SINGLE_WORKSPACE_AREAS,
} from "./pinboard-fixtures.examples"
import type { ComponentExample } from "./types"

/** Anything under the provider can open the window; the bar's first entry does the same. */
function OpenButton({ hint }: { hint?: boolean }) {
  const { setDirectoryOpen, labels } = usePinboard()
  return (
    <Button intent="outline" onPress={() => setDirectoryOpen(true)}>
      {labels.allAreas}
      {hint && <Kbd>⌘K</Kbd>}
    </Button>
  )
}

function Directory({
  areas = AREAS,
  shortcut = null,
  withActions,
}: {
  areas?: PinArea[]
  shortcut?: string | null
  withActions?: boolean
}) {
  const [bar, setBar] = useState(DEFAULT_BAR)
  return (
    <PinboardProvider areas={areas} value={bar} onChange={setBar}>
      <OpenButton hint={shortcut !== null} />
      <PinboardDirectory
        shortcut={shortcut}
        recent={RECENT_RECORDS}
        frequent={FREQUENT_RECORDS}
        recordsHref="#records"
        actions={
          withActions
            ? (query) => [
                {
                  id: "appointment",
                  label: "new appointment",
                  description: `“${query}”`,
                  icon: CalendarPlus,
                  href: "#workflows/book",
                },
              ]
            : undefined
        }
      />
    </PinboardProvider>
  )
}

export const pinboardDirectoryExamples: ComponentExample[] = [
  {
    title: "Directory and search",
    description:
      "Empty, it lists the whole app: your pages, the workflows by purpose, one workspace at a time, and records. Type and it is one flat list — try “inv”, which exists in three workspaces, or “book” and enter. Every row has a pin; home is fixed in the bar and has none.",
    render: () => <Directory shortcut="k" />,
  },
  {
    title: "Quick actions",
    description:
      "An app's parametrised actions join the same result list: `actions` is a function of what was typed. Type “friday 10:00”.",
    render: () => <Directory withActions />,
  },
  {
    title: "One workspace",
    description: "No chips to switch between, and no hues.",
    render: () => <Directory areas={SINGLE_WORKSPACE_AREAS} />,
  },
]
