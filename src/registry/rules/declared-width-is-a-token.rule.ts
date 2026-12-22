import type { RuleMeta } from "./types"

/**
 * Tier 3 — a design value, like the colours and radii in
 * no-hardcoded-design-values, but with an argument of its own.
 *
 * That rule says a literal does not follow the theme. This one says a width
 * written twice is a second source of truth: a page that restates its parent's
 * cap as `max-w-6xl` is inert while the parent is narrower and starts pinning
 * its whole subtree the day someone widens the parent — silently, because
 * nothing errors. It is also what makes page-container-declares-its-width
 * safe: that rule asks every page to declare a width, and without this one the
 * declarations would be fresh copies of numbers.
 */
export const declaredWidthIsATokenRule: RuleMeta = {
  id: "declared-width-is-a-token",
  title: "A declared width is a token, never a scale pick",
  navTitle: "Width tokens",
  summary:
    "In a route module, a max-width is max-w-quebi-shell, max-w-quebi-content, max-w-quebi-measure, max-w-full or max-w-none — never max-w-3xl … max-w-7xl, max-w-prose, max-w-screen-*, a spacing step or a bracketed length. A token keeps the number in one place; a scale pick is a copy of it that goes stale when the parent moves.",
  severity: "error",
  category: "element-usage",
  tier: 3,
  failureMode:
    "An agent sizing a page picks the Tailwind default that looks about right — `max-w-6xl` here, `max-w-5xl` in the next route, `max-w-prose` on a lede — and each one renders fine on the screen it checked. Four pages later the app has four widths and four gutters that do not line up, and the one that matched its parent on the day it was written starts pinning its subtree the day the parent is widened, with nothing to say so.",
  rationale: [
    "A token is one number with many readers. `max-w-quebi-shell` on every top-level region means the app's width is decided once, in the theme, and moving it moves every page. A scale pick is the same number copied into the file: `max-w-6xl` beside a `quebi-shell` parent is two declarations of a width, and only one of them is updated when the design changes. This is the bug `quebi-shell` was introduced to end — four top-level containers each picking a different Tailwind default (max-w-5xl in the header, max-w-6xl in the galleries, nothing in the footer) and drifting out of alignment.",
    "The copy is worse than wrong — it is wrong later. A `max-w-6xl` inside a narrower parent has no effect at all, so it passes review and every screenshot. It starts to matter only when someone widens the parent, and then it pins its subtree at the old width without an error, a warning or a visible diff anywhere near the change that caused it. A restated token does not have that failure: it is still the same number, in the same place, the day after.",
    "This is what makes page-container-declares-its-width safe. That rule asks every page container to declare a width, unconditionally, so that the reader of the file learns where the width comes from. Without this rule the cheapest way to satisfy it would be to write down whatever number the page happens to render at — a new magic number per page, exactly the drift above. With it, the only declarations are the tokens and max-w-full, and a page that does not own a width has one honest thing to say.",
    "A line of text is a width too. `max-w-prose` and `max-w-[60ch]` are a measure — how long a line may get before it is hard to read — and thirty-five copies of `[60ch]` are thirty-five places to change when the measure does. `max-w-quebi-measure` is that number, once. It is counted in ch, so it holds at every type step without a second token per size.",
  ],
  appliesTo: [
    "app/routes/**/*.{tsx,jsx}",
    "src/routes/**/*.{tsx,jsx}",
    "app/root.{tsx,jsx}",
    "src/root.{tsx,jsx}",
  ],
  classPolicy: {
    allowed: [
      "max-w-quebi-shell (or the quebi-shell utility) — the app's width",
      "max-w-quebi-content — a column of prose, notes and lists",
      "max-w-quebi-measure — one line of running text (60ch)",
      "max-w-full — my width is my parent's",
      "max-w-none — a fixed-size canvas that must not shrink",
      "max-w-min, max-w-max, max-w-fit, max-w-1/2 (intrinsic and relative sizes, not numbers)",
      "max-w-(--my-width) (a CSS variable is a token of your own)",
    ],
    violating: [
      "max-w-xs … max-w-7xl (Tailwind's container scale)",
      "max-w-prose (a measure, but not this theme's)",
      "max-w-screen-lg (a breakpoint used as a width)",
      "max-w-96, max-w-120 (a spacing step used as a width)",
      "max-w-[42rem], max-w-[60ch], max-w-[1200px] (a bracketed length)",
    ],
    note: "Scoped to route modules and the root layout, where a max-width is a page's width. In the component layer a max-w-sm on a popover or a card is component sizing, decided once in the component's own file, and this rule does not read it. The same species as no-hardcoded-design-values' Tailwind default radii — a raw default standing in for a token — with an argument of its own: a duplicated width is a second source of truth.",
  },
  examples: [
    {
      title: "A page that picks its own width",
      wrong: `export default function Filters() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <FilterBuilder fields={fields} />
    </div>
  )
}`,
      right: `export default function Filters() {
  return (
    <div className="quebi-shell py-12">
      <FilterBuilder fields={fields} />
    </div>
  )
}`,
      note: "max-w-6xl is 72rem; every other top-level region on the site is quebi-shell at 90rem with a 1.5rem gutter. The page came out 18rem narrower than the header above it, with a gutter that did not line up — and it looked deliberate, because it was a class somebody wrote.",
    },
    {
      title: "A measure, written once",
      source: "src/routes/rules._index.tsx",
      sourceFixed: true,
      wrong: `<p className="mt-5 max-w-[60ch] text-quebi-body text-quebi-fg-muted">
  {lede}
</p>`,
      right: `<p className="mt-5 max-w-quebi-measure text-quebi-body text-quebi-fg-muted">
  {lede}
</p>`,
      note: "This repo had thirty-five copies of max-w-[60ch] across its routes, and three of [80ch] and one of [40ch] that were the same intent at a different number. Same pixels for the thirty-five; one place to change them now.",
    },
    {
      title: "A leaf in a grid track does not invent a number",
      wrong: `// The content track of a 90rem shell with a 15rem sidebar and a 3rem gap
<div className="max-w-[69rem]">
  {children}
</div>`,
      right: `<div className="max-w-full">
  {children}
</div>`,
      note: "69rem is what the track measures at the widest window, derived from three other numbers. Writing it down makes a fourth that has to be changed whenever any of the three is. max-w-full says what is actually true: the width is the track's.",
    },
  ],
  exceptions: [
    {
      scope: "The component layer (components/ui/**, src/components/**)",
      reason:
        "Not an exception so much as the rule's edge: appliesTo names route modules and the root layout only. A component's max-w-sm is the component deciding its own size, once, in the file every use of it imports — which is what a token is for a page.",
    },
    {
      scope: "A width mandated from outside the design (an embed's documented size, an ad slot)",
      reason:
        "Keep the literal and say where it comes from, in a biome-ignore lint/plugin/declared-width-is-a-token comment naming the spec — the same carve-out no-hardcoded-design-values makes for a regulator's colour.",
    },
  ],
  enforcement: {
    kind: "lint",
    // Both string kinds, like no-hardcoded-design-values: a JSX attribute and a
    // plain JS string, so a class list built with cn() is read too. The number
    // alternatives end at whitespace, a quote or the end of the string rather
    // than at \b, which would accept max-w-1/2 as "max-w-1". A bracketed value
    // is a violation only when it starts with a length — max-w-[var(--x)] and
    // max-w-(--x) name a variable, which is a token of your own.
    biome: {
      via: "plugin",
      pattern: `or { string(), JsxString() } as $value where {
  $value <: r"(?s).*\\bmax-w-(?:(?:xs|sm|md|lg|xl|[2-7]xl|prose|px|screen-[a-z0-9]+|[0-9]+(?:\\.[0-9]+)?)(?:[\\s\\"'\`]|$)|\\[(?:[0-9.]|calc)).*"`,
    },
    message:
      "A declared width is a token. Use max-w-quebi-shell (or quebi-shell) for the app's width, max-w-quebi-content for a column of prose, max-w-quebi-measure for a line of text, or max-w-full when the width is the parent's. A scale pick or a bracketed length is a copy of a number that goes stale when the parent moves. See https://ui-lib.quebi.de/rules/declared-width-is-a-token",
    grep: "max-w-(xs|sm|md|lg|xl|[2-7]xl|prose|px|screen-[a-z0-9]+|[0-9.]+([\\s\"'`]|$)|\\[([0-9.]|calc))",
    note: "The check reads one string literal at a time, in route modules and the root layout. It does not see a class assembled in a template literal, and it does not read the component layer at all — a max-w-6xl inside a component a page renders is that component's business, and a shell component of your own outside routes/ is outside the scope it checks. Variant prefixes are read like the bare class: md:max-w-4xl is reported.",
  },
  tags: ["layout", "tailwind", "tokens", "width", "routes", "tier-3"],
}
