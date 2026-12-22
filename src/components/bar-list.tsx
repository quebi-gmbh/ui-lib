"use client"

import { useMemo } from "react"
import { Button, useLocale } from "react-aria-components"
import { Link } from "@/components/link"
import { getNumberFormat } from "@/lib/intl"
import { cn } from "@/lib/utils"

/**
 * BarList — quebi design system
 *
 * A horizontal bar chart for ranked categorical data. Each row is a flat
 * gray bar whose width encodes its value relative to the largest entry, with
 * the value rendered in a fixed mono column on the right. Rows become
 * clickable Buttons when `onValueChange` is provided; a hovered row takes the
 * raised ground behind its bar. Names with an `href` render as a sibling Link.
 * Without a `valueFormatter` the value is grouped in the nearest I18nProvider's
 * locale (`8.420` under `de-DE`), never printed with `toString()`.
 */
type Bar<T> = T & {
  key?: string
  href?: string
  value: number
  name: string
}

interface BarListProps<T = unknown> extends React.ComponentProps<"div"> {
  data: Bar<T>[]
  valueFormatter?: (value: number) => string
  onValueChange?: (payload: Bar<T>) => void
  sortOrder?: "ascending" | "descending" | "none"
}

export function BarList<T>({
  data = [],
  valueFormatter: valueFormatterProp,
  onValueChange,
  sortOrder = "descending",
  className,
  ref,
  ...props
}: BarListProps<T>) {
  const { locale } = useLocale()
  const valueFormatter = valueFormatterProp ?? ((value: number) => getNumberFormat(locale).format(value))
  const Component = onValueChange ? Button : "div"
  const sortedData = useMemo(() => {
    if (sortOrder === "none") {
      return data
    }
    return [...data].sort((a, b) => {
      return sortOrder === "ascending" ? a.value - b.value : b.value - a.value
    })
  }, [data, sortOrder])

  const widths = useMemo(() => {
    const maxValue = Math.max(...sortedData.map((item) => item.value), 0)
    return sortedData.map((item) =>
      item.value === 0 ? 0 : Math.max((item.value / maxValue) * 100, 2),
    )
  }, [sortedData])

  const rowHeight = "h-8"

  return (
    <div
      ref={ref}
      data-slot="bar-list"
      className={cn("flex justify-between gap-x-6", className)}
      {...props}
    >
      <div className="relative w-full space-y-1.5">
        {sortedData.map((item, index) => (
          <Component
            key={item.key ?? item.name}
            onClick={() => {
              onValueChange?.(item)
            }}
            className={cn(
              "group w-full rounded-(--q-radius-mark) outline-none",
              "focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-2 focus-visible:ring-offset-quebi-bg",
              onValueChange &&
                "m-0! cursor-pointer transition-colors duration-150 hover:bg-quebi-raised",
            )}
          >
            <div
              className={cn(
                "flex items-center rounded-(--q-radius-mark) bg-[color-mix(in_oklab,var(--q-chart-1)_18%,var(--q-bg))] transition-colors duration-150",
                rowHeight,
                index === sortedData.length - 1 && "mb-0",
              )}
              style={{ width: `${widths[index]}%` }}
            >
              <div className="absolute start-2 flex max-w-full pe-3 sm:pe-2">
                {item.href ? (
                  <Link
                    href={item.href}
                    className="truncate whitespace-nowrap text-sm/6 text-quebi-signal underline decoration-1 underline-offset-3 transition-[text-decoration-thickness] duration-150 hover:decoration-2"
                    target="_blank"
                    rel="noreferrer"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {item.name}
                  </Link>
                ) : (
                  <p className="truncate whitespace-nowrap text-sm/6 text-quebi-fg">{item.name}</p>
                )}
              </div>
            </div>
          </Component>
        ))}
      </div>
      <div>
        {sortedData.map((item, index) => (
          <div
            key={item.key ?? item.name}
            className={cn(
              "flex items-center justify-end",
              rowHeight,
              index === sortedData.length - 1 ? "mb-0" : "mb-1.5",
            )}
          >
            <p className="truncate whitespace-nowrap font-mono text-quebi-caption text-quebi-fg-subtle tabular-nums leading-none">
              {valueFormatter(item.value)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
