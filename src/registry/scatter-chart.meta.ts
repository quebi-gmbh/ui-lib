import type { ComponentMeta } from "./types"

export const scatterChartMeta: ComponentMeta = {
  slug: "scatter-chart",
  name: "Scatter Chart",
  description:
    "An X/Y scatter plot on the quebi Chart wrapper: one cloud of points or several named ones, with optional Z-axis bubble sizing and error bars. Values on the axes and in the tooltip are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "scatter", "bubble", "recharts", "correlation", "data", "visualization"],
}
