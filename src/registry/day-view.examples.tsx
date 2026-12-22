import { type CalendarDate, Time, toCalendarDateTime, toZoned, today } from "@internationalized/date"
import { useState } from "react"
import {
  type CalendarEvent,
  CalendarLegend,
  type CalendarSlotSelection,
  type CalendarSource,
} from "@/components/calendar-shell"
import { FormattedDate } from "@/components/formatted-date"
import { DayView } from "@/components/day-view"
import type { ComponentExample } from "./types"

/**
 * The zone the grid is drawn in, pinned rather than read from the runtime: a
 * page rendered on a build machine and hydrated in a browser must agree about
 * which day it is.
 */
const TIME_ZONE = "Europe/Berlin"

/** `at(day, 9, 30)` — half past nine on `day`, in the zone above. */
const at = (day: CalendarDate, hour: number, minute = 0) =>
  toZoned(toCalendarDateTime(day, new Time(hour, minute)), TIME_ZONE)

const CALENDARS: CalendarSource[] = [
  { id: "me", name: "My calendar", color: "blue" },
  { id: "team", name: "Team", color: "orange" },
]

function agenda(day: CalendarDate): CalendarEvent[] {
  return [
    { id: "standup", title: "Standup", start: at(day, 9), end: at(day, 9, 15), calendarId: "team" },
    {
      id: "focus",
      title: "Focus block",
      start: at(day, 9, 30),
      end: at(day, 12),
      calendarId: "me",
      location: "Desk",
    },
    {
      id: "design",
      title: "Design review",
      start: at(day, 10),
      end: at(day, 11),
      calendarId: "team",
      location: "Room 2",
    },
    {
      id: "1-1",
      title: "1:1 with Ada",
      start: at(day, 10, 30),
      end: at(day, 11),
      calendarId: "team",
    },
    { id: "lunch", title: "Lunch", start: at(day, 12), end: at(day, 13), calendarId: "me" },
    {
      id: "retro",
      title: "Retro",
      start: at(day, 15),
      end: at(day, 16, 30),
      calendarId: "team",
      location: "Room 4",
    },
  ]
}

const DefaultDay = () => {
  const day = today(TIME_ZONE)
  return <DayView events={agenda(day)} calendars={CALENDARS} timeZone={TIME_ZONE} />
}

const WorkingHours = () => {
  const day = today(TIME_ZONE)
  return (
    <DayView
      events={agenda(day)}
      calendars={CALENDARS}
      timeZone={TIME_ZONE}
      startHour={8}
      endHour={18}
      hourHeight={56}
      height={420}
    />
  )
}

const WithLegend = () => {
  const day = today(TIME_ZONE)
  return (
    <div className="flex w-full flex-col gap-3">
      <CalendarLegend calendars={CALENDARS} />
      <DayView events={agenda(day)} calendars={CALENDARS} timeZone={TIME_ZONE} startHour={8} endHour={18} />
    </div>
  )
}

const AllDayAndOvernight = () => {
  const day = today(TIME_ZONE)
  const events: CalendarEvent[] = [
    ...agenda(day).slice(0, 3),
    {
      id: "conference",
      title: "Conference",
      start: at(day, 0),
      end: at(day.add({ days: 1 }), 0),
      allDay: true,
      calendarId: "team",
    },
    {
      id: "oncall",
      title: "On call",
      start: at(day, 22),
      end: at(day.add({ days: 1 }), 2),
      calendarId: "me",
    },
  ]
  return (
    // 08:00 to midnight at 32px an hour fits the default height, so the
    // morning and the overnight shift that starts at 22:00 are both on screen.
    <DayView
      events={events}
      calendars={CALENDARS}
      timeZone={TIME_ZONE}
      startHour={8}
      endHour={24}
      hourHeight={32}
    />
  )
}

const JumpToADate = () => {
  const [day, setDay] = useState<CalendarDate>(() => today(TIME_ZONE))

  return (
    <div className="flex w-full flex-col gap-3">
      <DayView
        events={agenda(day)}
        calendars={CALENDARS}
        timeZone={TIME_ZONE}
        startHour={8}
        endHour={18}
        height={380}
        date={day}
        onDateChange={setDay}
      />
      <p className="text-quebi-fg-muted text-sm">
        Press the heading. The day you pick is reported through onDateChange — the view owns no
        date here, this state does.
      </p>
    </div>
  )
}

