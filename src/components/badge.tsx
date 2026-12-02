import type { VariantProps } from "tailwind-variants"
import { cn, tv } from "@/lib/utils"

/**
 * The design's Tag, per intent: a hairline-edged mark in the subtle ink.
 *
 * `neutral` and `outline` are the plain tag. Every other intent but `ai` is one
 * shape — a token's text value over a 10% wash of the same hue: the three
 * states on the state tokens, `brand` on the signal, and the seven data hues
 * (`info` is blue, `accent` is violet) for a label that names a category. A
 * state says how something is; a hue says which kind it is — do not reach for
 * `success` because a category happens to want green, that is `emerald`.
 * `ai` is the one fill, the slate action.
 *
 * Exported because `iconTileIntents` in `icon-tile.tsx` shares the key set and
 * the three state tints, pinned by `tests/components/icon-tile.test.tsx`.
 */
export const badgeIntents = {
  neutral: "border-quebi-hairline bg-transparent text-quebi-fg-subtle",
  brand: "border-transparent bg-quebi-signal/10 text-quebi-signal",
  accent: "border-transparent bg-quebi-violet/10 text-quebi-violet-ink",
  success: "border-transparent bg-quebi-success/10 text-quebi-success",
  warning: "border-transparent bg-quebi-warn/10 text-quebi-warn",
  danger: "border-transparent bg-quebi-danger/10 text-quebi-danger",
  info: "border-transparent bg-quebi-blue/10 text-quebi-blue-ink",
  ai: "border-transparent bg-quebi-action text-quebi-on-action",
  outline: "border-quebi-hairline bg-transparent text-quebi-fg-subtle",
  // The data hues, for a label that names a *category* rather than a state:
  // a team, a project, a kind. `info` is blue and `accent` is violet.
  blue: "border-transparent bg-quebi-blue/10 text-quebi-blue-ink",
  orange: "border-transparent bg-quebi-orange/10 text-quebi-orange-ink",
  emerald: "border-transparent bg-quebi-emerald/10 text-quebi-emerald-ink",
  amber: "border-transparent bg-quebi-amber/10 text-quebi-amber-ink",
  pink: "border-transparent bg-quebi-pink/10 text-quebi-pink-ink",
  violet: "border-transparent bg-quebi-violet/10 text-quebi-violet-ink",
  rose: "border-transparent bg-quebi-rose/10 text-quebi-rose-ink",
}

/**
 * Badge — quebi design system
 *
 * The Tag: mono uppercase at the label size (`text-quebi-label`) in a 1px
 * box at the mark radius. The border is always present (transparent on the
 * filled intents) so every badge in a row is the same size.
 *
 * Intents: neutral (default), brand, accent, success, warning, danger, info,
 * ai, outline — and the seven data hues (blue, orange, emerald, amber, pink,
 * violet, rose) for a label that names a category. A hue is a 10% tint under
 * the hue's ink value, the same shape as a state. A badge with no text, holding only an icon, is an `IconTile`.
 */
export const badgeStyles = tv({
  base: [
    "inline-flex items-center gap-1.5",
    "font-mono text-quebi-label uppercase whitespace-nowrap",
    "rounded-(--q-radius-mark) border px-1.5 py-0.5",
  ],
  variants: {
    intent: badgeIntents,
  },
  defaultVariants: {
    intent: "neutral",
  },
})

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeStyles> {}

export function Badge({ intent, className, children, ...props }: BadgeProps) {
  return (
    <span {...props} className={cn(badgeStyles({ intent }), className)}>
      {children}
    </span>
  )
}

/**
 * Prepends a 6px dot — use for live-state indicators ("live", "draft",
 * "overdue"). The dot inherits the badge's text colour.
 */
export function BadgeDot() {
  return <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
}
