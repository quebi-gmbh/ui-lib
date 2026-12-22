/**
 * The pinboard's rules, as the pure functions in `src/lib/pinboard.ts`.
 *
 * Nothing about a group is stored: it is read off the order of the entries, so
 * these are the tests that say what the order means — where a new pin lands,
 * what a move carries with it, what a missing area does to the rows around it.
 */
import { describe, expect, test } from "bun:test"
import {
  accessibleName,
  emptyPinboard,
  indexAreas,
  moveArea,
  type PinArea,
  type PinboardState,
  pinArea,
  prunePinboard,
  reorderArea,
  resizePinboard,
  resolveRows,
  searchAreas,
  unpinArea,
  unpinnedOpenCount,
  workspaceOf,
} from "../src/lib/pinboard"

const page = (id: string, extra: Partial<PinArea> = {}): PinArea => ({
  id,
  kind: "page",
  label: id,
  href: `#${id}`,
  ...extra,
})
const wsPage = (workspace: string, name: string, extra: Partial<PinArea> = {}): PinArea => ({
  id: `${workspace}/${name}`,
  kind: "workspace-page",
  workspace,
  label: name,
  href: `#${workspace}/${name}`,
  ...extra,
})

const AREAS: PinArea[] = [
  page("home", { isFixed: true }),
  page("calendar"),
  page("inbox", { count: 6, countLabel: "6 unread" }),
  { id: "flows", kind: "workflows", label: "start something", href: "#flows" },
  { id: "book", kind: "workflow", label: "book appointment", href: "#book" },
  { id: "close", kind: "workflow", label: "close the day", href: "#close", count: 3 },
  { id: "a", kind: "workspace", label: "studio a", href: "#a", hue: "blue" },
  wsPage("a", "appointments", { count: 4 }),
  wsPage("a", "invoices"),
  { id: "b", kind: "workspace", label: "studio b", href: "#b" },
  wsPage("b", "appointments"),
  wsPage("b", "invoices"),
  { id: "ada", kind: "record", workspace: "a", label: "Ada Okafor", href: "#ada", initials: "AO" },
]

const bar = (...entries: string[]): PinboardState => ({ ...emptyPinboard, entries })
const without = (...ids: string[]) => AREAS.filter((area) => !ids.includes(area.id))

describe("where a new pin lands", () => {
  test("a workspace's page goes to the end of that workspace's group", () => {
    const next = pinArea(bar("calendar", "a", "a/appointments", "b"), "a/invoices", AREAS)
    expect(next.entries).toEqual(["calendar", "a", "a/appointments", "a/invoices", "b"])
  })

  test("a workflow goes to the end of the workflow group", () => {
    const next = pinArea(bar("flows", "book", "a"), "close", AREAS)
    expect(next.entries).toEqual(["flows", "book", "close", "a"])
  })

  test("a head goes in front of the entries that become its group", () => {
    const next = pinArea(bar("calendar", "a/appointments", "a/invoices"), "a", AREAS)
    expect(next.entries).toEqual(["calendar", "a", "a/appointments", "a/invoices"])
    const rows = resolveRows(next, AREAS)
    expect(rows.filter((row) => row.isMember).map((row) => row.area.id)).toEqual([
      "a/appointments",
      "a/invoices",
    ])
  })

  test("everything else goes before the first workspace group", () => {
    expect(pinArea(bar("calendar", "a", "b"), "inbox", AREAS).entries).toEqual([
      "calendar",
      "inbox",
      "a",
      "b",
    ])
    // A workspace page whose workspace is not in the bar has no group to join.
    expect(pinArea(bar("calendar", "a"), "b/invoices", AREAS).entries).toEqual([
      "calendar",
      "b/invoices",
      "a",
    ])
  })

  test("a fixed area and an unknown id are never pinned", () => {
    const state = bar("calendar")
    expect(pinArea(state, "home", AREAS)).toBe(state)
    expect(pinArea(state, "nope", AREAS)).toBe(state)
  })
})

