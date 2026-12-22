import type { ComponentMeta } from "./types"

export const dayViewMeta: ComponentMeta = {
  slug: "day-view",
  name: "Day View",
  description:
    "One day on a time axis, Outlook-style: hours down the side, an all-day band across the top, overlapping meetings packed side by side, and a marker on the current time. Events carry a ZonedDateTime, so the zone the grid is drawn in is never guessed. onSlotSelect reports a press or drag on free time, snapped to the slot grid, and unavailable hatches out closed hours. It opens scrolled to the day's first event (or 08:00), not to the empty night above it; scrollToHour pins somewhere else.",
  category: "Date & time",
  tags: ["calendar", "day", "agenda", "events", "schedule", "outlook"],
  messages: ["calendarViews", "calendar"],
}
