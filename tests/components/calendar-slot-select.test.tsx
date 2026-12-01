/**
 * Selecting free time, and drawing time that cannot be booked (task #252).
 *
 * Three layers, in the order they can break:
 *
 * 1. **The slot arithmetic.** `slotAt`, `slotRun` and friends are pure, and
 *    they are where "a press inside a closure reports nothing" and "a drag
 *    stops at its edge" actually live.
 * 2. **The grid views.** A press on an empty column reports one step, a drag
 *    reports every step it crossed, both snapped, and the keyboard cursor
 *    reports the same ranges. happy-dom lays nothing out, so every box measures
 *    0 and a pointer's `clientY` *is* its offset into the column.
 * 3. **The timeline.** The same, horizontally, with the row's `calendarId` on
 *    every range and closures drawn per row or for every row.
 *
 * And the guarantee existing consumers rely on: without the new props neither
 * view renders a cursor, a hatch, or a handler.
 */
import { afterEach, describe, expect, test } from "bun:test"
import {
  type CalendarDate,
  parseZonedDateTime,
  Time,
  toCalendarDate,
  toCalendarDateTime,
  toZoned,
} from "@internationalized/date"
import { cleanup, fireEvent, render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import {
  type CalendarEvent,
  type CalendarSlotGrid,
  type CalendarSlotSelection,
  type CalendarSource,
  type CalendarUnavailableRange,
  segmentUnavailable,
  slotAt,
  slotBounds,
  slotRun,
} from "../../src/components/calendar-shell"
import { CalendarTimeline } from "../../src/components/calendar-timeline"
import { DayView } from "../../src/components/day-view"
import { WeekView } from "../../src/components/week-view"

afterEach(cleanup)

const ZONE = "Europe/Berlin"
const LOCALE = "de-DE"

/** Monday, 21 September 2026 — the fixture week the other calendar suites use. */
const MONDAY: CalendarDate = toCalendarDate(parseZonedDateTime(`2026-09-21T00:00[${ZONE}]`))

const at = (day: CalendarDate, hour: number, minute = 0) =>
  toZoned(toCalendarDateTime(day, new Time(hour, minute)), ZONE)

/** A reported range as two ISO strings and a row, so a failure reads as times. */
const plain = (range: CalendarSlotSelection) => ({
  start: range.start.toString(),
  end: range.end.toString(),
  calendarId: range.calendarId,
})

const iso = (day: CalendarDate, hour: number, minute = 0) => at(day, hour, minute).toString()

/** 08:00–12:00, half-hour steps, three days. */
const GRID: CalendarSlotGrid = { dayCount: 3, windowStart: 8 * 60, windowEnd: 12 * 60, step: 30 }

describe("the slot arithmetic", () => {
  test("a slot is a day and a step on it, anchored on the axis", () => {
    expect(slotAt(GRID, 0, 8 * 60)).toBe(0)
    expect(slotAt(GRID, 0, 9 * 60 + 29)).toBe(2)
    expect(slotAt(GRID, 1, 8 * 60)).toBe(8)
    expect(slotBounds(GRID, 9)).toEqual({ dayIndex: 1, start: 8 * 60 + 30, end: 9 * 60 })
    // Off either end of the axis clamps onto it.
    expect(slotAt(GRID, 0, 3 * 60)).toBe(0)
    expect(slotAt(GRID, 0, 23 * 60)).toBe(7)
  })

  test("a day's last slot is cut at the window when the step does not divide it", () => {
    const odd: CalendarSlotGrid = { dayCount: 1, windowStart: 9 * 60, windowEnd: 10 * 60 + 15, step: 30 }
    expect(slotBounds(odd, 2)).toEqual({ dayIndex: 0, start: 10 * 60, end: 10 * 60 + 15 })
  })

  const closures = segmentUnavailable(
    [{ start: at(MONDAY, 10), end: at(MONDAY, 10, 45), label: "Cleaning" }],
    [MONDAY, MONDAY.add({ days: 1 }), MONDAY.add({ days: 2 })],
    ZONE,
    GRID.windowStart,
    GRID.windowEnd,
  )

  test("a closure is cut to the days and the window it reaches", () => {
    expect(closures.map(({ dayIndex, start, end }) => ({ dayIndex, start, end }))).toEqual([
      { dayIndex: 0, start: 600, end: 645 },
    ])
  })

  test("a run stops short of a closure, and a run inside one is nothing", () => {
    // 08:00 dragged to 11:30: stops at 09:30–10:00, the last free slot.
    expect(slotRun(GRID, 0, 7, closures, true)).toEqual({ first: 0, last: 3 })
    // A slot half inside the closure (10:30–11:00) is closed.
    expect(slotRun(GRID, 5, 5, closures, true)).toBeNull()
    // Backwards from 11:30 to 08:00 stops at 11:00.
    expect(slotRun(GRID, 7, 0, closures, true)).toEqual({ first: 6, last: 7 })
  })

  test("sameDay confines a run to its day; without it a run crosses days", () => {
    expect(slotRun(GRID, 14, 20, [], true)).toEqual({ first: 14, last: 15 })
    expect(slotRun(GRID, 14, 20, [], false)).toEqual({ first: 14, last: 20 })
  })
})

/** A week view at 08:00–20:00, 48px an hour, so 24px is half an hour. */
function week(props: Partial<React.ComponentProps<typeof WeekView>> = {}) {
  const selected: ReturnType<typeof plain>[] = []
  const utils = render(
    <WeekView
      events={[]}
      defaultDate={MONDAY}
      timeZone={ZONE}
      locale={LOCALE}
      now={null}
      startHour={8}
      endHour={20}
      hourHeight={48}
      slotMinutes={30}
      showToolbar={false}
      onSlotSelect={(range) => selected.push(plain(range))}
      {...props}
    />,
  )
  const columns = () =>
    Array.from(utils.container.querySelectorAll<HTMLElement>('[data-slot="calendar-day-column"]'))
  return { ...utils, selected, columns }
}

const press = (target: HTMLElement, at: { x?: number; y?: number }) =>
  fireEvent.pointerDown(target, { button: 0, pointerId: 1, pointerType: "mouse", clientX: at.x ?? 0, clientY: at.y ?? 0 })
const moveTo = (target: HTMLElement, at: { x?: number; y?: number }) =>
  fireEvent.pointerMove(target, { pointerId: 1, pointerType: "mouse", clientX: at.x ?? 0, clientY: at.y ?? 0 })
const lift = (target: HTMLElement) => fireEvent.pointerUp(target, { pointerId: 1, pointerType: "mouse" })

describe("Week View and Day View: free time", () => {
  test("a press reports one step, snapped down to the slot it landed in", () => {
    const { columns, selected } = week()
    const tuesday = columns()[1] as HTMLElement
    // 70px is 09:27 — inside the 09:00 slot.
    press(tuesday, { y: 70 })
    lift(tuesday)
    expect(selected).toEqual([
      { start: iso(MONDAY.add({ days: 1 }), 9), end: iso(MONDAY.add({ days: 1 }), 9, 30), calendarId: undefined },
    ])
  })

  test("a drag reports every step it crossed, in either direction, on its own day", () => {
    const { columns, selected } = week()
    const monday = columns()[0] as HTMLElement
    press(monday, { y: 100 }) // 10:05 → the 10:00 slot
    moveTo(monday, { y: 30 }) // 08:37 → the 08:30 slot
    lift(monday)
    expect(selected).toEqual([{ start: iso(MONDAY, 8, 30), end: iso(MONDAY, 10, 30), calendarId: undefined }])
  })

  test("a press inside a closure reports nothing, and a drag stops at its edge", () => {
    const lunch: CalendarUnavailableRange = { start: at(MONDAY, 12), end: at(MONDAY, 13), label: "Lunch" }
    const { columns, selected, container } = week({ unavailable: [lunch] })
    const monday = columns()[0] as HTMLElement

    press(monday, { y: 4.5 * 48 }) // 12:30
    lift(monday)
    expect(selected).toEqual([])

    press(monday, { y: 3 * 48 }) // 11:00
    moveTo(monday, { y: 7 * 48 }) // 15:00 — across lunch
    lift(monday)
    expect(selected).toEqual([{ start: iso(MONDAY, 11), end: iso(MONDAY, 12), calendarId: undefined }])

    const hatch = container.querySelector('[data-slot="calendar-unavailable"]')
    expect(hatch?.textContent).toContain("Lunch")
    expect(hatch?.textContent).toContain("Unavailable")
  })

  test("a press on an event is the event's, not free time", async () => {
    const meeting: CalendarEvent = { id: "m", title: "Meeting", start: at(MONDAY, 9), end: at(MONDAY, 10) }
    const clicked: string[] = []
    const { container, selected } = week({ events: [meeting], onEventClick: (event) => clicked.push(event.id) })
    const block = container.querySelector<HTMLElement>('[data-slot="calendar-event"]') as HTMLElement
    press(block, { y: 60 })
    lift(block)
    await userEvent.click(block)
    expect(selected).toEqual([])
    expect(clicked).toEqual(["m"])
  })

  test("the keyboard cursor moves, extends and reports", async () => {
    const user = userEvent.setup()
    const { container, selected } = week({
      unavailable: [{ start: at(MONDAY.add({ days: 1 }), 9), end: at(MONDAY.add({ days: 1 }), 10) }],
    })
    const cursor = () => container.querySelector<HTMLElement>('[data-slot="calendar-slot-cursor"]') as HTMLElement

    await user.tab()
    expect(document.activeElement).toBe(cursor())
    expect(cursor().getAttribute("aria-label")).toContain("8:00 – 8:30")

    await user.keyboard("{Enter}")
    expect(selected).toEqual([{ start: iso(MONDAY, 8), end: iso(MONDAY, 8, 30), calendarId: undefined }])

    // A day across, two steps down, then extended by three — into Tuesday's
    // closure at 09:00, so the run stops at 09:00.
    await user.keyboard("{ArrowRight}{ArrowDown}{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}")
    expect(document.activeElement).toBe(cursor())
    expect(cursor().getAttribute("aria-label")).toContain("8:30 – 9:00")
    await user.keyboard("{Enter}")
    expect(selected.at(-1)).toEqual({
      start: iso(MONDAY.add({ days: 1 }), 8, 30),
      end: iso(MONDAY.add({ days: 1 }), 9),
      calendarId: undefined,
    })

    // Stepping onto the closure is allowed — it is how you get past it — but
    // the cursor says so, and Enter reports nothing.
    await user.keyboard("{Escape}{ArrowDown}")
    expect(cursor().getAttribute("aria-label")).toContain("Unavailable")
    expect(cursor().hasAttribute("data-blocked")).toBe(true)
    const before = selected.length
    await user.keyboard("{Enter}")
    expect(selected.length).toBe(before)
  })

  test("Day View passes both props through", () => {
    const selected: CalendarSlotSelection[] = []
    const { container } = render(
      <DayView
        events={[]}
        defaultDate={MONDAY}
        timeZone={ZONE}
        locale={LOCALE}
        now={null}
        startHour={8}
        endHour={12}
        showToolbar={false}
        onSlotSelect={(range) => selected.push(range)}
        unavailable={[{ start: at(MONDAY, 11), end: at(MONDAY, 12) }]}
      />,
    )
    const column = container.querySelector<HTMLElement>('[data-slot="calendar-day-column"]') as HTMLElement
    press(column, { y: 0 })
    lift(column)
    expect(selected.map(plain)).toEqual([{ start: iso(MONDAY, 8), end: iso(MONDAY, 8, 30), calendarId: undefined }])
    expect(container.querySelectorAll('[data-slot="calendar-unavailable"]').length).toBe(1)
  })

  test("without the new props nothing new is drawn or listened for", () => {
    const { container, columns } = week({ onSlotSelect: undefined })
    expect(container.querySelector('[data-slot="calendar-slot-cursor"]')).toBeNull()
    expect(container.querySelector('[data-slot="calendar-unavailable"]')).toBeNull()
    // No throw, no state: a press on an empty column is nobody's.
    const monday = columns()[0] as HTMLElement
    press(monday, { y: 10 })
    lift(monday)
    expect(container.querySelector('[data-slot="calendar-slot-cursor"]')).toBeNull()
  })
})

const ROOMS: CalendarSource[] = [
  { id: "aurora", name: "Aurora", color: "blue" },
  { id: "borealis", name: "Borealis", color: "orange" },
]

/** One day, 08:00–12:00 at 72px an hour: the snap step is 15 minutes, 18px. */
function timeline(props: Partial<React.ComponentProps<typeof CalendarTimeline>> = {}) {
  const selected: ReturnType<typeof plain>[] = []
  const utils = render(
    <CalendarTimeline
      calendars={ROOMS}
      events={[]}
      defaultDate={MONDAY}
      timeZone={ZONE}
      locale={LOCALE}
      now={null}
      startHour={8}
      endHour={12}
      hourWidth={72}
      showToolbar={false}
      onSlotSelect={(range) => selected.push(plain(range))}
      {...props}
    />,
  )
  const rows = () =>
    Array.from(utils.container.querySelectorAll<HTMLElement>('[data-slot="calendar-row-grid"]'))
  return { ...utils, selected, rows }
}

describe("Calendar Timeline: free time", () => {
  test("a press reports one step and the row's calendar", () => {
    const { rows, selected } = timeline()
    const borealis = rows()[1] as HTMLElement
    press(borealis, { x: 80 }) // 09:06 → the 09:00 slot
    lift(borealis)
    expect(selected).toEqual([{ start: iso(MONDAY, 9), end: iso(MONDAY, 9, 15), calendarId: "borealis" }])
  })

  test("a drag crosses days on a span, and stops at a row's own closure", () => {
    const { rows, selected, container } = timeline({
      days: 2,
      unavailable: [
        { start: at(MONDAY.add({ days: 1 }), 9), end: at(MONDAY.add({ days: 1 }), 10), calendarId: "aurora", label: "Maintenance" },
      ],
    })
    const [aurora, borealis] = rows() as [HTMLElement, HTMLElement]
    // Each day is 4h × 72px = 288px wide. Monday 11:00 → Tuesday 11:00.
    press(borealis, { x: 216 })
    moveTo(borealis, { x: 288 + 216 })
    lift(borealis)
    expect(selected.at(-1)).toEqual({
      start: iso(MONDAY, 11),
      end: iso(MONDAY.add({ days: 1 }), 11, 15),
      calendarId: "borealis",
    })

    // The same drag in Aurora runs into Tuesday's maintenance and stops at 09:00.
    press(aurora, { x: 216 })
    moveTo(aurora, { x: 288 + 216 })
    lift(aurora)
    expect(selected.at(-1)).toEqual({
      start: iso(MONDAY, 11),
      end: iso(MONDAY.add({ days: 1 }), 9),
      calendarId: "aurora",
    })

    // Drawn in Aurora's row only.
    expect(aurora.querySelectorAll('[data-slot="calendar-unavailable"]').length).toBe(1)
    expect(borealis.querySelectorAll('[data-slot="calendar-unavailable"]').length).toBe(0)
    expect(container.textContent).toContain("Maintenance")
  })

  test("a closure without a calendar is drawn in every row and refuses presses in all of them", () => {
    const { rows, selected } = timeline({
      unavailable: [{ start: at(MONDAY, 8), end: at(MONDAY, 9), label: "Closed" }],
    })
    for (const row of rows()) {
      expect(row.querySelectorAll('[data-slot="calendar-unavailable"]').length).toBe(1)
      press(row, { x: 10 })
      lift(row)
    }
    expect(selected).toEqual([])
  })

  test("the keyboard cursor moves across rows, extends along the axis and reports", async () => {
    const user = userEvent.setup()
    const { container, selected } = timeline()
    const cursor = () => container.querySelector<HTMLElement>('[data-slot="calendar-slot-cursor"]') as HTMLElement

    await user.tab()
    expect(document.activeElement).toBe(cursor())
    expect(cursor().getAttribute("aria-label")).toContain("Aurora")

    await user.keyboard("{ArrowDown}")
    expect(document.activeElement).toBe(cursor())
    expect(cursor().getAttribute("aria-label")).toContain("Borealis")

    await user.keyboard("{ArrowRight}{Shift>}{ArrowRight}{ArrowRight}{/Shift}{Enter}")
    expect(selected).toEqual([{ start: iso(MONDAY, 8, 15), end: iso(MONDAY, 9), calendarId: "borealis" }])
  })

  test("without the new props nothing new is drawn", () => {
    const { container } = timeline({ onSlotSelect: undefined })
    expect(container.querySelector('[data-slot="calendar-slot-cursor"]')).toBeNull()
    expect(container.querySelector('[data-slot="calendar-unavailable"]')).toBeNull()
  })
})

describe("Calendar Timeline: the cursor at the edges", () => {
  test("↓ past the last row leaves an extended selection alone", async () => {
    const user = userEvent.setup()
    const { container, selected } = timeline()
    await user.tab()
    await user.keyboard("{ArrowDown}{Shift>}{ArrowRight}{/Shift}{ArrowDown}{Enter}")
    expect(container.querySelector('[data-slot="calendar-slot-cursor"]')?.getAttribute("aria-label")).toContain(
      "Borealis",
    )
    expect(selected).toEqual([{ start: iso(MONDAY, 8), end: iso(MONDAY, 8, 30), calendarId: "borealis" }])
  })
})
