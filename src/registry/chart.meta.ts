import type { ComponentMeta } from "./types"

export const chartMeta: ComponentMeta = {
  slug: "chart",
  name: "Chart",
  description:
    "Themeable recharts wrapper with styled axes, grid, tooltip, and an interactive legend, using a colour-blind-safe series palette (eight hues in a fixed order, then two neutrals, stepped per theme). Values on the axes and in the tooltip are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "recharts", "data", "graph", "visualization"],
}
