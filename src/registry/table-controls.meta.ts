import type { ComponentMeta } from "./types"

export const tableControlsMeta: ComponentMeta = {
  slug: "table-controls",
  name: "Table Controls",
  description:
    "Everything that sits around a table and is not the table: a toolbar, a debounced search field, a column chooser, a density menu, removable filter chips with saved presets, a per-column filter panel covering all five variants, a pager that is Pagination's centred column, a bulk-action bar that can mean \"every row matching the query\", an unsaved-changes bar, a cell editor, and the bulk editor that applies a few fields to several selected rows inside a Modal — both over one schema and any conform-* control. Each is controlled — a value and a callback, no query of its own — which is what lets Data Table and Server Table share them. The forms are real Conform forms over valibot schemas, so an inverted number range is a field error rather than a query that returns nothing — and the page jump, which is PaginationJump, says how many pages there are rather than showing you an empty table.",
  category: "Display",
  tags: [
    "table",
    "toolbar",
    "filter",
    "pagination",
    "pager",
    "search",
    "conform",
    "chrome",
    "interactive",
  ],
  messages: ["table", "filter", "pagination"],
}
