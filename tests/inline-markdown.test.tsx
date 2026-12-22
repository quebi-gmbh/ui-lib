import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { InlineMarkdown } from "@/site/inline-markdown"

function html(text: string) {
  return renderToStaticMarkup(<InlineMarkdown>{text}</InlineMarkdown>).replace(/ class="[^"]*"/g, "")
}

describe("InlineMarkdown", () => {
  test("code spans become <code>", () => {
    expect(html("A `Brush` in `overlays`.")).toBe("A <code>Brush</code> in <code>overlays</code>.")
  })

  test("nothing inside a code span is emphasis", () => {
    expect(html("`*-btn` / `*-button`")).toBe("<code>*-btn</code> / <code>*-button</code>")
    expect(html('`navigation.state === "idle" ? lastResult : null`')).toBe(
      "<code>navigation.state === &quot;idle&quot; ? lastResult : null</code>",
    )
  })

  test("*em* and **strong**", () => {
    expect(html("sits *next to* it")).toBe("sits <em>next to</em> it")
    expect(html("the *view*, *and* the range")).toBe("the <em>view</em>, <em>and</em> the range")
    expect(html("**never** do that")).toBe("<strong>never</strong> do that")
  })

  test("asterisks that are not emphasis stay literal", () => {
    expect(html("brand-*, ink-* and 5 * 3")).toBe("brand-*, ink-* and 5 * 3")
    expect(html("a * b * c")).toBe("a * b * c")
    expect(html("(app/**/*.{tsx,jsx}, src/**/*.{tsx,jsx})")).toBe("(app/**/*.{tsx,jsx}, src/**/*.{tsx,jsx})")
    expect(html("an unclosed `tick")).toBe("an unclosed `tick")
  })

  test("no literal backtick pair survives in any registry prose", async () => {
    const { metaRegistry } = await import("@/registry/meta")
    const { rulesRegistry } = await import("@/registry/rules")
    const strings: string[] = []
    for (const c of metaRegistry) strings.push(c.description)
    for (const r of rulesRegistry) {
      strings.push(r.summary, r.failureMode, ...r.rationale)
      for (const e of r.exceptions) strings.push(e.reason)
      for (const e of r.examples) if (e.note) strings.push(e.note)
    }
    const { ruleChecks } = await import("@/registry/rules/highlighted.generated")
    for (const checks of Object.values(ruleChecks)) for (const c of checks) strings.push(c.description)
    for (const s of strings) {
      const text = renderToStaticMarkup(<InlineMarkdown>{s}</InlineMarkdown>).replace(/<code[^>]*>.*?<\/code>/g, "")
      expect(text).not.toMatch(/`[^`]+`/)
      // A glob is never mistaken for emphasis.
      if (/\*\*\//.test(s.replace(/`[^`]+`/g, ""))) expect(text).toContain("**/")
    }
  })
})
