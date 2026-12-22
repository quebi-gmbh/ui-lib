import type { ChartConfig } from "@/components/chart"
import { SunburstChart, type SunburstDatum } from "@/components/sunburst-chart"
import type { ComponentExample } from "./types"

// NOTE: these examples require the `recharts` npm package to be installed.

// Recharts wants one root node, and reads the root's own value as the full
// sweep of the circle — so the root carries the total of its children.
const traffic: SunburstDatum = {
  name: "All traffic",
  value: 1000,
  children: [
    {
      name: "Direct",
      value: 400,
      children: [
        { name: "Bookmarks", value: 240 },
        { name: "Typed", value: 160 },
      ],
    },
    {
      name: "Search",
      value: 360,
      children: [
        { name: "Organic", value: 250 },
        { name: "Paid", value: 110 },
      ],
    },
    {
      name: "Referral",
      value: 240,
      children: [
        { name: "Social", value: 140 },
        { name: "Partners", value: 100 },
      ],
    },
  ],
}

const emptyConfig: ChartConfig = {}

// One branch in a hue and the other two in the ring's neutrals: the way to point
// at a branch, rather than to tell three of them apart.
const emphasisConfig: ChartConfig = {
  Direct: { label: "Direct", color: "chart-9" },
  Search: { label: "Search", color: "chart-2" },
  Referral: { label: "Referral", color: "chart-10" },
}

export const sunburstChartExamples: ComponentExample[] = [
  {
    title: "Default",
    description:
      "The inner ring is the top-level branches; each ring outwards is one level deeper, in the branch's own shade.",
    render: () => (
      <SunburstChart config={emptyConfig} data={traffic} containerHeight={320} />
    ),
  },
  {
    title: "Branch colours from the config",
    description:
      "A `config` entry named after a branch sets that branch's colour, and its descendants inherit it. Here Search keeps a hue and the other two branches take the ring's neutrals, `chart-9` and `chart-10` — the way to point at one branch rather than tell three apart.",
    render: () => (
      <SunburstChart config={emphasisConfig} data={traffic} containerHeight={320} />
    ),
  },
  {
    title: "Without values",
    description:
      "Recharts prints the value inside each segment rather than the name; the legend names the branches. `hideValues` drops the numbers and leaves each segment's name and value to the tooltip.",
    render: () => (
      <SunburstChart
        config={emptyConfig}
        data={traffic}
        hideValues
        innerRadius={30}
        containerHeight={320}
      />
    ),
  },
  {
    title: "Half circle",
    description:
      "A start and end angle sweep the rings over half an arc instead of a full circle. Recharts centres the rings in the box either way, so a half circle sets its own centre (`chartProps.cy`) at the foot of a box as tall as its rings. (Recharts divides `outerRadius` by the tree's depth counting the root, so two rings fill two thirds of it.)",
    render: () => (
      <SunburstChart
        config={emptyConfig}
        data={traffic}
        startAngle={0}
        endAngle={180}
        innerRadius={30}
        outerRadius={150}
        chartProps={{ cy: 116 }}
        containerHeight={120}
      />
    ),
  },
]