describe("groups", () => {
  test("a group starts at its head: an entry above the head is outside", () => {
    const rows = resolveRows(bar("a/invoices", "a", "a/appointments"), AREAS)
    expect(rows.map((row) => [row.area.id, row.isMember])).toEqual([
      ["a/invoices", false],
      ["a", false],
      ["a/appointments", true],
    ])
    // Outside, it still knows its workspace — that is the second line and the tint.
    expect(rows[0].workspace?.id).toBe("a")
    expect(rows[0].hue).toBe(rows[1].hue)
  })

  test("a foreign entry ends the group", () => {
    const rows = resolveRows(bar("a", "a/appointments", "calendar", "a/invoices"), AREAS)
    expect(rows.map((row) => row.isMember)).toEqual([false, true, false, false])
  })

  test("a fold hides the members, counts them, and says when the open page is one", () => {
    const state = { ...bar("a", "a/appointments", "a/invoices", "b"), folded: ["a"] }
    const rows = resolveRows(state, AREAS, "a/invoices")
    const head = rows[0]
    expect(head.isFolded).toBe(true)
    expect(head.hiddenCount).toBe(2)
    expect(head.hidesCurrent).toBe(true)
    expect(rows.filter((row) => !row.isHidden).map((row) => row.area.id)).toEqual(["a", "b"])
  })

  test("with one workspace no hue is drawn", () => {
    const single = without("b", "b/appointments", "b/invoices")
    const rows = resolveRows(bar("a", "a/appointments"), single)
    expect(rows.map((row) => row.hue)).toEqual([null, null])
  })

  test("a workspace's hue is the user's override, then its default, then its place in order", () => {
    const state = { ...bar("a", "b"), hues: { a: "rose" as const } }
    expect(resolveRows(state, AREAS).map((row) => row.hue)).toEqual(["rose", "orange"])
    expect(resolveRows(bar("a", "b"), AREAS).map((row) => row.hue)).toEqual(["blue", "orange"])
  })
})

describe("the open page", () => {
  test("not pinned, it is a ghost row at the position it would be pinned to", () => {
    const state = bar("calendar", "a", "a/appointments", "b")
    const rows = resolveRows(state, AREAS, "a/invoices")
    expect(rows.map((row) => row.area.id)).toEqual(
      pinArea(state, "a/invoices", AREAS).entries,
    )
    const ghost = rows.find((row) => row.isGhost)
    expect(ghost?.area.id).toBe("a/invoices")
    expect(ghost?.isMember).toBe(true)
  })

  test("a ghost is not hidden by a fold", () => {
    const state = { ...bar("a", "a/appointments"), folded: ["a"] }
    const rows = resolveRows(state, AREAS, "a/invoices")
    expect(rows.find((row) => row.isGhost)?.isHidden).toBe(false)
    expect(rows[0].hiddenCount).toBe(1)
  })

  test("pinned or fixed, there is no ghost", () => {
    expect(resolveRows(bar("calendar"), AREAS, "calendar").some((row) => row.isGhost)).toBe(false)
    expect(resolveRows(bar("calendar"), AREAS, "home").some((row) => row.isGhost)).toBe(false)
  })
})

