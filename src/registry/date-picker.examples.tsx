import { parseDate, toZoned } from "@internationalized/date"
import { useState } from "react"
import type { DateValue } from "react-aria-components"
import { DatePicker, DatePickerTrigger } from "@/components/date-picker"
import { Description, FieldError, Label } from "@/components/field"
import { FormattedDate } from "@/components/formatted-date"
import type { ComponentExample } from "./types"

/**
 * A `CalendarDate` has no time of day and no time zone, so rendering one
 * through `Intl` means choosing both. `toString()` dodges the choice by
 * emitting the ISO 8601 wire format — which is what the reader sees sitting a
 * few pixels under a trigger that spells the same day `30/06/2026`.
 *
 * `FormattedDate` is the library's answer, and it formats in `Europe/Berlin`
 * unless told otherwise. So the date has to be *anchored* in that same zone:
 * `toZoned(value, getLocalTimeZone())` would build the instant in the viewer's
 * zone, and for a viewer west of Berlin that instant lands on the previous
 * Berlin day — the description would then disagree with the segments by one.
 * One constant, used on both sides, is what keeps them in step.
 */
const DISPLAY_TIME_ZONE = "Europe/Berlin"

export const datePickerExamples: ComponentExample[] = [
  {
    title: "Default",
    description: "A labelled date picker with a calendar overlay.",
    render: () => (
      <DatePicker className="max-w-xs">
        <Label>Event date</Label>
        <DatePickerTrigger />
        <Description>Pick the day the event takes place.</Description>
      </DatePicker>
    ),
  },
  {
    title: "With value",
    description: "Pre-filled via @internationalized/date.",
    render: () => (
      <DatePicker className="max-w-xs" defaultValue={parseDate("2026-06-30")}>
        <Label>Start date</Label>
        <DatePickerTrigger />
      </DatePicker>
    ),
  },
  {
    title: "Two digits",
    description:
      "shouldForceLeadingZeros pads the day and month segments to two digits whatever the locale would do — the 30.6.2026 de-DE asks for becomes 30.06.2026. This site's en-DE already pads (30/06/2026), so here the prop changes nothing you can see. The year is unaffected, and the calendar overlay is unchanged.",
    render: () => (
      <DatePicker
        className="max-w-xs"
        defaultValue={parseDate("2026-06-30")}
        shouldForceLeadingZeros
      >
        <Label>Start date</Label>
        <DatePickerTrigger />
        <Description>Padded regardless of what the locale would do.</Description>
      </DatePicker>
    ),
  },
  {
    title: "Invalid",
    description: "Validation state surfaces a red border and an error message.",
    render: () => (
      <DatePicker className="max-w-xs" isInvalid defaultValue={parseDate("2020-01-01")}>
        <Label>Expiry</Label>
        <DatePickerTrigger />
        <FieldError>Date must be in the future.</FieldError>
      </DatePicker>
    ),
  },
  {
    title: "Disabled",
    render: () => (
      <DatePicker className="max-w-xs" isDisabled defaultValue={parseDate("2026-06-30")}>
        <Label>Locked date</Label>
        <DatePickerTrigger />
      </DatePicker>
    ),
  },
  {
    title: "Controlled",
    render: () => {
      const ControlledExample = () => {
        const [value, setValue] = useState<DateValue | null>(parseDate("2026-06-30"))
        return (
          <DatePicker className="max-w-xs" value={value} onChange={setValue}>
            <Label>Pick a date</Label>
            <DatePickerTrigger />
            <Description>
              {value ? (
                <FormattedDate
                  date={toZoned(value, DISPLAY_TIME_ZONE).toDate()}
                  timeZone={DISPLAY_TIME_ZONE}
                  dateStyle="medium"
                />
              ) : (
                "No date selected"
              )}
            </Description>
          </DatePicker>
        )
      }
      return <ControlledExample />
    },
  },
]
