import { useEffect, useId, useRef, useState } from "react"
import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react"
import { Button } from "@/components/button"
import { SteadyWidth } from "@/lib/steady-width"
import { cn } from "@/lib/utils"
import { ScrollSurface } from "@/site/scroll-surface"

interface CodeBlockProps {
  /** Pre-highlighted Shiki HTML (from the build-time API). */
  html: string
  /** Raw source, used for the copy button. */
  code: string
  className?: string
}

/**
 * How many lines a block shows before it is capped. The cap is set in `lh`, the
 * block's own line height, so "28 lines" is a property of the source and not of
 * the viewport: whether a block is capped is known from `code` alone, on the
 * server, and the "show all" row is in the prerendered HTML instead of arriving
 * after hydration and pushing everything under it down by a row.
 */
const COLLAPSED_LINES = 28

/**
 * Renders build-time Shiki HTML in a quebi-styled surface with a copy button.
 * No syntax highlighter ships to the browser — the HTML is pre-rendered.
 *
 * The surface is the design's `pre`: square, on the raised ground, no frame.
 * It is a ground rather than a box — no radius, no border — so it is not a
 * Card rebuilt by hand, and a code block inside an example Card does not
 * read as a card in a card. Mono at the code size.
 *
 * **The Copy button has a row of its own.** It used to be absolutely positioned
 * over the top-right corner of the code, which is where the first line of a
 * narrow or single-line block ends — so on a phone, and on every rule page's
 * DON'T/DO blocks, it sat on the code and hid the end of the line (task #238).
 * No amount of padding fixes that for a block that scrolls sideways: the line
 * scrolls under the button. A row above the code is the one place no code can
 * ever be.
 *
 * **A capped block says so.** A block longer than `COLLAPSED_LINES` stops there
 * with a fade over its last lines and a "Show all N lines" row under it, and a
 * block wider than its column fades at the edge the hidden part is behind. The
 * overlay scrollbars hide until hovered and touch devices draw none, so without
 * the fade a capped block reads as one cut off mid-statement. The horizontal
 * cue depends on the column width, so it is measured — after hydration, and as
 * an overlay that takes no layout, so it moves nothing when it arrives.
 */
export function CodeBlock({ html, code, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [edges, setEdges] = useState({ left: false, right: false })
  const frameRef = useRef<HTMLDivElement>(null)
  const surfaceId = useId()

  const lineCount = code.replace(/\n$/, "").split("\n").length
  const capped = lineCount > COLLAPSED_LINES
  const collapsed = capped && !expanded

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Which side of the block has code scrolled out of view. The scrolling element
  // is the ScrollSurface host until OverlayScrollbars attaches and its contents
  // element after, so both are asked and the one that actually overflows wins.
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    const measure = () => {
      const candidates = frame.querySelectorAll<HTMLElement>(
        "[data-overlayscrollbars-initialize], [data-overlayscrollbars-contents]",
      )
      let left = false
      let right = false
      for (const el of Array.from(candidates)) {
        if (el.scrollWidth <= el.clientWidth + 1) continue
        left = el.scrollLeft > 1
        right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
      }
      setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
    }

    measure()
    // Scroll events do not bubble; a capturing listener on the frame hears the
    // scroll of whichever element inside it is the scroller at the time.
    frame.addEventListener("scroll", measure, { capture: true, passive: true })
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    return () => {
      frame.removeEventListener("scroll", measure, { capture: true })
      observer.disconnect()
    }
  }, [])

  return (
    <div data-slot="code-block" className={cn("group flex flex-col bg-quebi-raised", className)}>
      <div className="flex justify-end px-2 pt-2">
        <Button
          intent="ghost"
          size="xs"
          onPress={copy}
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? <Check data-slot="icon" /> : <Copy data-slot="icon" />}
          {/* Reserved for the longer of the two words, so the button does not
              change width on the press and change back two seconds later. */}
          <SteadyWidth candidates={["Copy", "Copied"]}>{copied ? "Copied" : "Copy"}</SteadyWidth>
        </Button>
      </div>
      <div ref={frameRef} className="relative">
        <ScrollSurface
          className={cn(
            "code-block relative px-4 pt-1 pb-4 font-mono text-quebi-code [&_pre]:bg-transparent! [&_pre]:outline-none",
            // 28 lines plus the surface's own vertical padding (pt-1 + pb-4).
            collapsed && "max-h-[calc(28lh+--spacing(5))]",
          )}
        >
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: `html` is Shiki output produced at build time by scripts/generate-api.ts from source in this repo — there is no path by which user input reaches it. */}
          <div id={surfaceId} dangerouslySetInnerHTML={{ __html: html }} />
        </ScrollSurface>
        {collapsed ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-transparent to-quebi-raised"
          />
        ) : null}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 w-8 bg-linear-to-l from-transparent to-quebi-raised transition-opacity duration-150",
            edges.left ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-r from-transparent to-quebi-raised transition-opacity duration-150",
            edges.right ? "opacity-100" : "opacity-0",
          )}
        />
      </div>
      {capped ? (
        <div className="flex justify-center px-2 pb-2">
          <Button
            intent="ghost"
            size="xs"
            aria-expanded={expanded}
            aria-controls={surfaceId}
            onPress={() => setExpanded((open) => !open)}
          >
            {expanded ? <ChevronUp data-slot="icon" /> : <ChevronDown data-slot="icon" />}
            {expanded ? "Show less" : `Show all ${lineCount} lines`}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