describe("moving", () => {
  const state = bar("calendar", "a", "a/appointments", "a/invoices", "b", "b/appointments")

  test("a head moves its whole group, past the whole next group", () => {
    expect(moveArea(state, "a", 1, AREAS).entries).toEqual([
      "calendar",
      "b",
      "b/appointments",
      "a",
      "a/appointments",
      "a/invoices",
    ])
    expect(moveArea(state, "b", -1, AREAS).entries).toEqual([
      "calendar",
      "b",
      "b/appointments",
      "a",
      "a/appointments",
      "a/invoices",
    ])
  })

  test("any other entry moves alone and may leave its group", () => {
    const next = moveArea(state, "a/appointments", -1, AREAS)
    expect(next.entries.slice(0, 3)).toEqual(["calendar", "a/appointments", "a"])
    expect(resolveRows(next, AREAS)[1].isMember).toBe(false)
    // …and comes back into it on the way down.
    expect(moveArea(next, "a/appointments", 1, AREAS).entries).toEqual(state.entries)
  })

  test("an entry that cannot join a group steps over it rather than splitting it", () => {
    expect(moveArea(state, "calendar", 1, AREAS).entries).toEqual([
      "a",
      "a/appointments",
      "a/invoices",
      "calendar",
      "b",
      "b/appointments",
    ])
  })

  test("the first row does not move up, the last block does not move down", () => {
    expect(moveArea(state, "calendar", -1, AREAS)).toBe(state)
    expect(moveArea(state, "b", 1, AREAS)).toBe(state)
  })

  test("a drop carries the head's group and lands outside a group it would split", () => {
    expect(reorderArea(state, "b", "calendar", "before", AREAS).entries).toEqual([
      "b",
      "b/appointments",
      "calendar",
      "a",
      "a/appointments",
      "a/invoices",
    ])
    // Dropped between studio a's two pages, the calendar lands after the group.
    expect(reorderArea(state, "calendar", "a/appointments", "after", AREAS).entries).toEqual([
      "a",
      "a/appointments",
      "a/invoices",
      "calendar",
      "b",
      "b/appointments",
    ])
  })
})

describe("an area the user may no longer see", () => {
  const state = bar("calendar", "a", "ada", "a/appointments", "b")

  test("vanishes from the rows without splitting the group around it", () => {
    const rows = resolveRows(state, without("ada"))
    expect(rows.map((row) => row.area.id)).toEqual(["calendar", "a", "a/appointments", "b"])
    expect(rows[2].isMember).toBe(true)
  })

  test("keeps its place through an edit, and is gone for good only when pruned", () => {
    const moved = moveArea(state, "calendar", 1, without("ada"))
    expect(moved.entries).toContain("ada")
    expect(moved.entries.indexOf("ada")).toBe(moved.entries.indexOf("a") + 1)
    expect(prunePinboard(moved, without("ada")).entries).not.toContain("ada")
  })

  test("removing a head leaves its entries in the bar, outside a group", () => {
    const next = unpinArea({ ...state, folded: ["a"] }, "a")
    expect(next.folded).toEqual([])
    expect(resolveRows(next, AREAS).every((row) => !row.isMember)).toBe(true)
  })
})

describe("what is waiting outside the bar", () => {
  test("counts open items of unpinned areas, and not of pinned or fixed ones or records", () => {
    expect(unpinnedOpenCount(bar("calendar"), AREAS)).toBe(6 + 3 + 4)
    expect(unpinnedOpenCount(bar("inbox", "close"), AREAS)).toBe(4)
  })
})

describe("search", () => {
  const ids = (query: string) => searchAreas(AREAS, query).map((area) => area.id)

  test("is one flat list across kinds, label-prefix first", () => {
    expect(ids("book")[0]).toBe("book")
    expect(ids("inv")).toEqual(["a/invoices", "b/invoices"])
    expect(ids("ada")).toEqual(["ada"])
  })

  test("matches the workspace's name too, so two same-named pages can be told apart", () => {
    expect(ids("invoices studio b")).toEqual(["b/invoices"])
  })

  test("ignores case and accents, and returns nothing for nothing", () => {
    expect(ids("CALÉNDAR")).toEqual(["calendar"])
    expect(ids("   ")).toEqual([])
  })
})

describe("names and widths", () => {
  test("the accessible name carries the workspace and what is waiting", () => {
    const byId = indexAreas(AREAS)
    const area = byId.get("a/appointments") as PinArea
    expect(accessibleName(area, workspaceOf(area, byId))).toBe("appointments, studio a")
    const inbox = byId.get("inbox") as PinArea
    expect(accessibleName(inbox, null)).toBe("inbox, 6 unread")
  })

  test("a width clamps, and below the threshold snaps to the rail", () => {
    expect(resizePinboard(emptyPinboard, 1000).width).toBe(400)
    expect(resizePinboard(emptyPinboard, 180).width).toBe(208)
    expect(resizePinboard(emptyPinboard, 120).isCollapsed).toBe(true)
    expect(resizePinboard({ ...emptyPinboard, isCollapsed: true }, 300).isCollapsed).toBe(false)
  })
})
