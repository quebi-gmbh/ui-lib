"use client"

import { Keyboard as KeyboardPrimitive } from "react-aria-components"
import { cn } from "@/lib/utils"

/**
 * Keyboard — quebi design system
 *
 * Renders a keyboard shortcut hint (`<kbd>`) inside menu items, buttons, and
 * tooltips. Mono in the muted ink, so it sits quietly next to the label and
 * still reads at caption size.
 * Shown only where the primary pointer is fine — a mouse or trackpad, which is
 * where a keyboard is — and hidden on a touch screen, where a shortcut is a
 * promise nobody can keep. It used to hide below `lg`, which dropped the hints
 * from a narrow desktop window and was a guess at touch. Inherits state from a
 * `group` parent (hover/focus/disabled).
 */
export function Keyboard({
  className,
  ...props
}: React.ComponentProps<typeof KeyboardPrimitive>) {
  return (
    <KeyboardPrimitive
      data-slot="keyboard"
      className={cn(
        "hidden font-mono text-quebi-caption text-quebi-fg-muted",
        "group-hover:text-quebi-fg group-focus:text-quebi-fg group-disabled:opacity-45",
        "pointer-fine:inline forced-colors:group-focus:text-[HighlightText]",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Kbd — a single keyboard key glyph: a hairline box at the mark radius around
 * mono type.
 *
 * Use inside `Keyboard` (or standalone) to render individual keys.
 */
export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center px-1.5",
        "rounded-(--q-radius-mark) border border-quebi-hairline",
        "font-mono text-quebi-label leading-none tracking-normal text-quebi-fg-muted",
        className,
      )}
      {...props}
    />
  )
}
