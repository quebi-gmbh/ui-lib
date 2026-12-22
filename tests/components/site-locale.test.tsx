/**
 * The site's locale, read from `src/root.tsx` and checked for the two answers
 * it is chosen to give: react-aria's built-in words in English (the prose is
 * English and `<html lang="en">` says so), and numbers and dates in the German
 * shape the library's defaults were written for.
 *
 * The third half is the exception the root comment argues: CLDR writes money
 * in `en-DE` the English way, so every currency on the site pins `de-DE`. Both
 * spellings are asserted here, so a CLDR that changes its mind shows up as a
 * red test rather than as a pinned locale nobody needs any more.
 */
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { render } from "@testing-library/react"
// A rendering fixture, not app code: the site mounts this same provider in
// `src/root.tsx`, with the locale read out of that file below.
import { I18nProvider } from "react-aria-components"
import { FormattedDate } from "../../src/components/formatted-date"
import {
  FormattedCurrency,
  FormattedNumber,
  FormattedPercentage,
} from "../../src/components/formatted-number"
import { SearchField, SearchInput } from "../../src/components/search-field"

const ROOT = readFileSync(join(import.meta.dir, "../../src/root.tsx"), "utf8")
const SITE_LOCALE = ROOT.match(/const SITE_LOCALE = "([^"]+)"/)?.[1] ?? ""

const text = (ui: React.ReactElement) =>
  render(<I18nProvider locale={SITE_LOCALE}>{ui}</I18nProvider>).container.textContent

describe("SITE_LOCALE", () => {
  test("is declared in src/root.tsx", () => {
    expect(SITE_LOCALE).toBe("en-DE")
  })

  test("resolves react-aria's built-in strings to English", () => {
    const { container } = render(
      <I18nProvider locale={SITE_LOCALE}>
        <SearchField aria-label="Search" defaultValue="quebi">
          <SearchInput />
        </SearchField>
      </I18nProvider>,
    )
    expect(container.querySelector("button")).toHaveAttribute(
      "aria-label",
      "Clear search",
    )
  })

  test("formats numbers, percentages and dates the German way", () => {
    expect(text(<FormattedNumber value={8420.5} />)).toBe("8.420,5")
    expect(text(<FormattedPercentage value={0.12} minimumFractionDigits={0} />)).toBe("12 %")
    expect(text(<FormattedDate date="2026-06-30T10:00:00Z" />)).toBe("30 Jun 2026")
  })

  test("spells money the English way, which is why currency pins de-DE", () => {
    expect(text(<FormattedCurrency value={1280} />)).toBe("€1,280.00")
    expect(text(<FormattedCurrency value={1280} locale="de-DE" />)).toBe("1.280,00 €")
  })
})
