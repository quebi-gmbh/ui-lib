import type { ComponentMeta } from "./types"

export const treemapMeta: ComponentMeta = {
  slug: "treemap",
  name: "Treemap",
  description:
    "Hierarchical data as nested rectangles on the quebi Chart wrapper: every top-level branch takes one palette step and its descendants inherit it. Numbers (labels and tooltip) are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "treemap", "hierarchy", "nested", "recharts", "data", "visualization"],
}
