/**
 * The data hues and the chart ring in the theme contract (task #253).
 *
 * Before they were tokens, an imported design system changed the grounds and
 * the inks and left the charts, the calendar slots, the category badges and
 * the commit lanes painting quebi's default hues on top of them. These tests
 * hold the three halves of the fix: every hue, ink, tint and chart slot the
 * theme declares is a token (so the /theme page lists it and a file can name
 * it), a missing one is derived by the rule `theme-tokens-data.ts` argues, and
 * the derived ones keep the promises `tests/data-hues.test.ts` makes about
 * quebi's own — a mark clears 3:1 on the page, an ink 4.5:1 on every ground it
 * is read on — on a ground they were not drawn for.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, test } from "bun:test"
import { checks, defaultOf, defaultValues, generateCss, importTheme, TOKENS } from "../src/site/theme-import"
import { DATA_HUES } from "../src/site/theme-tokens-data"

const THEME_CSS = readFileSync(join(import.meta.dir, "..", "src", "quebi-theme.css"), "utf8")

/** quebi's own grounds and inks, as a design file would name them. */
const QUEBI_GROUNDS = {
  light: { "app-bg": "#ffffff", "app-surface": "#f3f4f6", "bg-elevated": "#ffffff", "app-text": "#030712" },
  dark: { "app-bg": "#111827", "app-surface": "#182131", "bg-elevated": "#111827", "app-text": "#f9fafb" },
}

describe("the data hues and the chart ring are in the contract", () => {
  const declaredIn = (selector: string) => {
    const start = THEME_CSS.indexOf(selector)
    const block = THEME_CSS.slice(start, THEME_CSS.indexOf("\n}", start))
    return [...block.matchAll(/^\s*(--q-(?:chart-\d+|hue-tint(?:-hover)?|[a-z]+(?:-ink)?)):/gm)]
      .map((m) => m[1])
      .filter((name) => /chart|hue-tint/.test(name) || DATA_HUES.some((h) => name === `--q-${h}` || name === `--q-${h}-ink`))
  }

  test("every hue, ink, tint and chart slot the theme declares is a token, per theme", () => {
    const targets = TOKENS.filter((t) => t.group === "data" || t.group === "chart")
    for (const selector of [":root,\n.light {", ".dark {"]) {
      expect(targets.map((t) => t.target).sort()).toEqual(declaredIn(selector).sort())
    }
    expect(targets.every((t) => t.perTheme)).toBe(true)
    expect(targets).toHaveLength(DATA_HUES.length * 2 + 2 + 10)
  })
})

describe("an imported design system restyles the hues and the charts", () => {
  test("a file that names them sets them, and the stylesheet carries them", () => {
    const result = importTheme({
      light: { bg: "#ffffff", text: "#030712", "color-blue": "#0050d0", "ds-purple-text": "#5b21b6", "chart-1": "#0f766e" },
    })
    expect(result.origins.light.blue).toEqual({ kind: "found", property: "color-blue" })
    expect(result.origins.light["violet-ink"]).toEqual({ kind: "found", property: "ds-purple-text" })
    expect(result.origins.light["chart-1"]).toEqual({ kind: "found", property: "chart-1" })
    const css = generateCss(result.values, [], "x")
    expect(css).toContain("--q-blue: #0050d0;")
    expect(css).toContain("--q-violet-ink: #5b21b6;")
    expect(css).toContain("--q-chart-1: #0f766e;")
    expect(css).toContain("--q-hue-tint: 14%;")
  })

  test("on quebi's own grounds a missing hue is quebi's, unchanged", () => {
    const result = importTheme(QUEBI_GROUNDS)
    for (const spec of TOKENS.filter((t) => t.group === "data" || t.group === "chart")) {
      expect([spec.key, result.values.light[spec.key]]).toEqual([spec.key, defaultOf(spec, "light")])
      expect([spec.key, result.values.dark?.[spec.key]]).toEqual([spec.key, defaultOf(spec, "dark")])
    }
  })

  test("a dark ground in a file with only one theme gets Cinematic's hues, not Daylight's", () => {
    const result = importTheme({ light: { bg: "#0b1020", text: "#f8fafc" } })
    expect(result.values.light.blue).toBe(defaultOf(TOKENS.find((t) => t.key === "blue") as never, "dark"))
    expect(result.values.light["chart-7"]).toBe("#9085e9")
    // The state colours have no fallback, so only the hues are this test's business.
    const hueChecks = checks(result.values).filter((c) => DATA_HUES.some((h) => c.label.startsWith(h)))
    expect(hueChecks.filter((c) => !c.pass)).toEqual([])
  })

  test("a ground that would break the promises moves the derived hues until they hold", () => {
    // A mid-grey page: Daylight's marks and inks were drawn for white.
    const ground = { bg: "#c4c4c4", text: "#000000" }
    const untouched = defaultValues()
    untouched.light = { ...untouched.light, bg: ground.bg, fg: ground.text, raised: "#b8b8b8", elevated: "#c4c4c4" }
    untouched.dark = undefined
    const broken = checks(untouched).filter((c) => !c.pass && DATA_HUES.some((h) => c.label.startsWith(h)))
    expect(broken.length).toBeGreaterThan(0)

    const result = importTheme({ light: ground })
    const hueChecks = checks(result.values).filter((c) => DATA_HUES.some((h) => c.label.startsWith(h)))
    expect(hueChecks).toHaveLength(DATA_HUES.length * 2)
    expect(hueChecks.filter((c) => !c.pass)).toEqual([])
    expect(result.origins.light["amber-ink"]?.kind).toBe("derived")
  })

  test("the checks name a hue whose ink is not text", () => {
    const values = defaultValues()
    values.light["amber-ink"] = "#fcd34d"
    const failing = checks(values).filter((c) => !c.pass)
    expect(failing.map((c) => `${c.theme} ${c.label}`)).toEqual(["light amber-ink on bg, raised, elevated and its tint"])
  })
})

