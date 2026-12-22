/**
 * A registered hidden `<fieldset>` must not widen the page.
 *
 * `ConformDateRangePicker`, `ConformRangeCalendar` and `ConformWeekPicker`
 * submit their value through a `<BaseControl type="fieldset">` hidden by
 * `sr-only`. On a fieldset, `sr-only`'s 1px width loses to the UA's
 * `min-inline-size: min-content`: the box grows to the width of the inputs
 * inside it and, absolutely positioned at the end of the field, ran 500px+ past
 * a 390px viewport on all three pages (task #245). The cure is one class,
 * `min-w-0`, carried by `registeredFieldsetClass` in `field.tsx`.
 *
 * **Why a source scan.** happy-dom does no layout, so a rendering test would
 * report a 0px box with or without the fix. What can be checked without a
 * browser is that every registered fieldset uses the shared class, and that the
 * class still holds both halves.
 */
import { describe, expect, test } from "bun:test"
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { registeredFieldsetClass } from "@/components/field"

const componentsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "components")

/** Every `<BaseControl … />` element whose props include `type="fieldset"`. */
function registeredFieldsets(): Array<{ file: string; element: string }> {
  const out: Array<{ file: string; element: string }> = []
  for (const file of readdirSync(componentsDir)) {
    if (!file.endsWith(".tsx")) continue
    const source = readFileSync(join(componentsDir, file), "utf8")
    // Anchored to the start of a line, so a mention in a comment is not an element.
    for (const match of source.matchAll(/^\s*<BaseControl\b[\s\S]*?\/>/gm)) {
      if (/type="fieldset"/.test(match[0])) out.push({ file, element: match[0] })
    }
  }
  return out
}

describe("registered hidden fieldsets", () => {
  test("the shared class hides the box and lets it shrink below min-content", () => {
    const classes = registeredFieldsetClass.split(/\s+/)
    expect(classes).toContain("sr-only")
    expect(classes).toContain("min-w-0")
  })

  test("the scan finds the three variants built on one", () => {
    const files = registeredFieldsets().map((f) => f.file)
    expect(files).toEqual(
      expect.arrayContaining([
        "conform-date-range-picker.tsx",
        "conform-range-calendar.tsx",
        "conform-week-picker.tsx",
      ]),
    )
  })

  test.each(registeredFieldsets())("$file uses registeredFieldsetClass", ({ element }) => {
    expect(element).toContain("className={registeredFieldsetClass}")
  })
})
