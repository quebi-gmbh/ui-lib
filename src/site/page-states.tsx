import { Card } from "@/components/card"
import { Note } from "@/components/note"
import { Skeleton } from "@/components/skeleton"
import { cn } from "@/lib/utils"

/**
 * What a page section shows while it is loading, and what it shows when there
 * is nothing to load. Two different states, two different components — which is
 * the point of the module.
 *
 * The site's loading convention, in three sentences:
 *
 * 1. **The frame is synchronous.** Breadcrumb, eyebrow, title, description,
 *    badges, section headings and static prose come out of `metaRegistry` /
 *    `rulesRegistry`, which are plain data the route already holds. They paint
 *    on the first frame and are never inside a boundary.
 * 2. **One boundary per thing the reader is waiting for**, not one per chunk. A
 *    gallery of fifteen examples is fifteen units; its fallback is fifteen unit
 *    skeletons, so the stack is roughly the height the content will be and the
 *    scroll position does not jump when it arrives.
 * 3. **A fallback is never an empty state.** A pulse means "this is coming". If
 *    it is not coming, say so in words — {@link SourceUnavailable} — because a
 *    skeleton that never resolves is indistinguishable from a slow connection.
 *
 * The shapes live here rather than inline in the route because they are the
 * repo's answer to its own advice: `src/components/skeleton.tsx` says "compose
 * several skeletons to mirror the shape of the eventual content", and the site
 * used to answer that with a single `h-60` bar for a whole gallery. The same
 * compositions are published in `src/registry/skeleton.examples.tsx`, where a
 * consumer copying from `/api/components/skeleton.json` finds them.
 *
 * Nothing here is random. The widths cycle through a fixed list by index,
 * because a `Math.random()` width would draw a different skeleton every time
 * the same section suspends — and in a prerendered page it would bake one set
 * of numbers into the HTML and roll different ones at hydration. Since task
 * #200 the second half is hypothetical: `src/lib/document-shape.ts` makes the
 * build wait for every boundary, so none of these reaches a built file and a
 * fallback here is only ever seen on a client navigation. Determinism is still
 * the rule — a skeleton that changes shape between two visits to the same page
 * reads as movement in the content, not as waiting.
 */

/** Deterministic variety: pick from `values` by index, wrapping. */
const cycle = <T,>(values: readonly T[], index: number) => values[index % values.length] as T

const TITLE_WIDTHS = ["w-40", "w-56", "w-48", "w-64"] as const
const DESCRIPTION_WIDTHS = ["w-3/4", "w-2/3", "w-5/6", "w-1/2"] as const
const BODY_HEIGHTS = ["h-16", "h-24", "h-20"] as const

/**
 * The example card's own waiting state — the box stays, its contents pulse.
 *
 * Used *inside* the Card rather than in place of it: by the time an individual
 * example suspends the gallery chunk has already arrived, so the heading,
 * description and card outline around it are real content and only the rendered
 * component is missing.
 */
export function ExampleBodySkeleton({ index = 0 }: { index?: number }) {
  return <Skeleton soft className={cn("w-full max-w-96", cycle(BODY_HEIGHTS, index))} />
}

/**
 * One unit of the gallery: heading bar, description line, card box — the shape
 * `ExampleList` renders for every entry in a component's examples file.
 */
export function ExampleCardSkeleton({
  index = 0,
  frame = "card",
}: {
  index?: number
  /** The example's own `frame`: no card outline for one drawn on the page. */
  frame?: "card" | "none"
}) {
  return (
    <div>
      <Skeleton className={cn("h-7", cycle(TITLE_WIDTHS, index))} />
      <Skeleton soft className={cn("mt-2 h-4", cycle(DESCRIPTION_WIDTHS, index))} />
      {/* The same frame the real example is rendered into, so the outline does
          not appear, vanish or move when the content lands. */}
      {frame === "none" ? (
        <div className="mt-4">
          <ExampleBodySkeleton index={index} />
        </div>
      ) : (
        <Card className="mt-4 min-h-30 items-center justify-center p-8">
          <ExampleBodySkeleton index={index} />
        </Card>
      )}
    </div>
  )
}

