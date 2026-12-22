/**
 * The calendar family under the pseudo-locale of `ui-messages.test.tsx`: every
 * message replaced by its key, a Greek `I18nProvider` for what react-aria and
 * `Intl` say, Greek fixtures — and nothing Latin left on screen.
 *
 * Each scenario opens what hides text: the month grid a `Calendar` swaps into
 * its body, a picker field's popover, the toolbar's date grid in each of its
 * four granularities, a "+N more" panel. A string a component only draws when
 * something is open is a string this suite cannot see until it is opened.
 */
import { afterEach, describe, expect, test } from "bun:test"
import {
  type CalendarDate,
  parseDate,
  parseZonedDateTime,
  Time,
  toCalendarDateTime,
  toZoned,
} from "@internationalized/date"
import { act, cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Calendar } from "../src/components/calendar"
import {
  type CalendarEvent,
  CalendarLegend,
  type CalendarSource,
  type CalendarUnavailableRange,
} from "../src/components/calendar-shell"
import { CalendarTimeline } from "../src/components/calendar-timeline"
import { CalendarToolbar } from "../src/components/calendar-toolbar"
import { DatePicker, DatePickerTrigger } from "../src/components/date-picker"
import { DateRangePicker, DateRangePickerTrigger } from "../src/components/date-range-picker"
import { DaySchedule } from "../src/components/day-schedule"
import { DayView } from "../src/components/day-view"
import { Label } from "../src/components/field"
import { MenuItem } from "../src/components/menu"
import { MiniMonth } from "../src/components/mini-month"
import { MonthPicker, MonthPickerField } from "../src/components/month-picker"
import { MonthView } from "../src/components/month-view"
import { RangeCalendar } from "../src/components/range-calendar"
import {
  Timeline,
  TimelineDetails,
  TimelineItem,
  TimelineNow,
  TimelineTitle,
} from "../src/components/timeline"
import { WeekPicker, WeekPickerField } from "../src/components/week-picker"
import { WeekView } from "../src/components/week-view"
import { YearPicker, YearPickerField } from "../src/components/year-picker"
import { YearView } from "../src/components/year-view"
import { byKey, expectNoEnglish, Localized } from "./ui-messages-harness"

afterEach(cleanup)

const ZONE = "Europe/Athens"
/** Monday, 21 September 2026 — the fixture week the calendar suites use. */
const MONDAY: CalendarDate = parseDate("2026-09-21")
const at = (day: CalendarDate, hour: number, minute = 0) =>
  toZoned(toCalendarDateTime(day, new Time(hour, minute)), ZONE)
const NOW = parseZonedDateTime(`2026-09-21T10:30[${ZONE}]`)

const CALENDARS: CalendarSource[] = [
  { id: "εργασία", name: "Εργασία", color: "blue" },
  { id: "σπίτι", name: "Σπίτι", color: "orange" },
]

const EVENTS: CalendarEvent[] = [
  { id: "α", title: "Σύσκεψη", start: at(MONDAY, 9), end: at(MONDAY, 10), calendarId: "εργασία" },
  { id: "β", title: "Γεύμα", start: at(MONDAY, 13), end: at(MONDAY, 14), calendarId: "σπίτι" },
  { id: "γ", title: "Σχεδιασμός", start: at(MONDAY, 11), end: at(MONDAY, 12), calendarId: "εργασία" },
  { id: "δ", title: "Ανασκόπηση", start: at(MONDAY, 15), end: at(MONDAY, 16), calendarId: "εργασία" },
  // Three all-day events on one day, so a one-lane band folds the third into "+N more".
  ...["Αργία", "Συνέδριο", "Ταξίδι"].map((title, index) => ({
    id: `ολοήμερο-${index}`,
    title,
    start: at(MONDAY.add({ days: 1 }), 0),
    end: at(MONDAY.add({ days: 2 }), 0),
    allDay: true,
    calendarId: "σπίτι",
  })),
]

const UNAVAILABLE: CalendarUnavailableRange[] = [
  { start: at(MONDAY, 18), end: at(MONDAY, 20), label: "Κλειστό" },
]

const editable = { isEventEditable: true, onEventChange: () => {} } as const

