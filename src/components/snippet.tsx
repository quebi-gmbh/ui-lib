"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { SCROLL_EDGE_FADE, useScrollEdges } from "@/lib/scroll-edges"
import { SteadyWidth } from "@/lib/steady-width"
import { useUiMessages } from "@/lib/messages"
import { cn } from "@/lib/utils"
import { Button } from "react-aria-components"

export interface SnippetProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The command / code to display and copy. */
  text: string
  /** Optional leading prompt symbol, e.g. "$" for a shell command. */
  symbol?: string
  /** Hide the copy button. */
  hideCopy?: boolean
  /**
   * Wrap a command longer than the box onto further lines instead of scrolling
   * it sideways. For a command a reader has to *read* — a URL in it, on a
   * phone — where a faded edge would still hide the half that matters.
   */
  wrap?: boolean
}

/**
 * Snippet — quebi design system
 *
 * A single-line inline code surface (typically a shell command) with a
 * copy-to-clipboard button. An inset area — the raised ground at the control
 * radius, no border — with the command in mono and a quiet copy button at the end.
 *
 * A command longer than the box scrolls sideways under a faded edge. Pass
 * `wrap` where the reader has to see all of it — a command carrying a URL, on
 * a phone — and it breaks onto further lines instead.
 */
export function Snippet({
  text,
  symbol = "$",
  hideCopy = false,
  wrap = false,
  className,
  ...props
}: SnippetProps) {
  const [copied, setCopied] = useState(false)
  const messages = useUiMessages("snippet")
  // A command longer than the box scrolls sideways; the edge with more of it
  // behind it fades, so "bun add @quebi/u" does not read as the whole command.
  const scrollEdges = useScrollEdges<HTMLPreElement>()

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className={cn(
        "group flex w-full gap-3 overflow-hidden rounded-(--q-radius-control) bg-quebi-raised py-2 ps-4 pe-2",
        // A wrapped command keeps the copy button on its first line.
        wrap ? "items-start" : "items-center",
        className,
      )}
      {...props}
    >
      <pre
        ref={scrollEdges}
        className={cn(
          "relative flex min-w-0 flex-1 gap-2 font-mono text-sm leading-relaxed text-quebi-fg",
          wrap
            ? "items-start py-1"
            : cn("relative items-center overflow-x-auto overflow-y-hidden [scrollbar-width:none]", SCROLL_EDGE_FADE),
        )}
      >
        {symbol ? (
          <span aria-hidden="true" className="shrink-0 select-none text-quebi-fg-subtle">
            {symbol}
          </span>
        ) : null}
        {/* Wrapped, a URL breaks anywhere rather than overflowing: it has no
            spaces to break at. */}
        <code className={wrap ? "min-w-0 whitespace-pre-wrap wrap-anywhere" : "whitespace-pre"}>{text}</code>
      </pre>
      {hideCopy ? null : (
        <Button
          onPress={copy}
          aria-label={copied ? messages.copied : messages.copyCommand}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-(--q-radius-mark) px-2.5 py-1.5 text-xs font-medium text-quebi-fg-subtle outline-none transition-colors duration-150 hover:bg-quebi-pressed hover:text-quebi-fg focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-inset"
        >
          {copied ? (
            <Check className="size-3.5" strokeWidth={1.5} />
          ) : (
            <Copy className="size-3.5" strokeWidth={1.5} />
          )}
          {/* Both words are known, so the button is the width of the longer of
              them from the first frame. A control that grows on the press is a
              control that moves out from under the pointer that pressed it —
              and this one shrinks back two seconds later, unprompted. */}
          <SteadyWidth candidates={[messages.copy, messages.copied]}>
            {copied ? messages.copied : messages.copy}
          </SteadyWidth>
        </Button>
      )}
    </div>
  )
}
