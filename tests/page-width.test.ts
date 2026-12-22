/**
 * The two page-width rules, through the real Biome CLI.
 *
 * page-container-declares-its-width reads one element per module — the one the
 * default export returns — so most of these cases are about *which* element
 * that is: not a helper's, not a callback's, not a nested child's. Its
 * companion reads every string in a route module, so its cases are about which
 * values are a number and which are a token.
 */
import { describe, expect, test } from "bun:test"
import { fireCount, fires } from "./harness"

const DECLARES = "page-container-declares-its-width"
const TOKEN = "declared-width-is-a-token"

const ROUTE = "src/routes/example.tsx"

/** A route module whose default export returns `root`. */
function page(root: string, before = ""): string {
  return `export default function Page(props: any) {\n${before}  return (\n    ${root}\n  )\n}\n`
}

describe(DECLARES, () => {
  test.each([
    ["a bare <div>", `<div><h1>Title</h1></div>`],
    ["a class list with no width", `<section className="flex flex-col gap-4 py-12"><h1>Title</h1></section>`],
    ["a self-closing root", `<div className="p-4" />`],
    [
      "a multi-line class list",
      `<main\n      className="flex flex-col\n        gap-2"\n    >\n      x\n    </main>`,
    ],
  ])("true positive: %s", (_case, root) => {
    expect(fires(DECLARES, page(root), ROUTE)).toBe(true)
  })

  test("true positive: every return of the default export is a root", () => {
    const code = `export default function Page(props: any) {
  if (props.empty) return <div className="p-4">empty</div>
  return <div className="max-w-full">full</div>
}
`
    expect(fireCount(DECLARES, code, ROUTE)).toBe(1)
  })

  test.each([
    ["max-w-full", `<div className="max-w-full space-y-8"><h1>Title</h1></div>`],
    ["the quebi-shell utility", `<section className="quebi-shell py-12"><h1>Title</h1></section>`],
    ["the quebi-section utility", `<section className="quebi-section"><h1>Title</h1></section>`],
    ["max-w-quebi-content", `<article className="mx-auto max-w-quebi-content"><h1>Title</h1></article>`],
    ["max-w-none on a fixed canvas", `<div className="max-w-none" style={{ width: 1200 }} />`],
    ["a cn() call that contains the width", `<div className={cn("max-w-full", props.className)}>x</div>`],
    ["a template literal that contains the width", `<div className={\`max-w-full \${props.tone}\`}>x</div>`],
    ["a component root, which owns its own declaration", `<SectionLayout label="docs" />`],
    ["a fragment root", `<><div className="p-4" /></>`],
  ])("true negative: %s", (_case, root) => {
    expect(fires(DECLARES, page(root), ROUTE)).toBe(false)
  })

  test("true negative: elements inside the root, in callbacks and in helpers are not roots", () => {
    const code = `function Helper() {
  return <div className="p-4">helper</div>
}

export default function Page(props: any) {
  const row = useCallback(() => {
    return <tr className="p-1" />
  }, [])
  function inner() {
    return <div className="p-1" />
  }
  return (
    <div className="max-w-full">
      {props.items.map((item: string) => {
        return <p key={item} className="p-2">{item}</p>
      })}
      <Helper />
      {row()}
      {inner()}
    </div>
  )
}
`
    expect(fires(DECLARES, code, ROUTE)).toBe(false)
  })

  test("true negative: a named export is not the page", () => {
    const code = `export function Card() {\n  return <div className="p-4" />\n}\n`
    expect(fires(DECLARES, code, ROUTE)).toBe(false)
  })

  test("scope: a component module's default export is not a page", () => {
    expect(fires(DECLARES, page(`<div className="p-4" />`), "src/site/panel.tsx")).toBe(false)
  })
})

describe(TOKEN, () => {
  test.each([
    ["Tailwind's container scale", "max-w-6xl"],
    ["the small end of it", "max-w-sm"],
    ["max-w-xl", "max-w-xl"],
    ["max-w-prose", "max-w-prose"],
    ["a breakpoint as a width", "max-w-screen-lg"],
    ["a spacing step as a width", "max-w-96"],
    ["a bracketed rem length", "max-w-[42rem]"],
    ["a bracketed measure", "max-w-[60ch]"],
    ["a bracketed pixel length", "max-w-[1200px]"],
    ["a bracketed calc()", "max-w-[calc(100%-2rem)]"],
    ["behind a variant prefix", "md:max-w-4xl"],
    ["at the end of a class list", "mx-auto px-6 max-w-5xl"],
  ])("true positive: %s", (_case, classes) => {
    expect(fires(TOKEN, page(`<div className="${classes}">x</div>`), ROUTE)).toBe(true)
  })

  test("true positive: a scale pick inside cn()", () => {
    const root = `<div className={cn("mx-auto max-w-6xl", props.className)}>x</div>`
    expect(fires(TOKEN, page(root), ROUTE)).toBe(true)
  })

  test("true positive: the root layout is in scope", () => {
    expect(fires(TOKEN, page(`<div className="max-w-7xl">x</div>`), "src/root.tsx")).toBe(true)
  })

  test.each([
    ["max-w-full", "max-w-full"],
    ["max-w-none", "max-w-none"],
    ["the shell token", "max-w-quebi-shell"],
    ["the content token", "max-w-quebi-content"],
    ["the measure token", "max-w-quebi-measure"],
    ["the quebi-shell utility", "quebi-shell"],
    ["a fraction, which is relative", "max-w-1/2"],
    ["an intrinsic size", "max-w-fit"],
    ["a CSS variable", "max-w-(--sidebar-width)"],
    ["a bracketed variable", "max-w-[var(--sidebar-width)]"],
  ])("true negative: %s", (_case, classes) => {
    expect(fires(TOKEN, page(`<div className="${classes}">x</div>`), ROUTE)).toBe(false)
  })

  test("scope: a component sizing itself is not a page width", () => {
    const code = `export function Popover() {\n  return <div className="max-w-sm">x</div>\n}\n`
    expect(fires(TOKEN, code, "src/site/popover.tsx")).toBe(false)
    expect(fires(TOKEN, code, "src/components/popover.tsx")).toBe(false)
  })
})
