"use client"

import { getLocalTimeZone, today } from "@internationalized/date"
import { use } from "react"
import {
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  type DateValue,
  RangeCalendar as RangeCalendarPrimitive,
  type RangeCalendarProps as RangeCalendarPrimitiveProps,
  RangeCalendarStateContext,
  useLocale,
} from "react-aria-components"
import {
  CalendarBody,
  CalendarBodyModeProvider,
  CalendarGridHeader,
  CalendarHeader,
  type CalendarHeaderVariant,
} from "@/components/calendar"
import { getDateTimeFormat } from "@/lib/intl"
import { cn } from "@/lib/utils"

/**
 * Range Calendar — quebi design system
 *
 * An accessible date-range calendar built on react-aria-components and
 * @internationalized/date. The range endpoints take the signal fill, the days
 * in-between the selected ground, and today is underlined. Composes the shared header, body and grid header
 * from the Calendar component — including its `variant`, so the month/year
 * control swaps the Month Picker into this calendar's body exactly as it does
 * in a single-month one, and the chevron-stepper header is available too.
 * Foundational — Date Picker and Date Range Picker depend on it.
 */

interface RangeCalendarProps<T extends DateValue> extends RangeCalendarPrimitiveProps<T> {
  /** Header treatment — the in-body month picker (default) or chevron steppers. */
  variant?: CalendarHeaderVariant
}

/**
 * The name of one month in a multi-month calendar, above its grid.
 *
 * The header names one month — whichever holds focus — so with two grids on
 * screen the other one was a block of numbers with nothing saying which month
 * it was. Every grid gets its own caption instead, which also keeps the stacked
 * layout on a phone legible: the second month is a screen-height away from the
 * header. `aria-hidden` because react-aria already labels each grid with its
 * month; the caption is the same words, for the eye.
 */
function MonthCaption({ offset }: { offset: number }) {
  const state = use(RangeCalendarStateContext)
  const { locale } = useLocale()
  if (!state) return null
  const formatter = getDateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: state.timeZone,
  })
  const month = state.visibleRange.start.add({ months: offset })
  return (
    <div aria-hidden className="px-1.5 pb-2 text-sm font-medium text-quebi-fg">
      {formatter.format(month.toDate(state.timeZone))}
    </div>
  )
}

function RangeCalendar<T extends DateValue>({
  className,
  visibleDuration = { months: 1 },
  variant,
  ...props
}: RangeCalendarProps<T>) {
  const now = today(getLocalTimeZone())
  const months = visibleDuration?.months ?? 1
  return (
    /* `w-fit` for the reason `Calendar` carries it — see the note there. */
    <RangeCalendarPrimitive
      data-slot="calendar"
      className="w-fit"
      visibleDuration={visibleDuration}
      {...props}
    >
      <CalendarBodyModeProvider>
        <CalendarHeader variant={variant} />
        <CalendarBody>
          {/*
            Stacked below `sm`, side by side above it. Two months side by side
            are ~530px of fixed-size cells, which a phone does not have, and a
            sideways scroller would hide the second month behind a gesture
            nobody knows to make. A viewport breakpoint rather than a container
            query: the calendar is `w-fit`, so no ancestor's width is
            independent of it to ask.
          */}
          <div className="relative flex flex-col items-start gap-6 overflow-auto sm:flex-row sm:gap-10">
            {Array.from({ length: months }).map((_, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stable array derived from visibleDuration
              <div key={index}>
                {months > 1 && <MonthCaption offset={index} />}
                <CalendarGrid
                  offset={index >= 1 ? { months: index } : undefined}
                  className="[&_td]:border-collapse [&_td]:px-0 [&_td]:py-0.5"
                >
                  <CalendarGridHeader />
                  <CalendarGridBody className="snap-start">
                    {(date) => (
                      <CalendarCell
                        date={date}
                        className={cn(
                          "group/calendar-cell relative size-9 shrink-0 cursor-default text-sm text-quebi-fg outline-hidden",
                          // the whole span sits on the selected ground, its
                          // ends rounded; the endpoints paint signal over it
                          "selected:bg-quebi-selected selected:text-quebi-on-selected",
                          "data-selection-start:rounded-s-(--q-radius-control) data-selection-end:rounded-e-(--q-radius-control)",
                          "data-outside-month:text-quebi-fg-subtle",
                        )}
                      >
                        {({
                          formattedDate,
                          isSelected,
                          isSelectionStart,
                          isSelectionEnd,
                          isDisabled,
                          isUnavailable,
                          isFocusVisible,
                        }) => (
                          <span
                            className={cn(
                              "flex size-full items-center justify-center rounded-(--q-radius-control) tabular-nums transition-colors duration-150",
                              isSelected && (isSelectionStart || isSelectionEnd)
                                ? "bg-quebi-signal text-quebi-on-signal"
                                : isSelected
                                  ? "group-hover/calendar-cell:bg-quebi-signal/15"
                                  : "group-hover/calendar-cell:bg-quebi-raised",
                              // today: an underline, in whichever ink the cell is
                              date.compare(now) === 0 &&
                                "font-medium underline decoration-1 underline-offset-4",
                              isDisabled && "text-quebi-fg-subtle",
                              isUnavailable && "text-quebi-fg-subtle line-through",
                              isFocusVisible && "ring-2 ring-quebi-focus ring-inset",
                            )}
                          >
                            {formattedDate}
                          </span>
                        )}
                      </CalendarCell>
                    )}
                  </CalendarGridBody>
                </CalendarGrid>
              </div>
            ))}
          </div>
        </CalendarBody>
      </CalendarBodyModeProvider>
    </RangeCalendarPrimitive>
  )
}

export type { RangeCalendarProps }
export { RangeCalendar }
