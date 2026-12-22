/**
 * The pinboard, driven the way a user drives it: the bar, the pin, customise
 * mode and the directory window, all under one provider.
 *
 * The rules themselves (where a pin lands, what a group is) are in
 * `tests/pinboard-model.test.ts`. These tests are about what the surfaces do
 * with them — and about the names, because two workspaces can each have an
 * "invoices" and the workspace has to be in what a screen reader hears.
 */
import { describe, expect, test } from "bun:test"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { PinboardProvider, PinToggle } from "../../src/components/pinboard"
import { PinboardDirectory } from "../../src/components/pinboard-directory"
import { PinboardSidebar } from "../../src/components/pinboard-sidebar"
import { emptyPinboard, type PinArea, type PinboardState } from "../../src/lib/pinboard"

const AREAS: PinArea[] = [
  { id: "home", kind: "page", label: "home", href: "#home", isFixed: true },
  { id: "calendar", kind: "page", label: "calendar", href: "#calendar" },
  { id: "inbox", kind: "page", label: "inbox", href: "#inbox", count: 6, countLabel: "6 unread" },
  { id: "flows", kind: "workflows", label: "start something", href: "#flows" },
  { id: "book", kind: "workflow", label: "book appointment", href: "#book" },
  { id: "a", kind: "workspace", label: "studio a", href: "#a", hue: "blue" },
  { id: "a/invoices", kind: "workspace-page", workspace: "a", label: "invoices", href: "#a/inv" },
  { id: "a/reports", kind: "workspace-page", workspace: "a", label: "reports", href: "#a/rep" },
  { id: "b", kind: "workspace", label: "studio b", href: "#b", hue: "orange" },
  { id: "b/invoices", kind: "workspace-page", workspace: "b", label: "invoices", href: "#b/inv" },
]

const START: PinboardState = {
  ...emptyPinboard,
  entries: ["calendar", "a", "a/invoices", "b", "b/invoices"],
}

let saved: PinboardState[] = []

function App({
  initial = START,
  current = "calendar",
  areas = AREAS,
  children,
}: {
  initial?: PinboardState
  current?: string
  areas?: PinArea[]
  children?: React.ReactNode
}) {
  const [bar, setBar] = useState(initial)
  return (
    <PinboardProvider
      areas={areas}
      value={bar}
      onChange={(next) => {
        saved.push(next)
        setBar(next)
      }}
      resetValue={START}
      currentId={current}
    >
      <PinboardSidebar />
      {children}
      <PinboardDirectory />
    </PinboardProvider>
  )
}

const setup = (props: Parameters<typeof App>[0] = {}) => {
  saved = []
  render(<App {...props} />)
  return userEvent.setup()
}

const bar = () => screen.getByRole("navigation", { name: "main" })
const barLinks = () =>
  within(bar())
    .getAllByRole("link")
    .map((link) => link.getAttribute("aria-label"))

/**
 * What axe's `label-content-name-mismatch` (WCAG 2.5.3) reads: the link's visible text, its text
 * nodes joined with nothing between them, must sit inside its accessible name. A label and a
 * second line drawn next to each other with no space read as one word ("invoicesstudio a").
 * Like axe, both sides are compared with punctuation dropped and whitespace collapsed.
 */