/**
 * The gallery's waiting state: one {@link ExampleCardSkeleton} per example that
 * is coming.
 *
 * `count` is real — the route's loader counts the examples at prerender time
 * and ships the number in the page's data, so this is the shape of the answer
 * rather than a guess at it. Which also means zero is an answer: a gallery with
 * no examples renders nothing, so its fallback renders nothing, rather than
 * promising one card that will never arrive.
 *
 * A fragment, not a wrapper: the units are direct children of the route's
 * `space-y-quebi-8` stack, exactly like the real cards, so the two states space
 * themselves identically.
 */
export function GallerySkeleton({
  count,
  frames,
}: {
  count: number
  /** Each example's `frame`, in order, when the loader knows them. */
  frames?: readonly ("card" | "none")[]
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the index *is* the identity here — these are n indistinguishable placeholders, and nothing reorders them.
        <ExampleCardSkeleton key={index} index={index} frame={frames?.[index]} />
      ))}
    </>
  )
}

/**
 * The "What to use instead" section's waiting state: per alternative, a heading
 * bar, a description line, and the two labelled halves side by side — the shape
 * `AlternativeList` renders. Unframed, like the real thing. Zero renders
 * nothing, for the same reason as {@link GallerySkeleton}.
 */
export function AlternativesSkeleton({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: n indistinguishable placeholders; nothing reorders them.
        <div key={index}>
          <Skeleton className={cn("h-7", cycle(TITLE_WIDTHS, index))} />
          <Skeleton soft className={cn("mt-2 h-4", cycle(DESCRIPTION_WIDTHS, index))} />
          {/* The two eyebrows are static words, so they are real text here too. */}
          {/* min-w-0: a grid item defaults to its content's min width, so a
              table in one half would push the page sideways on a phone. */}
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div className="min-w-0">
              <span className="quebi-eyebrow">instead of</span>
              <div className="mt-3">
                <ExampleBodySkeleton index={index} />
              </div>
            </div>
            <div className="min-w-0">
              <span className="quebi-eyebrow">use</span>
              <div className="mt-3">
                <ExampleBodySkeleton index={index + 1} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

const CODE_LINE_WIDTHS = ["w-3/4", "w-1/2", "w-5/6", "w-2/3", "w-11/12", "w-1/3"] as const
const CODE_INDENTS = ["", "ml-4", "ml-4", "ml-8", "ml-4", ""] as const

/**
 * The baked-source block's waiting state: the code surface with lines in it.
 *
 * The raised ground and the slot are `CodeBlock`'s, so the code surface is
 * there from the first frame and only the source arrives late. The top padding
 * is the Copy row CodeBlock draws above its code.
 */
export function CodeBlockSkeleton({ lines = 12 }: { lines?: number }) {
  return (
    <div data-slot="code-block" className="flex flex-col gap-2.5 bg-quebi-raised px-4 pt-11 pb-4">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          soft
          // biome-ignore lint/suspicious/noArrayIndexKey: placeholder lines have no identity beyond their position.
          key={index}
          className={cn("h-3.5", cycle(CODE_INDENTS, index), cycle(CODE_LINE_WIDTHS, index))}
        />
      ))}
    </div>
  )
}

/**
 * The source block's *empty* state — what a component with no baked source
 * module shows.
 *
 * It used to be `<Skeleton className="h-40" />`, the same shape the boundary
 * above it uses for "still loading", so a component whose source never made it
 * into the build pulsed forever and read exactly like a slow connection.
 */
export function SourceUnavailable({ slug }: { slug: string }) {
  return (
    <Note intent="warning" title="No source for this component yet">
      <p>
        The build did not bake a source module for <strong>{slug}</strong>. Nothing is loading —
        this is the whole answer. The raw file is still served at{" "}
        <code className="font-mono text-quebi-code text-quebi-fg">/api/components/{slug}.tsx</code>.
      </p>
    </Note>
  )
}