const WithSelection = () => {
  const day = today(TIME_ZONE)
  const events = agenda(day)
  const [selected, setSelected] = useState<string | null>(null)
  const current = events.find((event) => event.id === selected)

  return (
    <div className="flex w-full flex-col gap-3">
      <DayView
        events={events}
        calendars={CALENDARS}
        timeZone={TIME_ZONE}
        startHour={8}
        endHour={18}
        selectedEventId={selected}
        onSelectionChange={setSelected}
      />
      <p className="text-quebi-fg-muted text-sm">
        {current ? `Selected: ${current.title}` : "Click an event — it reports through onSelectionChange."}
      </p>
    </div>
  )
}

/**
 * The legend laid over the grid rather than above it. One class positions it;
 * `variant="overlay"` is what makes it readable once something is behind it.
 */
const OverlayLegend = () => {
  const day = today(TIME_ZONE)
  return (
    <div className="relative w-full">
      <DayView
        events={agenda(day)}
        calendars={CALENDARS}
        timeZone={TIME_ZONE}
        startHour={8}
        endHour={18}
        height={420}
      />
      <CalendarLegend calendars={CALENDARS} variant="overlay" className="absolute end-3 bottom-3" />
    </div>
  )
}

const PickAFreeSlot = () => {
  const day = today(TIME_ZONE)
  const [picked, setPicked] = useState<CalendarSlotSelection | null>(null)

  return (
    <div className="flex w-full flex-col gap-3">
      <DayView
        events={agenda(day)}
        calendars={CALENDARS}
        timeZone={TIME_ZONE}
        startHour={8}
        endHour={18}
        height={420}
        unavailable={[{ start: at(day, 12), end: at(day, 13), label: "Lunch" }]}
        onSlotSelect={setPicked}
      />
      <p className="text-quebi-fg-muted text-sm">
        {picked ? (
          <>
            Picked <FormattedDate date={picked.start.toDate()} timeStyle="short" timeZone={TIME_ZONE} />
            {" – "}
            <FormattedDate date={picked.end.toDate()} timeStyle="short" timeZone={TIME_ZONE} />
          </>
        ) : (
          "Click or drag on free time. Lunch is unavailable, so a press there reports nothing."
        )}
      </p>
    </div>
  )
}

export const dayViewExamples: ComponentExample[] = [
  {
    title: "Default",
    description:
      "One day, with the toolbar above it. Overlapping meetings are packed into side-by-side columns, and a block widens into any column free beside it.",
    render: () => <DefaultDay />,
  },
  {
    title: "Working hours",
    description:
      "startHour and endHour cut the axis down to the part of the day anyone looks at; hourHeight decides how much room an hour gets.",
    render: () => <WorkingHours />,
  },
  {
    title: "Two calendars",
    description:
      "Events take their colour from the calendar that owns them. CalendarLegend names the hues, so colour is never the only thing telling them apart.",
    render: () => <WithLegend />,
  },
  {
    title: "The legend over the grid",
    description:
      "A day is one column, so a legend on its own line costs the grid a line it could have spent on hours. Over the grid it costs nothing — and because an event is then behind it, it takes variant=\"overlay\": the same row on an elevated, blurred surface. Which corner is free is a question about your day, so the placement is a class and not a prop; Week View's gallery walks through the others.",
    render: () => <OverlayLegend />,
  },
  {
    title: "All-day and overnight",
    description:
      "An all-day event sits in the band above the grid. An overnight shift stays on the grid and is cut at midnight — its block is cut square where it continues.",
    render: () => <AllDayAndOvernight />,
  },
  {
    title: "Jumping to another day",
    description:
      "The heading is a button opening a day grid, which is the default: without it the only way to a day three weeks out is Today or one chevron press at a time. labelVariant=\"static\" turns it back into plain text for a view whose heading is not somewhere to jump from.",
    render: () => <JumpToADate />,
  },
  {
    title: "Selection",
    description:
      "selectedEventId and onSelectionChange make the selection yours; clicking the selected event again clears it. onEventClick fires on every activation if you only want the click.",
    render: () => <WithSelection />,
  },
  {
    title: "Pick a free slot",
    description:
      "onSlotSelect reports a press or a drag on empty time, snapped to slotMinutes; `unavailable` hatches out time that cannot be picked, and a press there reports nothing. Both are off until passed.",
    render: () => <PickAFreeSlot />,
  },
]
