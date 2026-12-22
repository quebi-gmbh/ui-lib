/**
 * The box `zoom` put around the track, and the overhang it turned into a
 * scrollbar.
 *
 * A DaySchedule used to be its own outermost box. `zoom` wrapped it in a
 * viewport that scrolls, and at zoom 1 the track was exactly as tall as the
 * viewport. A scroll container clips, so `00:00`, centred on minute 0, lost its
 * top half and `24:00` its bottom half, and what hung below the last pixel was
 * scrollable overflow — a 6px bar down a schedule with nothing to scroll.
 *
 * The first answer tucked the two end labels inside the track. That fixed the
 * clipping and broke the axis: `00:00` sat below its own rule and `24:00` above
 * its own, so the first and last gaps read visibly shorter than the rest (the
 * task #244 audit). The answer pinned here is room instead — an 8px pad above
 * and below the track, added to `height` rather than taken from it — so every
 * label, the ends included, is centred on its rule and nothing overhangs the
 * box. Down the page the box therefore always clips its own height, and it
 * scrolls sideways when a name column too wide for it would otherwise be cut
 * off at the card's edge.
 */
import { describe, expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { DaySchedule, type DaySpan } from "../../src/components/day-schedule"

const WORKDAY: DaySpan[] = [
  { id: "pairing", label: "pairing", start: 780, end: 960 },
  { id: "deploy", label: "deploy", start: 990, end: 1080 },
]

const viewportOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>("[data-day-schedule-viewport]")

/** Each hour label as `[text, the shift it carries]`, top to bottom. */
const axisOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(".w-10 > div")).map(
    (el) => [el.textContent, /-?translate-y-\S+/.exec(el.className)?.[0]] as const,
  )

/** Each gridline's shift, top to bottom. `undefined` is "drawn on its minute". */
const rulesOf = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll<HTMLElement>(".relative.flex-1 > [aria-hidden='true'].h-px"),
  ).map((el) => /-?translate-y-\S+/.exec(el.className)?.[0])

describe("the ends of the hour axis", () => {
  test("are centred on their rules like every other tick", () => {
    const axis = axisOf(render(<DaySchedule defaultSpans={WORKDAY} />).container)
    expect(axis[0]).toEqual(["00:00", "-translate-y-1/2"])
    expect(axis.at(-1)).toEqual(["24:00", "-translate-y-1/2"])
    expect(axis.map(([, shift]) => shift)).toEqual(Array(axis.length).fill("-translate-y-1/2"))
  })

  test("have the room to be: the track is padded, and the box is `height` plus the pads", () => {
    const { container } = render(<DaySchedule defaultSpans={WORKDAY} height={400} />)
    const viewport = viewportOf(container)
    expect(viewport?.style.height).toBe("416px")
    expect((viewport?.firstElementChild as HTMLElement | null)?.style.paddingBlock).toBe("8px")
  })

  test("every gridline is drawn on its minute, the last one included", () => {
    const rules = rulesOf(render(<DaySchedule defaultSpans={WORKDAY} />).container)
    expect(rules.length).toBe(13)
    expect(rules).toEqual(Array(rules.length).fill(undefined))
  })
})

describe("the viewport", () => {
  test("at zoom 1 never scrolls down the page, only sideways when a name needs it", () => {
    const viewport = viewportOf(render(<DaySchedule defaultSpans={WORKDAY} />).container)
    expect(viewport?.className).toContain("overflow-y-hidden")
    expect(viewport?.className).not.toContain("overflow-y-auto")
    expect(viewport?.className).toContain("overflow-x-auto")
    // A scroll container carries a position, so a hidden input inside it is
    // laid out against it rather than against a frame above it.
    expect(viewport?.className).toContain("relative")
  })

  test("becomes one with a zoom, wearing the library's bar", () => {
    const viewport = viewportOf(
      render(<DaySchedule defaultSpans={WORKDAY} zoom={3} />).container,
    )
    expect(viewport?.className).toContain("overflow-y-auto")
    expect(viewport?.className).toContain("overscroll-contain")
    expect(viewport?.className).toContain("quebi-scrollbar")
    expect(viewport?.className).not.toContain("quebi-scrollbar-none")
  })
})
