import type { ComponentMeta } from "./types"

export const radialBarChartMeta: ComponentMeta = {
  slug: "radial-bar-chart",
  name: "Radial Bar Chart",
  description:
    "Bars drawn around a circle on the quebi Chart wrapper — concentric rings, a stacked ring, or a gauge with a fixed angular scale and a value in the middle. Numbers (labels and tooltip) are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "radial", "gauge", "progress", "polar", "recharts", "data", "visualization"],
}
