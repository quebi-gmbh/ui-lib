import type { ComponentMeta } from "./types"

export const lineChartMeta: ComponentMeta = {
  slug: "line-chart",
  name: "Line Chart",
  description:
    "A config-driven line chart on the quebi Chart wrapper, rendering one series per config key, each in the next hue of the palette, with styled axes, grid, tooltip, and an interactive legend. Requires the recharts package.",
  category: "Charts",
  tags: ["chart", "line", "recharts", "data", "graph", "visualization"],
}
