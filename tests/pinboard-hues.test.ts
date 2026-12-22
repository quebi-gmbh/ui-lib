/**
 * The pinboard's two hue pairings, checked from the theme.
 *
 * A workspace's rows are told apart by hue, and both pairings are text:
 *
 * - the **head** of a group is the hue's ink as a ground with the page colour
 *   on it (`bg-quebi-<hue>-ink text-quebi-bg`);
 * - an **entry** is the ink on the hue's 10% tint (`bg-quebi-<hue>/10
 *   text-quebi-<hue>-ink`), on the page or — in the directory — on `elevated`.
 *
 * Both have to clear 4.5:1 in both themes. The mark itself (`--q-<hue>`) would
 * not do as the head's ground: it is a graphic, held to 3:1, and amber with
 * the page colour on it is well under 4.5 — which is why the head is the ink.
 * The active ring and the dashed outline are the mark, as graphics, at 3:1.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, test } from "bun:test"
import { pinHueStyles } from "../src/components/pinboard"
import { pinHues } from "../src/lib/pinboard"

const THEME = readFileSync(join(import.meta.dir, "..", "src", "quebi-theme.css"), "utf8")

function themeValues(selector: string): Map<string, string> {
  const start = THEME.indexOf(selector)
  expect(start, `${selector} is not in quebi-theme.css`).toBeGreaterThan(-1)
  const block = THEME.slice(start, THEME.indexOf("\n}", start))
  const values = new Map<string, string>()
  for (const [, name, hex] of block.matchAll(/--q-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) {
    values.set(name, hex.toLowerCase())
  }
  return values
}

const THEMES = [
  ["daylight", themeValues(":root,\n.light {")],
  ["cinematic", themeValues(".dark {")],
] as const

type Rgb = [number, number, number]
const rgb = (hex: string): Rgb =>
  [0, 2, 4].map((i) => Number.parseInt(hex.slice(1 + i, 3 + i), 16)) as Rgb
const over = (top: Rgb, ground: Rgb, alpha: number): Rgb =>
  top.map((v, i) => v * alpha + ground[i] * (1 - alpha)) as Rgb
function luminance(color: Rgb) {
  const [r, g, b] = color.map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: Rgb, b: Rgb) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const get = (values: Map<string, string>, token: string): Rgb => {
  const value = values.get(token)
  expect(value, `--q-${token} is not declared`).toBeString()
  return rgb(value as string)
}

describe("the pinboard hues are the theme's data hues", () => {
  test("one recipe per hue, in the theme's order, drawn from its tokens", () => {
    expect(Object.keys(pinHueStyles)).toEqual([...pinHues])
    for (const hue of pinHues) {
      expect(pinHueStyles[hue]).toEqual({
        head: `bg-quebi-${hue}-ink text-quebi-bg`,
        entry: `bg-quebi-${hue}/10 text-quebi-${hue}-ink`,
        ring: `ring-quebi-${hue}`,
        outline: `outline-quebi-${hue}`,
        mark: `bg-quebi-${hue}`,
      })
    }
  })
})

describe("every pairing clears its contrast, in both themes", () => {
  for (const [name, values] of THEMES) {
    test(`${name}: the page colour on a head's ink is at least 4.5:1`, () => {
      const misses = pinHues
        .map((hue) => [hue, contrast(get(values, "bg"), get(values, `${hue}-ink`))] as const)
        .filter(([, ratio]) => ratio < 4.5)
        .map(([hue, ratio]) => `${hue}: ${ratio.toFixed(2)}:1`)
      expect(misses).toEqual([])
    })

    test(`${name}: the ink on an entry's tint is at least 4.5:1, on the page and on elevated`, () => {
      const misses: string[] = []
      for (const hue of pinHues) {
        for (const ground of ["bg", "elevated"]) {
          const tint = over(get(values, hue), get(values, ground), 0.1)
          const ratio = contrast(get(values, `${hue}-ink`), tint)
          if (ratio < 4.5) misses.push(`${hue} on ${ground}: ${ratio.toFixed(2)}:1`)
        }
      }
      expect(misses).toEqual([])
    })

    test(`${name}: the active ring's mark is at least 3:1 against the page`, () => {
      const misses = pinHues
        .map((hue) => [hue, contrast(get(values, hue), get(values, "bg"))] as const)
        .filter(([, ratio]) => ratio < 3)
        .map(([hue, ratio]) => `${hue}: ${ratio.toFixed(2)}:1`)
      expect(misses).toEqual([])
    })
  }
})
