"use client"

import { useState } from "react"
import { Button } from "react-aria-components"
import { Tooltip, TooltipContent } from "@/components/tooltip"
import { cn } from "@/lib/utils"

/**
 * Tracker — quebi design system
 *
 * A horizontal strip of thin cells for visualizing a series of states over
 * time (uptime, incident history, activity heatmaps). Each cell can carry a
 * status color and an optional tooltip. Empty cells are the raised ground, so
 * the strip reads as one ruled band; a status cell uses a state token
 * (`bg-quebi-success` / `-warn` / `-danger`) when its state is semantic, and
 * ink (`bg-quebi-action`) when it only marks that something happened.
 */
interface TrackerBlockProps {
  key?: string | number
  /** Tailwind background class for the cell, e.g. `bg-quebi-success`. */
  color?: string
  tooltip?: string
  /** Background class used when `color` is omitted. */
  defaultBackgroundColor?: string
  disabledTooltip?: boolean
}

const Block = ({
  color,
  tooltip,
  disabledTooltip,
  defaultBackgroundColor = "bg-quebi-raised",
}: TrackerBlockProps) => {
  const [open, setOpen] = useState(false)

  const cellClassName = "size-full overflow-hidden px-px first:ps-0 last:pe-0"
  const fill = (
    <div
      className={cn(
        "size-full transition-opacity duration-150",
        color || defaultBackgroundColor,
        "hover:opacity-60",
      )}
    />
  )

  return disabledTooltip ? (
    <div className={cellClassName}>{fill}</div>
  ) : (
    <Tooltip isOpen={open} onOpenChange={setOpen} delay={0} closeDelay={0}>
      {/* A real button: focusable, pressable, and named by its own tooltip.
          A tap is how a touch reader opens the tooltip, so the cell is a
          control; it used to be a bare div under Pressable, which react-aria
          warned about and a screen reader reached as an unnamed group. */}
      <Button
        aria-label={tooltip}
        onPress={() => setOpen(true)}
        className={cn(cellClassName, "block cursor-default outline-hidden focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-inset")}
      >
        {fill}
      </Button>
      <TooltipContent arrow={false} offset={10} placement="top" className="px-2 py-1.5 text-xs">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}

interface TrackerProps
  extends React.ComponentProps<"div">,
    Pick<TrackerBlockProps, "disabledTooltip"> {
  data: TrackerBlockProps[]
  defaultBackgroundColor?: string
}

const Tracker = ({
  data = [],
  disabledTooltip = false,
  defaultBackgroundColor,
  className,
  ref,
  ...props
}: TrackerProps) => {
  return (
    <div ref={ref} className={cn("group flex h-8 w-full items-center", className)} {...props}>
      {data.map((blockProps, index) => (
        <Block
          disabledTooltip={disabledTooltip}
          defaultBackgroundColor={defaultBackgroundColor}
          key={blockProps.key ?? index}
          {...blockProps}
        />
      ))}
    </div>
  )
}

export { Tracker, type TrackerBlockProps, type TrackerProps }
