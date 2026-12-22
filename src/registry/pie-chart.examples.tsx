import type { ChartConfig } from "@/components/chart"
import { PieChart } from "@/components/pie-chart"
import type { ComponentExample } from "./types"

// NOTE: these examples require the `recharts` npm package to be installed.

const data = [
  { name: "Chrome", value: 275 },
  { name: "Safari", value: 200 },
  { name: "Firefox", value: 187 },
  { name: "Edge", value: 173 },
  { name: "Other", value: 90 },
]

const config: ChartConfig = {
  Chrome: { label: "Chrome", color: "chart-1" },
  Safari: { label: "Safari", color: "chart-2" },
  Firefox: { label: "Firefox", color: "chart-3" },
  Edge: { label: "Edge", color: "chart-4" },
  Other: { label: "Other", color: "chart-5" },
}

export const pieChartExamples: ComponentExample[] = [
  {
    title: "Pie",
    description: "A pie chart with five segments in the first five hues of the series palette, each named in the legend — click an entry to bring its segment forward.",
    render: () => (
      <PieChart
        config={config}
        data={data}
        dataKey="value"
        nameKey="name"
        containerHeight={280}
      />
    ),
  },
  {
    title: "Donut",
    description: "The donut variant with a hollow center and a tooltip on hover.",
    render: () => (
      <PieChart
        config={config}
        data={data}
        dataKey="value"
        nameKey="name"
        variant="donut"
        containerHeight={280}
      />
    ),
  },
  {
    title: "Donut with total label",
    description: "A donut chart showing the summed total in the centre, with `labelCaption` saying what it totals.",
    render: () => (
      <PieChart
        config={config}
        data={data}
        dataKey="value"
        nameKey="name"
        variant="donut"
        showLabel
        labelCaption="Visitors"
        containerHeight={280}
      />
    ),
  },
]
