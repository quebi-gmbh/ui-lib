import { Fragment } from "react"
import { TableOfContents, type TableOfContentsItem } from "@/components/table-of-contents"

/**
 * The "on this page" rail beside a long page — `/components/:slug` and
 * `/rules/:slug` — and the heading ids it points at.
 *
 * **The items are loader data, not a DOM read.** Each route's loader returns
 * `contents`, built from the same records the page renders its headings from
 * (`metaRegistry`, `rulesRegistry`, the example titles), so the rail is in the
 * prerendered HTML and paints with the frame. `useTableOfContents` would have
 * nothing until after mount, and on a component page most of the headings sit
 * inside lazy chunks that have not arrived yet. The price is that a heading and
 * its item are written in two places; both take their id from the helpers
 * below, and `tests/on-this-page.test.tsx` renders every rule page and a set of
 * component pages and checks that each item finds its heading and each
 * anchored heading has its item.
 *
 * **The scroll-spy state is the rail's own.** `TableOfContents` keeps the
 * current heading in its own state, and nothing here lifts it: the rail is a
 * sibling of the page content, so a scroll re-renders the rail and nothing
 * else. Hoisting it — into this wrapper, the route, or the layout above
 * `<Outlet />` — would re-render the page's Suspense boundaries while they are
 * still dehydrated, and React paints their fallbacks over the prerendered
 * content (`tests/hydration-boundaries.test.tsx`).
 *
 * **The reading line is the rail's top.** Headings carry `ANCHOR`, a
 * `scroll-margin-top` of `--quebi-rail-top` (declared in `root.tsx` to clear
 * the sticky header), so a heading jumped to lands exactly where the rail is
 * pinned — and that is the same 96px the rail's scroll-spy reads from.
 *
 * Shown from `xl` up. Below that the page already shares its width with the
 * section sidebar, and a third column would squeeze the gallery; the rail is
 * still in the HTML for a reader that does not use the layout, and the route
 * puts `OnThisPageCompact` under its header for the reader who does.
 */
export function OnThisPage({
  contents,
  children,
}: {
  contents: PageSection[]
  children: React.ReactNode
}) {
  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-10">
      <div className="min-w-0 max-w-full">{children}</div>
      <aside data-slot="on-this-page" className="hidden xl:block">
        <TableOfContents
          items={withBreakableTitles(contents)}
          label="on this page"
          className="sticky top-(--quebi-rail-top) max-h-[calc(100dvh-var(--quebi-rail-top)-1.5rem)] overflow-y-auto overflow-x-hidden overscroll-contain"
        />
      </aside>
    </div>
  )
}

/**
 * The same list, below `xl`, where the rail is not drawn: a collapsed
 * disclosure under the page header — on a phone, the only way to reach the
 * twelfth example without scrolling past the other eleven.
 *
 * It is `TableOfContents`' own `collapsible` mode rather than a Disclosure
 * around a rail, because that mode is the one that keeps the list in the DOM
 * while it is folded (`hidden`, not unmounted): the prerendered HTML holds
 * every link either way, and the first client render — closed, from
 * `defaultExpanded={false}` — is the markup the prerender wrote. Nothing reads
 * the viewport; the breakpoint is a class.
 *
 * Not sticky, and its scroll-spy state is its own, for the same reason as the
 * rail's: it sits inside the route's content, below every boundary it could
 * otherwise re-render. A different `data-slot` from the rail's keeps "the
 * page's rail" one element for anything that looks it up.
 */
export function OnThisPageCompact({ contents }: { contents: PageSection[] }) {
  return (
    <div
      data-slot="on-this-page-compact"
      className="mt-quebi-8 border-quebi-hairline border-y py-2 xl:hidden"
    >
      <TableOfContents
        items={withBreakableTitles(contents)}
        label="on this page"
        collapsible
        defaultExpanded={false}
        followActive={false}
      />
    </div>
  )
}

/**
 * A rail item's title with a line-break opportunity after every `/`.
 *
 * A rule title like `style/noExcessiveLinesPerFile` is one "word" as far as
 * line breaking goes, so in a 13rem column `overflow-wrap` had to cut it
 * wherever the column ran out — "noExcessiveLinesPe / rFile". A `<wbr>` after
 * each slash gives it a better place to break first; `overflow-wrap` is still
 * there for a segment that is too long on its own. The text is unchanged, so
 * the link still reads (and matches its heading) exactly as before.
 */
function breakableTitle(title: string): React.ReactNode {
  if (!title.includes("/")) return title
  const parts = title.split("/")
  return parts.map((part, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the parts of one fixed string, in order; the index is their identity.
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 ? (
        <>
          /<wbr />
        </>
      ) : null}
    </Fragment>
  ))
}

function withBreakableTitles(contents: PageSection[]): TableOfContentsItem[] {
  return contents.map((item) => ({ ...item, title: breakableTitle(item.title) }))
}

/**
 * One entry in the rail. `TableOfContentsItem` with a string title: this
 * crosses the loader boundary, so it has to survive serialization.
 */
export interface PageSection {
  id: string
  title: string
  /** 3 for an h3, nested under the h2 before it. Defaults to 2. */
  level?: number
}

/** What an anchored heading needs so a jump to it clears the sticky header. */
export const ANCHOR = "scroll-mt-(--quebi-rail-top)"

/**
 * A heading id from a title that is not fixed text — an example's, a check's.
 * `prefix` keeps it out of the way of the page's fixed section ids, and the
 * titles in one list are already unique because they are its React keys.
 */
export function headingId(prefix: string, title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return `${prefix}-${slug}`
}
