/**
 * The time grids on a phone, and where they open (task #244).
 *
 * happy-dom has no layout, so what is pinned here is the half that is markup:
 * the minimum width a day column is given, the gutter label the first hour
 * now has, the compact heading the toolbar swaps in by container query and the
 * single line a short block's text is set on. Whether the grid really scrolls
 * at 390px is a browser question, and was checked in one.
 */
import { describe, expect, test } from "bun:test"
import { CalendarDate, Time, toCalendarDateTime, toZoned } from "@internationalized/date"
import { render } from "@testing-library/react"
import { type CalendarEvent, CalendarShell } from "../../src/components/calendar-shell"
import { CalendarToolbar, calendarRangeLabel } from "../../src/components/calendar-toolbar"
import { WeekView } from "../../src/components/week-view"

const ZONE = "Europe/Berlin"
const MONDAY = new CalendarDate(2026, 9, 21)
const week = Array.from({ length: 7 }, (_, index) => MONDAY.add({ days: index }))
const at = (day: CalendarDate, hour: number, minute = 0) =>
  toZoned(toCalendarDateTime(day, new Time(hour, minute)), ZONE)

describe("compact range labels", () => {
  test("drop the weekday's length and the year, and keep the days", () => {
    // The spacing round the dash is the ICU version's to decide, not ours.
    expect(calendarRangeLabel(week, { locale: "en-GB", timeZone: ZONE, length: "compact" })).toMatch(
      /^21\s?–\s?27 Sept$/,
    )
    expect(calendarRangeLabel([MONDAY], { locale: "en-GB", timeZone: ZONE, length: "compact" })).toBe(
      "Mon 21 Sept",
    )
  })

  test("still say the year when the range crosses one", () => {
    const span = [new CalendarDate(2026, 12, 28), new CalendarDate(2027, 1, 3)]
    expect(calendarRangeLabel(span, { locale: "en-GB", timeZone: ZONE, length: "compact" })).toContain(
      "2027",
    )
  })
})

describe("the toolbar's compact heading", () => {
  test("is drawn beside the full one, which stays the accessible text", () => {
    const { container } = render(
      <CalendarToolbar label="21–27 September 2026" compactLabel="21–27 Sep" onToday={() => {}} />,
    )
    const label = container.querySelector('[data-slot="calendar-toolbar-label"]') as HTMLElement
    const [full, compact] = Array.from(label.children) as HTMLElement[]
    expect(full?.textContent).toBe("21–27 September 2026")
    expect(full?.className).toContain("@max-md/calendar-toolbar:sr-only")
    expect(compact?.textContent).toBe("21–27 Sep")
    expect(compact?.getAttribute("aria-hidden")).toBe("true")
    expect(compact?.className).toContain("hidden")
  })

  test("is left out when none is passed — the heading is the label alone", () => {
    const { container } = render(<CalendarToolbar label="21–27 September 2026" />)
    const label = container.querySelector('[data-slot="calendar-toolbar-label"]') as HTMLElement
    expect(label.children.length).toBe(0)
    expect(label.textContent).toBe("21–27 September 2026")
  })

  test("today keeps its word as its name when it shrinks to an icon", () => {
    const { getByRole } = render(<CalendarToolbar label="x" onToday={() => {}} />)
    expect(getByRole("button", { name: "Today" }).querySelector("svg")).not.toBeNull()
  })

  test("Week View passes one", () => {
    const { container } = render(
      <WeekView defaultDate={MONDAY} events={[]} locale="en-GB" timeZone={ZONE} now={null} />,
    )
    const label = container.querySelector('[data-slot="calendar-toolbar-label"]') as HTMLElement
    expect(label.textContent).toMatch(/27 Sept$/)
  })
})

describe("the grid on a narrow screen", () => {
  const events: CalendarEvent[] = [
    { id: "a", title: "1:1 with Ada", start: at(MONDAY, 14), end: at(MONDAY, 14, 30) },
  ]

  test("never squeezes a day below minDayWidth — the grid scrolls instead", () => {
    const { container } = render(
      <CalendarShell days={week} events={events} timeZone={ZONE} locale="en-GB" now={null} />,
    )
    const viewport = container.querySelector('[data-slot="calendar-viewport"]') as HTMLElement
    const track = viewport.firstElementChild as HTMLElement
    // The default gutter plus seven 104px days.
    expect(track.style.minWidth).toBe(`${48 + 7 * 104}px`)
    expect(viewport.className).toContain("overflow-x-auto")
  })

  test("labels the first hour on the axis too", () => {
    const { container } = render(
      <CalendarShell
        days={[MONDAY]}
        events={events}
        timeZone={ZONE}
        locale="en-GB"
        startHour={9}
        endHour={12}
        now={null}
      />,
    )
    const viewport = container.querySelector('[data-slot="calendar-viewport"]') as HTMLElement
    expect(viewport.textContent).toContain("09")
  })

  test("sets a short block's title and time on one line that can end in an ellipsis", () => {
    const { container } = render(
      <CalendarShell days={[MONDAY]} events={events} timeZone={ZONE} locale="en-GB" now={null} />,
    )
    const block = container.querySelector('[data-event-id="a"]') as HTMLElement
    const line = block.firstElementChild as HTMLElement
    expect(line.className).toContain("block")
    expect(line.className).toContain("truncate")
    expect(line.className).not.toContain("flex")
  })
})
