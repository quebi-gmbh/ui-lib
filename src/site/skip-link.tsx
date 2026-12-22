import { Link } from "@/components/link"

/** The id `<main>` carries in `root.tsx`, and the skip link's target. */
export const MAIN_ID = "content"

/**
 * Marks the page's own content inside `<main>` when `<main>` also holds a
 * section sidebar (components, rules): focus goes there, so the next Tab is the
 * page and not the sidebar's search field and its 180 links. The element needs
 * `tabIndex={-1}`.
 */
export const SKIP_TARGET = { "data-skip-target": "" } as const

/**
 * "Skip to content": the first focusable element on every page.
 *
 * Without it a keyboard reader tabs through the logo, the header links, the
 * theme toggle, the sidebar search and every sidebar link — about 180 stops on
 * a component page — before reaching the thing they opened the page for.
 *
 * Visually hidden until it takes focus, then pinned over the header's start
 * edge; the state is CSS (`focus:`), not React, so the link renders the same
 * markup on the server and the client and nothing re-renders when it shows.
 * It is the library's `Link`, so it carries the library's focus ring.
 *
 * The click moves focus itself rather than leaving it to the fragment, for the
 * reason `TableOfContents` does: a same-document `#content` is a history entry
 * the router sees as a navigation, and whether a browser also moves *focus* to
 * a `tabIndex={-1}` target varies — the point of the link is that the next Tab
 * starts inside the page. A modified click is left to the browser.
 */
export function SkipLink() {
  return (
    <Link
      href={`#${MAIN_ID}`}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return
        }
        const main = document.getElementById(MAIN_ID)
        if (!main) return
        const target = main.querySelector<HTMLElement>("[data-skip-target]") ?? main
        event.preventDefault()
        target.focus({ preventScroll: true })
        target.scrollIntoView?.({ block: "start" })
      }}
      className="sr-only bg-quebi-bg px-4 py-2 font-display text-quebi-nav no-underline focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-60 focus:border focus:border-quebi-hairline"
    >
      Skip to content
    </Link>
  )
}
