import type { ComponentMeta } from "./types"

export const barChartMeta: ComponentMeta = {
  slug: "bar-chart",
  name: "Bar Chart",
  description:
    "High-level bar chart wrapper over the Chart primitive supporting grouped, stacked, and percent layouts with the hued series palette and an interactive legend. Values on the axes and in the tooltip are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "bar-chart", "recharts", "data", "graph", "visualization"],
}
