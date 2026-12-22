import type { ComponentMeta } from "./types"

export const lineChartMeta: ComponentMeta = {
  slug: "line-chart",
  name: "Line Chart",
  description:
    "A config-driven line chart on the quebi Chart wrapper, rendering one series per config key, each in the next hue of the palette, with styled axes, grid, tooltip, and an interactive legend. Values on the axes and in the tooltip are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "line", "recharts", "data", "graph", "visualization"],
}
