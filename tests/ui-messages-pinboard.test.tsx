/**
 * The pinboard family under the pseudo-locale of `ui-messages.test.tsx`: every
 * word the bar, the pin and the directory window draw comes from the
 * `pinboard` namespace, so with every message replaced by its key and Greek
 * fixtures, no Latin letter is left — in a text node or in a name.
 *
 * The sidebar's `shortcut` is passed as `null`: it is the key the app binds,
 * written on the entry as a prop, not a word of the library's.
 */
import { afterEach, describe, expect, test } from "bun:test"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { PinboardProvider, PinParentLink, PinToggle } from "../src/components/pinboard"
import { PinboardDirectory } from "../src/components/pinboard-directory"
import { PinboardSidebar } from "../src/components/pinboard-sidebar"
import { emptyPinboard, type PinArea, type PinboardState } from "../src/lib/pinboard"
import { byKey, expectNoEnglish, Localized } from "./ui-messages-harness"

afterEach(cleanup)

const AREAS: PinArea[] = [
  { id: "αρχική", kind: "page", label: "αρχική", href: "#αρχική", isFixed: true },
  { id: "ημερολόγιο", kind: "page", label: "ημερολόγιο", href: "#ημερολόγιο" },
  {
    id: "εισερχόμενα",
    kind: "page",
    label: "εισερχόμενα",
    href: "#εισερχόμενα",
    count: 6,
    countLabel: "6 μη αναγνωσμένα",
    isNew: true,
  },
  { id: "ροές", kind: "workflows", label: "ξεκίνα κάτι", href: "#ροές" },
  { id: "ραντεβού", kind: "workflow", label: "κλείσε ραντεβού", href: "#ραντεβού" },
  { id: "α", kind: "workspace", label: "στούντιο α", href: "#α", hue: "blue" },
  { id: "α/τιμολόγια", kind: "workspace-page", workspace: "α", label: "τιμολόγια", href: "#α/τ" },
  { id: "α/αναφορές", kind: "workspace-page", workspace: "α", label: "αναφορές", href: "#α/α" },
  { id: "β", kind: "workspace", label: "στούντιο β", href: "#β", hue: "orange" },
  { id: "β/τιμολόγια", kind: "workspace-page", workspace: "β", label: "τιμολόγια", href: "#β/τ" },
  { id: "πελάτης", kind: "record", label: "Μαρία Παππά", href: "#πελάτης", initials: "ΜΠ" },
]

const START: PinboardState = {
  ...emptyPinboard,
  entries: ["ημερολόγιο", "α", "α/τιμολόγια", "β", "β/τιμολόγια"],
}

function App({ current = "α/αναφορές" }: { current?: string }) {
  const [bar, setBar] = useState(START)
  return (
    <Localized>
      <PinboardProvider
        areas={AREAS}
        value={bar}
        onChange={setBar}
        resetValue={START}
        currentId={current}
      >
        <PinboardSidebar shortcut={null} />
        <PinToggle area="ημερολόγιο" />
        <PinParentLink area="α/αναφορές" />
        <PinboardDirectory recent={["πελάτης"]} frequent={["πελάτης"]} recordsHref="#πελάτες" />
      </PinboardProvider>
    </Localized>
  )
}

const bar = () => screen.getByRole("navigation", { name: byKey("pinboard.label") })

describe("the pinboard family speaks only the catalogue", () => {
  test("the bar, a fold, an unpin with its undo, and customise mode", async () => {
    const user = userEvent.setup()
    render(<App />)
    expectNoEnglish("the bar, with a temporary row and something waiting elsewhere")

    await user.click(within(bar()).getAllByRole("button", { name: byKey("pinboard.fold") })[0])
    expect(within(bar()).getByRole("button", { name: byKey("pinboard.unfold") })).toBeTruthy()
    expectNoEnglish("a folded group that hides the open page")

    await user.click(screen.getByRole("button", { name: byKey("pinboard.unpin") }))
    expect(within(bar()).getByRole("button", { name: byKey("pinboard.undo") })).toBeTruthy()
    expectNoEnglish("the undo after a removal")
    await user.click(within(bar()).getByRole("button", { name: byKey("pinboard.undo") }))

    await user.click(within(bar()).getByRole("button", { name: byKey("pinboard.customise") }))
    const grid = within(bar()).getByRole("grid", { name: byKey("pinboard.customise") })
    expectNoEnglish("customise mode")

    await user.click(within(grid).getByRole("row", { name: "στούντιο α" }))
    expect(within(bar()).getByRole("radiogroup", { name: byKey("pinboard.colour") })).toBeTruthy()
    expectNoEnglish("customise mode, a workspace selected with its hues")

    fireEvent.keyDown(bar(), { key: "Escape" })
  })

  test("the bar as an icon rail", () => {
    render(<App />)
    const edge = within(bar()).getByRole("separator", { name: byKey("pinboard.resize") })
    fireEvent.keyDown(edge, { key: "Home" })
    fireEvent.keyDown(edge, { key: "ArrowLeft" })
    expect(bar()).toHaveAttribute("data-rail", "true")
    expectNoEnglish("the icon rail")
  })

  test("the directory window: empty, searching, and nothing found", async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(within(bar()).getByRole("button", { name: byKey("pinboard.allAreas") }))
    const dialog = await screen.findByRole("dialog", { name: byKey("pinboard.allAreas") })
    expectNoEnglish("the directory, nothing typed")

    // See tests/components/pinboard.test.tsx: happy-dom leaves focus on the dialog.
    await user.click(within(dialog).getByRole("searchbox"))
    await user.keyboard("τιμ")
    expect(within(dialog).getAllByRole("link").length).toBe(2)
    expectNoEnglish("the directory, with results")

    await user.clear(within(dialog).getByRole("searchbox"))
    await user.keyboard("ραντ")
    expect(within(dialog).getAllByRole("link").length).toBe(1)
    expectNoEnglish("the directory, a workflow found")

    await user.keyboard("ζζζ")
    expect(within(dialog).getAllByText(byKey("pinboard.noResults")).length).toBeGreaterThan(0)
    expectNoEnglish("the directory, nothing found")
  })
})

describe("without a provider, the English is what it always was", () => {
  test("the sentences that became functions read as before", () => {
    render(
      <PinboardProvider areas={AREAS} value={START} onChange={() => {}} currentId="α/αναφορές">
        <PinboardSidebar shortcut={null} />
        <PinParentLink area="α/αναφορές" />
      </PinboardProvider>,
    )
    expect(screen.getByRole("navigation", { name: "main" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "back to στούντιο α" })).toBeTruthy()
    expect(
      screen.getByRole("button", { name: "all areas, 6 open items outside the sidebar" }),
    ).toBeTruthy()
    expect(screen.getByRole("button", { name: "pin to sidebar: αναφορές, στούντιο α" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "fold: στούντιο α" })).toBeTruthy()
  })

  test("a labels prop still wins over the catalogue", () => {
    render(
      <Localized>
        <PinboardProvider
          areas={AREAS}
          value={START}
          onChange={() => {}}
          labels={{ allAreas: "όλα", hues: { blue: "μπλε" } }}
        >
          <PinboardSidebar shortcut={null} />
        </PinboardProvider>
      </Localized>,
    )
    expect(screen.getByRole("button", { name: /^όλα/ })).toBeTruthy()
  })
})
