/**
 * The data hues and the chart ring, held as data.
 *
 * Ink & Paper keeps its chrome grey; identity is the exception, and
 * `src/quebi-theme.css` gives it seven hues, each in two values. This file
 * checks the promises the theme's comment makes about them, from the CSS:
 *
 * 1. **A mark is a graphic.** `--q-<hue>` clears 3:1 on the page in both themes
 *    (WCAG 1.4.11) — it is drawn as a 6px dot and a 2px edge.
 * 2. **An ink is text.** `--q-<hue>-ink` clears 4.5:1 on `bg`, `raised`,
 *    `elevated` and on the 10% tint of its own mark that a Badge, a Tag or an
 *    Avatar paints behind it.
 * 3. **A tinted ground keeps the text tokens legible.** An event block is the
 *    mark at `--q-hue-tint` (`-hover` on hover) over the page, with `fg` /
 *    `fg-muted` / `fg-subtle` on top. The percentages are read from the theme.
 * 4. **The chart ring is hue, then neutral.** Slots 1–8 are chromatic, 9 and 10
 *    are greys, and every slot clears 3:1 in Cinematic. Daylight's three light
 *    hues do not, on purpose — a chart keeps its legend — and that is pinned
 *    too, so nobody "fixes" one into a second brown.
 * 5. **The components draw from these and from nothing else.**
 *
 * What is *not* checkable here is the order's colour-blind separation: that
 * was run through a CVD simulation when the values were chosen (every adjacent
 * pair, both themes), and a change to a value or to the order wants it re-run.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, test } from "bun:test"
import { badgeIntents } from "../src/components/badge"
import { CALENDAR_COLORS } from "../src/components/calendar-shell"
import { iconTileIntents } from "../src/components/icon-tile"
import { calendarColorNames } from "../src/lib/calendar"

const THEME = readFileSync(join(import.meta.dir, "..", "src", "quebi-theme.css"), "utf8")
const HUES = ["blue", "orange", "emerald", "amber", "pink", "violet", "rose"] as const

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

/** One theme's rule, as text — for the declarations that are not a hex. */
const themeBlock = (selector: string) => {
  const start = THEME.indexOf(selector)
  return THEME.slice(start, THEME.indexOf("\n}", start))
}

const THEMES = [
  ["daylight", themeValues(":root,\n.light {"), themeBlock(":root,\n.light {")],
  ["cinematic", themeValues(".dark {"), themeBlock(".dark {")],
] as const

type Rgb = [number, number, number]

const rgb = (hex: string): Rgb => [0, 2, 4].map((i) => Number.parseInt(hex.slice(1 + i, 3 + i), 16)) as Rgb

/** `top` at `alpha` over an opaque `ground` — a tint, as the browser composites it in sRGB. */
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

/** How far a colour is from grey: the spread of its channels, 0–255. */
const spread = (color: Rgb) => Math.max(...color) - Math.min(...color)

const get = (values: Map<string, string>, token: string): Rgb => {
  const v = values.get(token)
  expect(v, `--q-${token} is not declared`).toBeString()
  return rgb(v as string)
}

describe("every data hue is declared, in both themes and as a utility", () => {
  for (const hue of HUES) {
    test(hue, () => {
      for (const [, values] of THEMES) {
        get(values, hue)
        get(values, `${hue}-ink`)
      }
      expect(THEME).toContain(`--color-quebi-${hue}:`)
      expect(THEME).toContain(`--color-quebi-${hue}-ink:`)
    })
  }
})

