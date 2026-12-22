import type { ComponentMeta } from "./types"

export const pieChartMeta: ComponentMeta = {
  slug: "pie-chart",
  name: "Pie Chart",
  description:
    "Pie and donut chart built on the quebi chart wrapper and recharts, with segments in the series palette, a legend naming each one, and an optional centred total with a caption. Numbers (labels and tooltip) are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "pie", "donut", "recharts", "data", "visualization"],
}
