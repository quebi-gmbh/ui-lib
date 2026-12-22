import type { ComponentMeta } from "./types"

export const areaChartMeta: ComponentMeta = {
  slug: "area-chart",
  name: "Area Chart",
  description:
    "Filled area chart built on the quebi chart wrapper, with an interactive legend, themed tooltip, stacked/percent stacking, and solid (default), gradient or no fills. Values on the axes and in the tooltip are formatted in the locale of the nearest I18nProvider with the Intl defaults (grouping, at most three decimals) unless a valueFormatter is passed. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "area", "recharts", "data", "graph", "visualization"],
}
