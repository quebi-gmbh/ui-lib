import { cn } from "@/lib/utils"

/**
 * Avatar — quebi design system
 *
 * Renders a user image, falling back to initials in the muted ink on the
 * raised ground. Circular by default — a face is round by nature — or a
 * squarer mark via `isSquare`, at the mark radius (`--q-radius-mark`, square
 * under `.quebi-editorial`). The full size scale runs xs → 9xl, driven by a CSS
 * variable so the image and the initials SVG always track the same box. The
 * edge is a hairline, never a drop shadow. `color` tints the initials fallback
 * with one of the seven data hues.
 */
const avatarColors = {
  blue: "bg-quebi-blue/10 text-quebi-blue-ink outline-transparent",
  orange: "bg-quebi-orange/10 text-quebi-orange-ink outline-transparent",
  emerald: "bg-quebi-emerald/10 text-quebi-emerald-ink outline-transparent",
  amber: "bg-quebi-amber/10 text-quebi-amber-ink outline-transparent",
  pink: "bg-quebi-pink/10 text-quebi-pink-ink outline-transparent",
  violet: "bg-quebi-violet/10 text-quebi-violet-ink outline-transparent",
  rose: "bg-quebi-rose/10 text-quebi-rose-ink outline-transparent",
} as const

/** A data hue for the initials fallback. */
export type AvatarColor = keyof typeof avatarColors

/** The hues in assignment order: `avatarColorNames[index % 7]`, or by a stable key. */
export const avatarColorNames = Object.keys(avatarColors) as AvatarColor[]

export interface AvatarProps {
  src?: string | null
  initials?: string
  /**
   * Tints the initials fallback with a data hue, so a row of people without
   * photos can be told apart. Pick it from something stable about the person
   * (their id), never from their position in the list. An image covers it.
   */
  color?: AvatarColor
  alt?: string
  className?: string
  isSquare?: boolean
  size?:
    | "xs"
    | "sm"
    | "md"
    | "lg"
    | "xl"
    | "2xl"
    | "3xl"
    | "4xl"
    | "5xl"
    | "6xl"
    | "7xl"
    | "8xl"
    | "9xl"
}

export function Avatar({
  src = null,
  isSquare = false,
  size = "md",
  initials,
  color,
  alt = "",
  className,
  ...props
}: AvatarProps & React.ComponentPropsWithoutRef<"span">) {
  return (
    <span
      data-slot="avatar"
      {...props}
      className={cn(
        "inline-grid size-(--avatar-size) shrink-0 select-none align-middle",
        "bg-quebi-raised text-quebi-fg-muted",
        "outline outline-1 -outline-offset-1 outline-quebi-hairline",
        color && avatarColors[color],
        "*:col-start-1 *:row-start-1 *:size-(--avatar-size)",
        size === "xs" && "[--avatar-size:--spacing(5)]",
        size === "sm" && "[--avatar-size:--spacing(6)]",
        size === "md" && "[--avatar-size:--spacing(8)]",
        size === "lg" && "[--avatar-size:--spacing(10)]",
        size === "xl" && "[--avatar-size:--spacing(12)]",
        size === "2xl" && "[--avatar-size:--spacing(14)]",
        size === "3xl" && "[--avatar-size:--spacing(16)]",
        size === "4xl" && "[--avatar-size:--spacing(20)]",
        size === "5xl" && "[--avatar-size:--spacing(24)]",
        size === "6xl" && "[--avatar-size:--spacing(28)]",
        size === "7xl" && "[--avatar-size:--spacing(32)]",
        size === "8xl" && "[--avatar-size:--spacing(36)]",
        size === "9xl" && "[--avatar-size:--spacing(42)]",
        isSquare
          ? "rounded-(--q-radius-mark) *:rounded-(--q-radius-mark)"
          : "rounded-full *:rounded-full",
        className,
      )}
    >
      {initials &&
        (alt ? (
          <svg
            className="size-full select-none fill-current p-[5%] text-[48px] font-medium uppercase"
            viewBox="0 0 100 100"
          >
            <title>{alt}</title>
            <text
              x="50%"
              y="50%"
              alignmentBaseline="middle"
              dominantBaseline="middle"
              textAnchor="middle"
              dy=".125em"
            >
              {initials}
            </text>
          </svg>
        ) : (
          <svg
            className="size-full select-none fill-current p-[5%] text-[48px] font-medium uppercase"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <text
              x="50%"
              y="50%"
              alignmentBaseline="middle"
              dominantBaseline="middle"
              textAnchor="middle"
              dy=".125em"
            >
              {initials}
            </text>
          </svg>
        ))}
      {src && <img className="size-full object-cover object-center" src={src} alt={alt} />}
    </span>
  )
}
