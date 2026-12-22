import type { ComponentMeta } from "./types"

export const radarChartMeta: ComponentMeta = {
  slug: "radar-chart",
  name: "Radar Chart",
  description:
    "A polar radar (spider) chart on the quebi Chart wrapper, overlaying one themed polygon per config key across a shared set of axes. Values on the axes and in the tooltip are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "radar", "spider", "polar", "recharts", "data", "visualization"],
}
