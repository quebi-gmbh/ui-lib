import type { ComponentMeta } from "./types"

export const weekViewMeta: ComponentMeta = {
  slug: "week-view",
  name: "Week View",
  description:
    "Seven days on one time axis — or five for the work week — with overlapping meetings packed into columns per day, an all-day band with \"+N more\" overflow, and the now-marker on today. The week starts where the locale says it does. With isEventEditable and onEventChange an event can be dragged — or arrow-keyed — to another time or another day, snapped to the slot grid; the view reports the drop and your state decides. onSlotSelect reports a press or drag on free time, and unavailable hatches out closed hours. On a phone it is still the whole week: a day column never gets narrower than minDayWidth (104px), so the grid scrolls sideways with the hour gutter pinned, a faded edge as the cue, and today's column in view — and it opens scrolled to the first event rather than to midnight.",
  category: "Date & time",
  tags: ["calendar", "week", "agenda", "events", "schedule", "outlook"],
  messages: ["calendarViews", "calendar"],
}