describe("the contrast promises hold", () => {
  for (const [name, values, block] of THEMES) {
    test(`${name}: every mark clears 3:1 on the page`, () => {
      const misses = HUES.map((hue) => [hue, contrast(get(values, hue), get(values, "bg"))] as const)
        .filter(([, ratio]) => ratio < 3)
        .map(([hue, ratio]) => `${hue}: ${ratio.toFixed(2)}:1`)
      expect(misses).toEqual([])
    })

    test(`${name}: every ink is text — 4.5:1 on bg, raised, elevated and its own 10% tint`, () => {
      const misses: string[] = []
      for (const hue of HUES) {
        const ink = get(values, `${hue}-ink`)
        for (const ground of ["bg", "raised", "elevated"]) {
          const g = get(values, ground)
          for (const [label, surface] of [
            [ground, g],
            [`${ground}+tint`, over(get(values, hue), g, 0.1)],
          ] as const) {
            const ratio = contrast(ink, surface)
            if (ratio < 4.5) misses.push(`${hue}-ink on ${label}: ${ratio.toFixed(2)}:1`)
          }
        }
      }
      expect(misses).toEqual([])
    })

    test(`${name}: the text tokens hold 4.5:1 on an event block, resting and hovered`, () => {
      const misses: string[] = []
      const percent = (token: string) => {
        const match = new RegExp(`--q-${token}:\\s*(\\d+)%`).exec(block)
        expect(match, `--q-${token} is not declared`).not.toBeNull()
        return Number(match?.[1]) / 100
      }
      const rest = percent("hue-tint")
      for (const hue of HUES) {
        for (const alpha of [rest, percent("hue-tint-hover")]) {
          const ground = over(get(values, hue), get(values, "bg"), alpha)
          for (const text of ["fg", "fg-muted", "fg-subtle"]) {
            const ratio = contrast(get(values, text), ground)
            // `fg-subtle` is not drawn on a hovered block; the resting one is the promise.
            if (ratio < 4.5 && !(text === "fg-subtle" && alpha > rest)) {
              misses.push(`${text} on ${hue} ${Math.round(alpha * 100)}%: ${ratio.toFixed(2)}:1`)
            }
          }
        }
      }
      expect(misses).toEqual([])
    })
  }
})

describe("the chart ring is eight hues and two neutrals", () => {
  const slots = Array.from({ length: 10 }, (_, i) => `chart-${i + 1}`)

  for (const [name, values] of THEMES) {
    test(`${name}: slots 1–8 are chromatic, 9 and 10 are grey`, () => {
      expect(slots.map((slot) => spread(get(values, slot)) > 60)).toEqual([
        ...Array.from({ length: 8 }, () => true),
        false,
        false,
      ])
    })

    test(`${name}: no two slots share a value`, () => {
      expect(new Set(slots.map((slot) => values.get(slot))).size).toBe(10)
    })
  }

  test("cinematic: every slot clears 3:1 on the page", () => {
    const [, values] = THEMES[1]
    for (const slot of slots) {
      expect([slot, contrast(get(values, slot), get(values, "bg")) >= 3]).toEqual([slot, true])
    }
  })

  test("daylight: three hues sit under 3:1, which is why a chart keeps its legend", () => {
    const [, values] = THEMES[0]
    const under = slots.filter((slot) => contrast(get(values, slot), get(values, "bg")) < 3)
    expect(under).toEqual(["chart-3", "chart-4", "chart-5"])
  })
})

describe("the components draw from the tokens", () => {
  test("the calendar's slots are the seven hues and ink, in the theme's order", () => {
    expect(calendarColorNames.filter((name) => name !== "brand")).toEqual([...HUES])
    expect(Object.keys(CALENDAR_COLORS).sort()).toEqual([...calendarColorNames].sort())
  })

  test.each([...HUES])("Badge and IconTile take %s as an intent: a 10%% tint under the ink", (hue) => {
    const expected = `border-transparent bg-quebi-${hue}/10 text-quebi-${hue}-ink`
    expect(badgeIntents[hue]).toBe(expected)
    expect(iconTileIntents[hue]).toBe(expected)
  })

  test("info is blue, accent is violet and brand is the signal — none of them is neutral any more", () => {
    expect(badgeIntents.info).toBe(badgeIntents.blue)
    expect(badgeIntents.accent).toBe(badgeIntents.violet)
    expect(badgeIntents.brand).toContain("text-quebi-signal")
    expect(new Set([badgeIntents.neutral, badgeIntents.info, badgeIntents.accent, badgeIntents.brand]).size).toBe(4)
  })
})
