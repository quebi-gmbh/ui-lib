"use client"

import type { ComponentProps } from "react"
import { Cell, Label, Pie, PieChart as PieChartPrimitive } from "recharts"
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent"
import {
  type BaseChartProps,
  Chart,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  DEFAULT_COLORS,
  getColorValue,
  useChartValueFormatter,
} from "@/components/chart"

/**
 * PieChart — quebi design system
 *
 * A pie / donut chart built on the quebi `Chart` wrapper and recharts. Segment
 * colors come from the chart series palette (the first five hues of the ring)
 * and can be overridden per-segment via the `config` prop. A legend names every
 * segment — a segment's colour alone does not say which row it is — and
 * selecting an entry dims the others. Supports an optional centred total, with
 * a caption saying what it totals, in the `donut` variant.
 *
 * Requires the `recharts` npm package as a peer dependency.
 */

function sumNumericArray(arr: number[]): number {
  return arr.reduce((sum, num) => sum + num, 0)
}

function calculateDefaultLabel(data: Record<string, unknown>[], valueKey: string): number {
  return sumNumericArray(data.map((dataPoint) => dataPoint[valueKey] as number))
}

function parseLabelInput(
  labelInput: string | undefined,
  valueFormatter: (value: number) => string,
  data: Record<string, unknown>[],
  valueKey: string,
): string {
  return labelInput || valueFormatter(calculateDefaultLabel(data, valueKey))
}

interface PieChartProps<TValue extends ValueType, TName extends NameType>
  extends Omit<
    BaseChartProps<TValue, TName>,
    "hideGridLines" | "hideXAxis" | "hideYAxis" | "xAxisProps" | "yAxisProps" | "displayEdgeLabelsOnly"
  > {
  variant?: "pie" | "donut"
  /** The field of each row that names its segment. Defaults to `name`. */
  nameKey?: string

  chartProps?: Omit<ComponentProps<typeof PieChartPrimitive>, "data" | "stackOffset">

  /** The donut's centre figure. Defaults to the sum of `dataKey`, formatted. */
  label?: string
  /** Show the centre figure (`donut` only). */
  showLabel?: boolean
  /**
   * A line under the centre figure saying what it counts — "Visitors", "Total".
   * A bare number in the middle of a ring is a value of no segment at all.
   */
  labelCaption?: string
  pieProps?: Omit<ComponentProps<typeof Pie>, "data" | "dataKey" | "name">
}

const PieChart = <TValue extends ValueType, TName extends NameType>({
  data = [],
  dataKey,
  colors = DEFAULT_COLORS,
  config,
  children,
  label,
  showLabel,
  labelCaption,

  // Components
  tooltip = true,
  tooltipProps,

  legend = true,
  legendProps,

  variant = "pie",
  nameKey = "name",

  chartProps,

  valueFormatter: valueFormatterProp,
  pieProps,
  overlays,
  ...props
}: PieChartProps<TValue, TName>) => {
  const defaultValueFormatter = useChartValueFormatter()
  const valueFormatter = valueFormatterProp ?? defaultValueFormatter
  const parsedLabelInput = parseLabelInput(label, valueFormatter, data, dataKey)

  return (
    <Chart config={config} data={data} layout="radial" dataKey={dataKey} {...props}>
      {({ onLegendSelect, selectedLegend }) => (
        <PieChartPrimitive
          data={data}
          onClick={() => {
            onLegendSelect(null)
          }}
          margin={{
            bottom: 0,
            left: 0,
            right: 0,
            top: 0,
          }}
          {...chartProps}
        >
          {!children ? (
            <Pie
              nameKey={nameKey}
              dataKey={dataKey}
              data={data}
              cx={pieProps?.cx ?? "50%"}
              cy={pieProps?.cy ?? "50%"}
              startAngle={pieProps?.startAngle ?? 90}
              endAngle={pieProps?.endAngle ?? -270}
              strokeLinejoin="round"
              innerRadius={variant === "donut" ? "50%" : "0%"}
              isAnimationActive
              {...pieProps}
            >
              {data.map((row, index) => {
                const name = String(row[nameKey] ?? row.code ?? "")
                const dimmed = selectedLegend !== null && selectedLegend !== name
                return (
                  <Cell
                    // biome-ignore lint/suspicious/noArrayIndexKey: stable data array for pie chart segments
                    key={`cell-${index}`}
                    fill={getColorValue(
                      config?.[(row.code || row[nameKey]) as string]?.color ??
                        colors[index % colors.length],
                    )}
                    fillOpacity={dimmed ? 0.2 : 1}
                  />
                )
              })}
              {showLabel && variant === "donut" && (
                <Label
                  position="center"
                  // The centre of the plot rather than of the SVG: with a legend
                  // below the ring, the two are a legend apart. A `center` label
                  // gets the plot's box from recharts, and the ring's default
                  // `cx`/`cy` of 50% is the middle of that same box.
                  content={({ viewBox }) => {
                    const box = (viewBox ?? {}) as Partial<
                      Record<"cx" | "cy" | "x" | "y" | "width" | "height", number>
                    >
                    const cx = box.cx ?? (box.x ?? 0) + (box.width ?? 0) / 2
                    const cy = box.cy ?? (box.y ?? 0) + (box.height ?? 0) / 2
                    return (
                      <text x={cx} y={cy} textAnchor="middle" data-slot="label">
                        <tspan
                          x={cx}
                          dy={labelCaption ? "-0.15em" : "0.35em"}
                          className="fill-quebi-fg font-display font-extralight text-quebi-display-s"
                        >
                          {parsedLabelInput}
                        </tspan>
                        {labelCaption && (
                          <tspan
                            x={cx}
                            dy="1.6em"
                            className="fill-quebi-fg-muted text-quebi-caption"
                          >
                            {labelCaption}
                          </tspan>
                        )}
                      </text>
                    )
                  }}
                />
              )}
            </Pie>
          ) : (
            children
          )}

          {legend && (
            <ChartLegend
              content={
                typeof legend === "boolean" ? <ChartLegendContent nameKey={nameKey} /> : legend
              }
              {...legendProps}
            />
          )}

          {tooltip && (
            <ChartTooltip
              content={
                typeof tooltip === "boolean" ? (
                  <ChartTooltipContent
                    hideLabel
                    labelSeparator={false}
                    nameKey={nameKey}
                    valueFormatter={valueFormatter}
                    accessibilityLayer
                  />
                ) : (
                  tooltip
                )
              }
              {...tooltipProps}
            />
          )}

          {overlays}
        </PieChartPrimitive>
      )}
    </Chart>
  )
}

export type { PieChartProps }
export { PieChart }