describe("UiMessages: the calendar family has no English left", () => {
  test("Calendar — the day grid, the month grid it swaps in, and the stepper header", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <Calendar aria-label="Ημερολόγιο" defaultValue={MONDAY} />
        <Calendar aria-label="Βήματα" defaultValue={MONDAY} variant="stepper" />
      </Localized>,
    )
    expect(screen.getAllByRole("button", { name: byKey("calendar.previousYear") })).toHaveLength(1)
    expectNoEnglish("day grid and stepper")
    const trigger = document.querySelector<HTMLElement>('[data-slot="calendar-month-year"]')
    if (!trigger) throw new Error("no month/year trigger")
    await user.click(trigger)
    expect(screen.getByRole("listbox", { name: byKey("calendar.monthAndYear") })).toBeTruthy()
    expectNoEnglish("month grid")
  })

  test("RangeCalendar", () => {
    render(
      <Localized>
        <RangeCalendar aria-label="Διάστημα" defaultValue={{ start: MONDAY, end: MONDAY.add({ days: 3 }) }} />
      </Localized>,
    )
    expectNoEnglish("range calendar")
  })

  test("DatePicker and DateRangePicker — the popover, and the modal on a phone", async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <Localized>
        <DatePicker defaultValue={MONDAY}>
          <Label>Ημερομηνία</Label>
          <DatePickerTrigger />
        </DatePicker>
        <DateRangePicker defaultValue={{ start: MONDAY, end: MONDAY.add({ days: 2 }) }}>
          <Label>Διάστημα</Label>
          <DateRangePickerTrigger />
        </DateRangePicker>
      </Localized>,
    )
    expectNoEnglish("closed")
    const [single, range] = Array.from(
      document.querySelectorAll<HTMLElement>('[data-slot="date-picker-trigger"]'),
    )
    await user.click(single as HTMLElement)
    expectNoEnglish("date picker popover")
    await user.keyboard("{Escape}")
    await user.click(range as HTMLElement)
    expectNoEnglish("range picker popover")
    await user.keyboard("{Escape}")
    unmount()

    // Below the breakpoint the calendar opens in a modal, which has a name of its own.
    const width = window.innerWidth
    act(() => {
      window.innerWidth = 400
    })
    try {
      render(
        <Localized>
          <DatePicker defaultValue={MONDAY}>
            <Label>Ημερομηνία</Label>
            <DatePickerTrigger />
          </DatePicker>
        </Localized>,
      )
      const button = document.querySelector<HTMLElement>('[data-slot="date-picker-trigger"]')
      await user.click(button as HTMLElement)
      expect(screen.getByRole("dialog", { name: byKey("calendar.datePicker") })).toBeTruthy()
      expectNoEnglish("date picker modal")
    } finally {
      window.innerWidth = width
    }
  })

  test("MiniMonth", () => {
    render(
      <Localized>
        <MiniMonth
          aria-label="Ο μήνας σου"
          events={EVENTS}
          calendars={CALENDARS}
          spans={[{ id: "άδεια", title: "Άδεια", start: MONDAY, end: MONDAY.add({ days: 2 }) }]}
          defaultMonth={MONDAY}
          now={MONDAY}
          timeZone={ZONE}
          months={2}
        />
      </Localized>,
    )
    expect(screen.getByRole("button", { name: byKey("calendar.nextMonth") })).toBeTruthy()
    expectNoEnglish("mini month")
  })

  test("MonthPicker, YearPicker, WeekPicker — the grids and the fields that open them", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <MonthPicker defaultValue={MONDAY} />
        <YearPicker defaultValue={MONDAY} />
        <WeekPicker defaultValue={{ start: MONDAY, end: MONDAY.add({ days: 6 }) }} />
        <MonthPickerField />
        <YearPickerField />
        <WeekPickerField />
        <WeekPickerField defaultValue={{ start: MONDAY, end: MONDAY.add({ days: 6 }) }} />
      </Localized>,
    )
    expect(screen.getByText(byKey("calendar.selectWeek"))).toBeTruthy()
    expect(screen.getByText(byKey("calendar.weekField"))).toBeTruthy()
    expectNoEnglish("grids and closed fields")

    for (const key of ["calendar.month", "calendar.year", "calendar.week"]) {
      const fields = screen
        .getAllByRole("button", { name: byKey(key) })
        .filter((button) => button.getAttribute("aria-expanded") !== null)
      for (const field of fields) {
        await user.click(field)
        expectNoEnglish(`${key} field, open`)
        await user.keyboard("{Escape}")
      }
    }
  })

  test("CalendarToolbar — the bar, the view menu, the ⋯ menu, and the date grid at every granularity", async () => {
    const user = userEvent.setup()
    for (const granularity of ["day", "week", "month", "year"] as const) {
      const { unmount } = render(
        <Localized>
          <CalendarToolbar
            label="Σεπτέμβριος"
            labelVariant="picker"
            pickerGranularity={granularity}
            date={MONDAY}
            onDateChange={() => {}}
            view="week"
            views={["day", "week", "month", "timeline", "agenda", "year"]}
            onViewChange={() => {}}
            onPrevious={() => {}}
            onNext={() => {}}
            onToday={() => {}}
            navigationPlacement="popover"
            todayVariant="icon"
            menu={<MenuItem id="εκτύπωση">Εκτύπωση</MenuItem>}
          />
        </Localized>,
      )
      expectNoEnglish(`${granularity}: bar`)
      const heading = document.querySelector<HTMLElement>('[data-slot="calendar-toolbar-label"]')
      await user.click(heading as HTMLElement)
      expect(screen.getAllByRole("button", { name: /«calendar\.previous(Day|Week|Month|Year)»/ }).length).toBeGreaterThan(0)
      expectNoEnglish(`${granularity}: date grid with the chevrons under it`)
      await user.keyboard("{Escape}")
      if (granularity === "day") {
        await user.click(screen.getByRole("button", { name: byKey("calendarViews.currentView") }))
        expect(screen.getByRole("menuitemradio", { name: byKey("calendarViews.views.agenda") })).toBeTruthy()
        expectNoEnglish("view menu")
        await user.keyboard("{Escape}")
        await user.click(screen.getByRole("button", { name: byKey("calendarViews.moreOptions") }))
        expectNoEnglish("overflow menu")
        await user.keyboard("{Escape}")
      }
      unmount()
    }

    // The chevrons in the bar, where they say less.
    render(
      <Localized>
        <CalendarToolbar label="Σεπτέμβριος" onPrevious={() => {}} onNext={() => {}} onToday={() => {}} />
      </Localized>,
    )
    expect(screen.getByRole("button", { name: byKey("calendarViews.previous") })).toBeTruthy()
    expectNoEnglish("static bar")
  })

  test("DayView and WeekView — the shell, the all-day band and its panel, moves, free time, closures", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <WeekView
          defaultDate={MONDAY}
          events={EVENTS}
          calendars={CALENDARS}
          timeZone={ZONE}
          now={NOW}
          maxAllDayLanes={1}
          unavailable={UNAVAILABLE}
          onSlotSelect={() => {}}
          view="week"
          views={["day", "week", "month"]}
          onViewChange={() => {}}
          {...editable}
        />
        <DayView defaultDate={MONDAY} events={EVENTS} timeZone={ZONE} now={NOW} showAllDayRow />
        <CalendarLegend calendars={CALENDARS} value={["εργασία"]} onChange={() => {}} />
      </Localized>,
    )
    expect(screen.getAllByText(byKey("calendarViews.allDay")).length).toBeGreaterThan(0)
    expect(screen.getByText(byKey("calendarViews.moveHint"))).toBeTruthy()
    expect(screen.getByText(byKey("calendarViews.slotSelectHint"))).toBeTruthy()
    expect(screen.getByRole("group", { name: byKey("calendarViews.calendars") })).toBeTruthy()
    expectNoEnglish("week and day")
    await user.click(screen.getAllByRole("button", { name: byKey("calendarViews.more") })[0] as HTMLElement)
    expectNoEnglish("overflow panel")
  })

  test("MonthView — the carousel's control, its peeks, moves and the overflow panel", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <MonthView
          defaultDate={MONDAY}
          range={{ months: 2, carousel: true }}
          events={EVENTS}
          calendars={CALENDARS}
          timeZone={ZONE}
          now={MONDAY}
          weekHeight={60}
          {...editable}
        />
        <MonthView defaultDate={MONDAY} events={EVENTS} timeZone={ZONE} now={MONDAY} weekHeight={60} />
      </Localized>,
    )
    expect(screen.getByRole("radiogroup", { name: byKey("calendarViews.monthsShown") })).toBeTruthy()
    expect(screen.getByText(byKey("calendarViews.moveHintToDay"))).toBeTruthy()
    expectNoEnglish("month view")
    await user.click(screen.getAllByRole("button", { name: byKey("calendarViews.more") })[0] as HTMLElement)
    expectNoEnglish("overflow panel")
  })

  test("YearView — heatmap, count and list", () => {
    const counts = { "2026-09-21": 4, "2026-09-22": 1 }
    render(
      <Localized>
        <YearView variant="heatmap" counts={counts} date={MONDAY} timeZone={ZONE} now={MONDAY} />
        <YearView variant="count" counts={counts} date={MONDAY} timeZone={ZONE} now={MONDAY} />
        <YearView variant="list" events={EVENTS} date={MONDAY} timeZone={ZONE} now={MONDAY} months={[9]} />
      </Localized>,
    )
    expect(screen.getAllByText(byKey("calendarViews.upToInADay")).length).toBeGreaterThan(0)
    expect(screen.getAllByText(byKey("calendarViews.countCaption")).length).toBeGreaterThan(0)
    expectNoEnglish("year views")
  })

  test("CalendarTimeline — rows, an empty one, resize handles, free time and closures", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <CalendarTimeline
          calendars={[...CALENDARS, { id: "κενό", name: "Κενό", color: "brand" }]}
          events={EVENTS}
          defaultDate={MONDAY}
          timeZone={ZONE}
          now={NOW}
          unavailable={UNAVAILABLE}
          onSlotSelect={() => {}}
          {...editable}
        />
      </Localized>,
    )
    expect(screen.getByText(byKey("calendarViews.nothingScheduled"))).toBeTruthy()
    expect(screen.getAllByRole("slider", { name: byKey("calendarViews.eventStartTime") }).length).toBeGreaterThan(0)
    expectNoEnglish("timeline")
    const heading = document.querySelector<HTMLElement>('[data-slot="calendar-toolbar-label"]')
    await user.click(heading as HTMLElement)
    expectNoEnglish("timeline date grid")
  })

  test("DaySchedule — sliders and typeable edge times", () => {
    render(
      <Localized>
        <DaySchedule
          spans={[
            { id: "πρωί", label: "Πρωί", start: 9 * 60, end: 12 * 60 },
            { id: "απόγευμα", label: "Απόγευμα", start: 14 * 60, end: 18 * 60 },
          ]}
          timeLabels="editable"
        />
        <DaySchedule spans={[{ id: "βάρδια", label: "Βάρδια", start: 8 * 60, end: 16 * 60 }]} />
      </Localized>,
    )
    expect(screen.getAllByRole("slider", { name: byKey("calendarViews.span") }).length).toBe(3)
    expectNoEnglish("day schedule")
  })

  test("Timeline — quarter and week dates, an open range, now, details, the fold, and empty", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <Timeline aria-label="Ιστορικό" collapseAfter={3}>
          <TimelineItem date="2021-Q3">
            <TimelineTitle>Ίδρυση</TimelineTitle>
          </TimelineItem>
          <TimelineItem date="2023-W12">
            <TimelineTitle>Έκδοση</TimelineTitle>
            <TimelineDetails>Λεπτομέρειες έκδοσης</TimelineDetails>
          </TimelineItem>
          <TimelineItem start="2024" end="present">
            <TimelineTitle>Ανάπτυξη</TimelineTitle>
          </TimelineItem>
          <TimelineNow date="2025" />
          <TimelineItem date="2026">
            <TimelineTitle>Σήμερα</TimelineTitle>
          </TimelineItem>
        </Timeline>
        <Timeline orientation="horizontal" items={[{ id: "α", date: "2024", title: "Αρχή" }]} />
        <Timeline aria-label="Κενό" />
      </Localized>,
    )
    expect(screen.getByRole("region", { name: byKey("timeline.label") })).toBeTruthy()
    expect(screen.getByText(byKey("timeline.empty"))).toBeTruthy()
    expectNoEnglish("folded")
    await user.click(screen.getByRole("button", { name: byKey("timeline.showMore") }))
    expectNoEnglish("unfolded")
  })
})
