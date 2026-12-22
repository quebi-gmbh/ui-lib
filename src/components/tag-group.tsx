"use client"

import { X } from "lucide-react"
import {
  Button,
  type TagGroupProps,
  type TagListProps,
  type TagProps as TagPrimitiveProps,
  Tag as TagPrimitive,
  TagGroup as TagGroupPrimitive,
  TagList as TagListPrimitive,
  composeRenderProps,
} from "react-aria-components"
import { cn } from "@/lib/utils"

/**
 * TagGroup — quebi design system
 *
 * Built on react-aria-components. Each tag is the design's Tag — a pill on the
 * raised ground in the muted ink, lowercase label — and a selected tag is
 * state, so it takes the `selected` ground, like every other selected item. Removable tags
 * expose a small remove button. `color` on a Tag tints it with a data hue. Focus is the outward ring; disabled dims.
 */
export function TagGroup({ className, ...props }: TagGroupProps) {
  return (
    <TagGroupPrimitive
      data-slot="control"
      className={cn("flex flex-col gap-y-2", className)}
      {...props}
    />
  )
}

export function TagList<T extends object>({ className, ...props }: TagListProps<T>) {
  return (
    <TagListPrimitive
      className={composeRenderProps(className, (className) =>
        cn("flex flex-wrap gap-1.5", className),
      )}
      {...props}
    />
  )
}

/**
 * A tag's hue, resting. Hover deepens the same tint, and selection still wins:
 * a selected tag is state, and state is the `selected` ground whatever the
 * category underneath.
 */
const tagColors = {
  blue: "bg-quebi-blue/10 text-quebi-blue-ink hover:bg-quebi-blue/20 hover:text-quebi-blue-ink",
  orange: "bg-quebi-orange/10 text-quebi-orange-ink hover:bg-quebi-orange/20 hover:text-quebi-orange-ink",
  emerald: "bg-quebi-emerald/10 text-quebi-emerald-ink hover:bg-quebi-emerald/20 hover:text-quebi-emerald-ink",
  amber: "bg-quebi-amber/10 text-quebi-amber-ink hover:bg-quebi-amber/20 hover:text-quebi-amber-ink",
  pink: "bg-quebi-pink/10 text-quebi-pink-ink hover:bg-quebi-pink/20 hover:text-quebi-pink-ink",
  violet: "bg-quebi-violet/10 text-quebi-violet-ink hover:bg-quebi-violet/20 hover:text-quebi-violet-ink",
  rose: "bg-quebi-rose/10 text-quebi-rose-ink hover:bg-quebi-rose/20 hover:text-quebi-rose-ink",
} as const

export type TagColor = keyof typeof tagColors

export interface TagProps extends TagPrimitiveProps {
  /** A data hue, for a tag that names a category (a team, a label, a kind). */
  color?: TagColor
}

export function Tag({ children, className, color, ...props }: TagProps) {
  const textValue = typeof children === "string" ? children : undefined

  return (
    <TagPrimitive
      textValue={textValue}
      data-slot="control"
      className={composeRenderProps(className, (className, { allowsRemoving, isDisabled }) =>
        cn(
          "group inline-flex cursor-default items-center gap-x-1.5 rounded-full px-3 py-1.5 text-quebi-tag",
          "bg-quebi-raised text-quebi-fg-muted",
          "transition-colors duration-150",
          "outline-none focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-2 focus-visible:ring-offset-quebi-bg",
          "hover:bg-quebi-pressed hover:text-quebi-fg",
          color && tagColors[color],
          // The signal edge as well as the ground: the selected tint alone sits
          // too close to the resting raised ground to tell the two apart.
          "data-[selected]:bg-quebi-selected data-[selected]:text-quebi-on-selected data-[selected]:inset-ring data-[selected]:inset-ring-quebi-signal",
          "data-[href]:cursor-pointer",
          allowsRemoving && "pr-1.5",
          isDisabled && "cursor-not-allowed opacity-50",
          className,
        ),
      )}
      {...props}
    >
      {composeRenderProps(children, (children, { allowsRemoving }) => (
        <>
          {children}
          {allowsRemoving && (
            <Button
              slot="remove"
              className={cn(
                "-mr-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
                "text-quebi-fg-subtle outline-none transition-colors duration-150",
                "hover:bg-quebi-bg hover:text-quebi-fg",
                "data-[focus-visible]:ring-2 data-[focus-visible]:ring-quebi-focus data-[focus-visible]:ring-offset-0",
                "group-data-[selected]:text-quebi-on-selected group-data-[selected]:hover:bg-quebi-bg group-data-[selected]:hover:text-quebi-on-selected",
              )}
            >
              <X className="size-3" strokeWidth={2.5} aria-hidden="true" />
            </Button>
          )}
        </>
      ))}
    </TagPrimitive>
  )
}