const curate = (s: string) =>
  s
    .replace(/[\p{P}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
const visibleText = (el: Element): string =>
  Array.from(el.childNodes)
    .map((node) =>
      node.nodeType === Node.TEXT_NODE
        ? (node.textContent ?? "")
        : node instanceof Element && node.getAttribute("aria-hidden") !== "true"
          ? visibleText(node)
          : "",
    )
    .join("")
const expectNameContainsText = (links: HTMLElement[]) => {
  for (const link of links) {
    expect(curate(link.getAttribute("aria-label") ?? "")).toContain(curate(visibleText(link)))
  }
}

describe("the bar", () => {
  test("lists the fixed block first, then the user's entries, each named with its workspace", () => {
    setup()
    expect(barLinks()).toEqual([
      "home",
      "calendar",
      "studio a",
      "invoices, studio a",
      "studio b",
      "invoices, studio b",
    ])
    expect(within(bar()).getByRole("link", { name: "calendar" })).toHaveAttribute(
      "aria-current",
      "page",
    )
  })

  test("an entry outside its group names its workspace in words that match what it shows", () => {
    setup({ initial: { ...emptyPinboard, entries: ["calendar", "a/reports"] } })
    const link = within(bar()).getByRole("link", { name: "reports, studio a" })
    expect(within(link).getByText("studio a")).toBeInTheDocument()
    expectNameContainsText(within(bar()).getAllByRole("link"))
  })

  test("says on the directory entry that something is waiting outside the bar", () => {
    setup()
    // The inbox has six unread and is not pinned.
    expect(
      within(bar()).getByRole("button", { name: /all areas, 6 open items outside the sidebar/ }),
    ).toBeInTheDocument()
  })

  test("shows an open page that is not pinned where it would go, and pins it from there", async () => {
    const user = setup({ current: "a/reports" })
    expect(barLinks()).toEqual([
      "home",
      "calendar",
      "studio a",
      "invoices, studio a",
      "reports, studio a, not pinned",
      "studio b",
      "invoices, studio b",
    ])
    await user.click(within(bar()).getByRole("button", { name: "pin to sidebar: reports, studio a" }))
    expect(saved.at(-1)?.entries).toEqual([
      "calendar",
      "a",
      "a/invoices",
      "a/reports",
      "b",
      "b/invoices",
    ])
    expect(barLinks()).toContain("reports, studio a")
  })

  test("a head is two targets: its name is a link, its arrow folds the group and counts what it hides", async () => {
    const user = setup({ current: "a/invoices" })
    expect(within(bar()).getByRole("link", { name: "studio a" })).toHaveAttribute("href", "#a")
    await user.click(within(bar()).getByRole("button", { name: "fold: studio a" }))
    expect(saved.at(-1)?.folded).toEqual(["a"])
    expect(barLinks()).not.toContain("invoices, studio a")
    const arrow = within(bar()).getByRole("button", {
      name: "unfold: studio a, 1 hidden, the open page is inside",
    })
    expect(arrow).toHaveAttribute("aria-expanded", "false")
  })

  test("an entry the user may no longer see is not drawn", () => {
    setup({ areas: AREAS.filter((area) => area.id !== "b/invoices") })
    expect(barLinks()).not.toContain("invoices, studio b")
  })

  test("as an icon rail every link keeps its name", () => {
    setup({ initial: { ...START, isCollapsed: true } })
    expect(bar()).toHaveAttribute("data-rail", "true")
    expect(barLinks()).toContain("invoices, studio a")
    expect(within(bar()).queryByText("invoices")).not.toBeInTheDocument()
  })
})

describe("the pin", () => {
  test("removes with an undo, and the undo puts the bar back", async () => {
    const user = setup({ children: <PinToggle area="calendar" /> })
    await user.click(screen.getByRole("button", { name: "remove from sidebar: calendar" }))
    expect(saved.at(-1)?.entries).not.toContain("calendar")
    const status = within(bar()).getByRole("status")
    expect(status).toHaveTextContent("calendar · removed from sidebar")
    await user.click(within(status).getByRole("button", { name: "undo" }))
    expect(saved.at(-1)).toEqual(START)
    expect(status).toBeEmptyDOMElement()
  })

  test("renders nothing for an area that is fixed in the bar", () => {
    setup({ children: <PinToggle area="home" /> })
    expect(screen.queryByRole("button", { name: /home/ })).not.toBeInTheDocument()
  })
})

describe("customise mode", () => {
  const enter = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(within(bar()).getByRole("button", { name: "customise" }))
    return within(bar()).getByRole("grid", { name: "customise" })
  }
  const order = (grid: HTMLElement) =>
    within(grid)
      .getAllByRole("row")
      .map((row) => row.getAttribute("data-pin-id"))

  test("alt + arrow moves the focused row, delete removes it, and done writes once", async () => {
    const user = setup()
    const grid = await enter(user)
    const rowOf = (id: string) =>
      within(grid)
        .getAllByRole("row")
        .find((row) => row.getAttribute("data-pin-id") === id) as HTMLElement

    fireEvent.keyDown(rowOf("b"), { key: "ArrowUp", altKey: true })
    // The head took its group, past the whole of studio a's.
    expect(order(grid)).toEqual(["calendar", "b", "b/invoices", "a", "a/invoices"])

    fireEvent.keyDown(rowOf("calendar"), { key: "Delete" })
    expect(order(grid)).toEqual(["b", "b/invoices", "a", "a/invoices"])

    expect(saved).toEqual([])
    await user.click(within(bar()).getByRole("button", { name: "done" }))
    expect(saved).toHaveLength(1)
    expect(saved[0].entries).toEqual(["b", "b/invoices", "a", "a/invoices"])
  })

  test("escape puts the bar back as it was and writes nothing", async () => {
    const user = setup()
    const grid = await enter(user)
    fireEvent.keyDown(within(grid).getAllByRole("row")[0], { key: "Delete" })
    expect(order(grid)).not.toContain("calendar")
    fireEvent.keyDown(bar(), { key: "Escape" })
    expect(saved).toEqual([])
    expect(barLinks()).toContain("calendar")
  })

  test("selecting a workspace head offers the buttons and its hues, with its default marked", async () => {
    const user = setup()
    const grid = await enter(user)
    await user.click(within(grid).getByRole("row", { name: "studio a" }))
    expect(within(bar()).getByRole("button", { name: "move up" })).toBeInTheDocument()
    expect(within(bar()).getByRole("button", { name: "remove" })).toBeInTheDocument()
    const hues = within(bar()).getByRole("radiogroup", { name: "colour" })
    expect(within(hues).getByRole("radio", { name: "blue, workspace default" })).toBeChecked()
    await user.click(within(hues).getByRole("radio", { name: "violet" }))
    await user.click(within(bar()).getByRole("button", { name: "done" }))
    expect(saved.at(-1)?.hues).toEqual({ a: "violet" })
  })
})

describe("the width", () => {
  test("the edge is a separator the arrow keys move, down into the rail and back", () => {
    setup()
    const edge = within(bar()).getByRole("separator", { name: "resize sidebar" })
    fireEvent.keyDown(edge, { key: "ArrowRight" })
    expect(saved.at(-1)?.width).toBe(288)
    fireEvent.keyDown(edge, { key: "Home" })
    fireEvent.keyDown(edge, { key: "ArrowLeft" })
    expect(saved.at(-1)?.isCollapsed).toBe(true)
    fireEvent.keyDown(edge, { key: "ArrowRight" })
    expect(saved.at(-1)?.isCollapsed).toBe(false)
    fireEvent.doubleClick(edge)
    expect(saved.at(-1)?.width).toBeNull()
  })
})

describe("the directory window", () => {
  const open = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(within(bar()).getByRole("button", { name: /^all areas/ }))
    const dialog = await screen.findByRole("dialog", { name: "all areas" })
    // The field is `autoFocus`, and a browser leaves it focused. happy-dom has
    // no `:focus-within`, which is what react-aria's Dialog asks before taking
    // focus for itself — so here the dialog wins, and the test clicks the field.
    await user.click(within(dialog).getByRole("searchbox"))
    return dialog
  }

  test("opens from the bar and from ctrl K, and escape closes it", async () => {
    const user = setup()
    const dialog = await open(user)
    expect(within(dialog).getByRole("searchbox")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    await user.keyboard("{Control>}k{/Control}")
    expect(await screen.findByRole("dialog", { name: "all areas" })).toBeInTheDocument()
  })

  test("empty, it lists the app with a pin on every row but the fixed one", async () => {
    const user = setup()
    const dialog = await open(user)
    expect(within(dialog).getByRole("link", { name: "inbox, 6 unread" })).toBeInTheDocument()
    expect(within(dialog).getByRole("link", { name: "home" })).toBeInTheDocument()
    expect(within(dialog).queryByRole("button", { name: /: home$/ })).not.toBeInTheDocument()
    expect(
      within(dialog).getByRole("button", { name: "remove from sidebar: calendar" }),
    ).toHaveAttribute("aria-pressed", "true")

    await user.click(within(dialog).getByRole("button", { name: "pin to sidebar: inbox, 6 unread" }))
    // Pinned from the window, it lands before the first workspace group — and the window stays open.
    expect(saved.at(-1)?.entries.slice(0, 3)).toEqual(["calendar", "inbox", "a"])
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  test("shows one workspace at a time, switched by its chip", async () => {
    const user = setup()
    const dialog = await open(user)
    expect(within(dialog).getByRole("link", { name: "invoices, studio a" })).toBeInTheDocument()
    expect(within(dialog).queryByRole("link", { name: "invoices, studio b" })).toBeNull()
    await user.click(within(dialog).getByRole("radio", { name: "studio b" }))
    expect(within(dialog).getByRole("link", { name: "invoices, studio b" })).toBeInTheDocument()
  })

  test("typing searches across everything, and enter opens the first result and closes", async () => {
    const user = setup()
    const dialog = await open(user)
    await user.keyboard("inv")
    const results = within(dialog).getAllByRole("link")
    expect(results.map((link) => link.getAttribute("aria-label"))).toEqual([
      "invoices, studio a",
      "invoices, studio b",
    ])
    expectNameContainsText(results)
    await user.keyboard("{Enter}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  test("a workflow says that it is one, and nothing found says so", async () => {
    const user = setup()
    const dialog = await open(user)
    await user.keyboard("book")
    expect(
      within(dialog).getByRole("link", { name: "book appointment, workflow" }),
    ).toBeInTheDocument()
    await user.keyboard("zzz")
    expect(within(dialog).getAllByText("nothing found").length).toBeGreaterThan(0)
  })
})
