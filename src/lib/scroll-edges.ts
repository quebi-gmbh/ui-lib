"use client"

import { useCallback } from "react"

/**
 * A horizontal scroll box that says it scrolls.
 *
 * A box that is wider inside than out, on a phone, looks exactly like a box
 * that has been cut off: the last column of a table ends at the edge mid-word
 * ("CONTRAC"), and nothing tells the reader there is a swipe to make. Desktop
 * browsers draw a scrollbar; touch browsers draw one only while you are already
 * scrolling. So the edge itself has to carry the cue.
 *
 * `useScrollEdges` measures how far the box can still scroll towards each end
 * and writes it to two custom properties on the box, `--scroll-edge-start` and
 * `--scroll-edge-end` (in px), plus `data-scroll-start` / `data-scroll-end`
 * while there is anything that way. `SCROLL_EDGE_FADE` turns the properties
 * into a mask: the edge with more content behind it fades out over at most
 * `--spacing(8)`, and an edge with nothing behind it does not fade at all — so
 * a table that fits looks exactly as it did, and the fade shrinks to nothing as
 * the reader reaches the end rather than switching off with a jump.
 *
 * It is a mask rather than a drawn shadow because a mask works on any ground:
 * the same table sits on the page, on a raised inset and inside a card, and a
 * gradient painted in one of those colours would be a stripe on the others.
 *
 * The values are written straight to the element's style, not through state: a
 * scroll handler that re-renders a ten-thousand-row table on every frame is the
 * wrong price for a cue, and nothing here exists before the browser has laid
 * the box out — so the prerendered HTML and the first client render agree.
 */
export function useScrollEdges<T extends HTMLElement>() {
  return useCallback((element: T | null) => {
    if (!element) return

    let frame = 0
    const update = () => {
      frame = 0
      const range = element.scrollWidth - element.clientWidth
      // `scrollLeft` runs negative in a right-to-left box; the distance from the
      // start is its magnitude either way.
      const start = range > 1 ? Math.min(range, Math.abs(element.scrollLeft)) : 0
      const end = range > 1 ? Math.max(0, range - start) : 0
      element.style.setProperty("--scroll-edge-start", `${start}px`)
      element.style.setProperty("--scroll-edge-end", `${end}px`)
      element.toggleAttribute("data-scroll-start", start > 1)
      element.toggleAttribute("data-scroll-end", end > 1)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    // The box and what is in it: a filter that drops the widest row changes the
    // scroll width without changing the box.
    const resize = new ResizeObserver(schedule)
    resize.observe(element)
    for (const child of Array.from(element.children)) resize.observe(child)
    element.addEventListener("scroll", schedule, { passive: true })
    update()

    return () => {
      resize.disconnect()
      element.removeEventListener("scroll", schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])
}

/**
 * The fade `useScrollEdges` drives: each inline edge fades over at most
 * `--spacing(8)`, and over less when less is left to scroll.
 */
export const SCROLL_EDGE_FADE =
  "mask-l-from-[calc(100%-min(--spacing(8),var(--scroll-edge-start,0px)))] mask-r-from-[calc(100%-min(--spacing(8),var(--scroll-edge-end,0px)))]"
