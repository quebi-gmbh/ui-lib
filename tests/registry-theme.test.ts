/**
 * The theme is a registry item, and the import parser reads statements only.
 *
 * Both were found together: `/r/quebi-theme.json` was a 404, so `shadcn add`
 * installed components whose quebi classes resolved to nothing, and the same
 * install pulled `tv` — an unrelated npm package — because the parser read a
 * doc comment in `lib/utils.ts` as an import. These run the generator's own
 * functions, for the reason `registry-dependencies.test.ts` gives.
 */
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { parseImports, THEME_TARGET, themeRegistryItem } from "../scripts/api/components"

const SRC = join(import.meta.dir, "..", "src")

describe("parseImports", () => {
  test("reads no specifier out of a comment", () => {
    const utils = readFileSync(join(SRC, "lib", "utils.ts"), "utf8")
    expect(parseImports(utils).sort()).toEqual(["clsx", "tailwind-merge", "tailwind-variants"])
  })

  test("still reads multi-line, type-only and re-export statements", () => {
    const source = [
      "import {",
      "  a,",
      "  b,",
      '} from "pkg-a"',
      'import type { C } from "pkg-b"',
      'export { d } from "@/components/d"',
      ' * import `x` from "not-a-package"',
      '// import y from "nor-this"',
    ].join("\n")
    expect(parseImports(source)).toEqual(["pkg-a", "pkg-b", "@/components/d"])
  })
})

describe("the quebi-theme registry item", () => {
  const item = themeRegistryItem(readFileSync(join(SRC, "quebi-theme.css"), "utf8"))
  const css = item.files[0].content

  test("lands the stylesheet as a file at a fixed target", () => {
    expect(item.name).toBe("quebi-theme")
    expect(item.files).toHaveLength(1)
    expect(item.files[0]).toMatchObject({ type: "registry:file", target: THEME_TARGET })
  })

  test("points every font at this site, not at the consumer's root", () => {
    const urls = [...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1])
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) expect(url).toStartWith("https://ui-lib.quebi.de/fonts/")
  })

  test("carries the react-aria variants plugin and its npm package", () => {
    expect(css).toContain('@plugin "tailwindcss-react-aria-components";')
    expect(item.dependencies).toContain("tailwindcss-react-aria-components")
  })
})
