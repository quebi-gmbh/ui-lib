import { BarList } from "@/components/bar-list"
import { useFormatNumber } from "@/components/formatted-number"
import type { ComponentExample } from "./types"

const pages = [
  { name: "/home", value: 8420 },
  { name: "/pricing", value: 5310 },
  { name: "/docs", value: 4180 },
  { name: "/blog", value: 2240 },
  { name: "/changelog", value: 980 },
]

/**
 * `valueFormatter` is a string context, so the number goes through the library's
 * formatter in the locale the page already uses — `useFormatNumber` reads it
 * from the nearest I18nProvider, the same one the default column reads.
 */
const Views = () => {
  const format = useFormatNumber()
  return (
    <BarList
      data={pages}
      valueFormatter={(value) => `${format(value)} views`}
      className="w-full max-w-md"
    />
  )
}

export const barListExamples: ComponentExample[] = [
  {
    title: "Default",
    description:
      "Each bar's width is scaled to the largest value. The value column is grouped in the nearest I18nProvider's locale.",
    render: () => <BarList data={pages} className="w-full max-w-md" />,
  },
  {
    title: "Formatted values",
    description:
      "Pass valueFormatter to render the value column however you like. It returns a string, so the number goes through `useFormatNumber()` rather than `toLocaleString()`.",
    render: () => <Views />,
  },
  {
    title: "Clickable rows",
    description: "Provide onValueChange to make rows interactive — the bar brightens on hover.",
    render: () => (
      <BarList
        data={pages.slice(0, 4)}
        onValueChange={() => {}}
        className="w-full max-w-md"
      />
    ),
  },
  {
    title: "Linked names",
    description: "Rows with an href render the name as a sibling Link that opens in a new tab.",
    render: () => (
      <BarList
        data={[
          { name: "react-aria-components", href: "https://react-spectrum.adobe.com", value: 1240 },
          { name: "tailwind-variants", href: "https://www.tailwind-variants.org", value: 860 },
          { name: "tailwind-merge", href: "https://github.com/dcastil/tailwind-merge", value: 540 },
        ]}
        className="w-full max-w-md"
      />
    ),
  },
  {
    title: "Ascending order",
    render: () => (
      <BarList
        data={pages}
        sortOrder="ascending"
        className="w-full max-w-md"
      />
    ),
  },
]
