import type { ComponentMeta } from "./types"

export const calendarTimelineMeta: ComponentMeta = {
  slug: "calendar-timeline",
  name: "Calendar Timeline",
  description:
    "Several calendars at once: one row per calendar, resource or room, with time running horizontally over one day or thirty. Overlapping events stack into lanes within a row, so a double-booked room grows rather than hides the clash, and the header drops from hour ticks to a day axis as the span widens. The axis opens scrolled to the hour of the first event on show, and on a narrow frame the name column gives up its width to the axis rather than taking two thirds of a phone. For booking: onSlotSelect reports a press or drag on free time in a row — snapped, with the row's calendarId — and unavailable draws closed hours or a maintenance block as a hatch the gesture will not report into.",
  category: "Date & time",
  tags: ["calendar", "timeline", "resource", "schedule", "events", "multi-calendar", "multi-day", "gantt"],
  messages: ["calendarViews", "calendar"],
}
