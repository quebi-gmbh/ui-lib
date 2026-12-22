import type { ComponentMeta } from "./types"

export const composedChartMeta: ComponentMeta = {
  slug: "composed-chart",
  name: "Composed Chart",
  description:
    "Bars, lines and areas on one pair of axes, driven by a series list over the quebi Chart wrapper, with an optional second Y axis that appears only when a series asks for it. Values on the axes and in the tooltip are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "composed", "combo", "recharts", "dual-axis", "data", "visualization"],
}
