import type { RuleMeta } from "./types"

/**
 * Tier 2 — a layout element, the consumer's to write, but the one whose width
 * the reader of the file cannot see.
 *
 * `max-width` is not inherited. What reaches a child is the width of its
 * containing block, so a cap set in a layout route is invisible from the page
 * route rendered inside it — and a child's own `max-w-6xl` inside a narrower
 * parent is a silent no-op. Asking "is this page inheriting a cap?" needs the
 * ancestor chain, which no single-file check has. Asking "does this page say
 * where its width comes from?" needs only the file, so that is the rule:
 * unconditional, a presence check, in plain Tailwind vocabulary.
 */
export const pageContainerDeclaresItsWidthRule: RuleMeta = {
  id: "page-container-declares-its-width",
  title: "A page container says where its width comes from",
  navTitle: "Page width",
  summary:
    "The element a route module returns declares a max-width: max-w-quebi-shell or quebi-shell when the page owns the app's width, max-w-quebi-content for a column of prose, or max-w-full when its width is its parent's. Always — not only when you know a parent caps it, because from inside the file you cannot know that.",
  severity: "error",
  category: "element-usage",
  tier: 2,
  failureMode:
    "An agent edits a page route whose width is decided in a layout route it never opened, finds the content narrower than it expected, and adds its own `max-w-6xl` — which renders identically to writing nothing, because a child's max-width cannot exceed its parent's. The class is in the DOM and looks applied, so rereading the diff shows nothing wrong, and the page stays narrower than every other page with a gutter that does not line up.",
  rationale: [
    "`max-width` is not an inherited property. What a child gets from its parent is a containing block, and a child's own max-width can only narrow that, never widen it. So `max-w-6xl` inside a `max-w-3xl` parent is not a conflict and not an override: it is no effect at all, and nothing reports it. The cap that is actually winning lives in a different file — a layout route, a shell component — that the agent editing the page has no reason to open.",
    "The rule that would catch that directly — \"restate the cap when you inherit one\" — puts its trigger on the wrong side of the file boundary. Knowing that a page inherits a cap means knowing its ancestors, and a single-file lint rule cannot see them; the single-file approximation (warn on every element under a capped ancestor that does not set one) fires on nearly every element in an app. So this rule asks something the file can answer: the page container says where its width comes from, every time, whether or not a parent constrains it.",
    "There are only two honest answers. Either the page owns a width, and the width is a token — `quebi-shell` (the app, 90rem, with its gutter) or `max-w-quebi-content` (a column of prose) — or the page does not own its width, and `max-w-full` says exactly that: my width is my parent's. The second matters more than it looks. A page rendered into a layout's grid track has a width derived from the shell, the sidebar and the gap between them; no token equals it and none should, because it is a consequence rather than a decision. A number written there would be a new magic number. `max-w-full` is the true statement, and it is the one fact the next reader of the file was missing.",
    "What the declaration buys is that a page container written *without* one is now the odd one out. An agent that writes `max-w-full` has been told, by its own class list, that something above it decides the width — and the next agent that opens the file reads that before it reaches for a scale value. A declared width is also only safe because it is a token or `full`: a restated `max-w-6xl` is a copy of a number that goes stale the day the parent moves, which is the companion rule, declared-width-is-a-token.",
  ],
  appliesTo: ["app/routes/**/*.{tsx,jsx}", "src/routes/**/*.{tsx,jsx}"],
  classPolicy: {
    allowed: [
      "quebi-shell (the app's width and gutter, as one utility)",
      "max-w-quebi-shell, max-w-quebi-content, max-w-quebi-measure",
      "max-w-full (my width is my parent's)",
      "max-w-none (a fixed-size canvas that must not shrink)",
    ],
    violating: [
      "A page container with no max-w-* at all (<div>, <div className=\"space-y-8\">)",
      "max-w-6xl, max-w-[72rem] on the page container (declared, but not a token — see declared-width-is-a-token)",
    ],
    note: "Only the root element of the default export is read. Everything inside it is yours to lay out — this rule says nothing about a max-w on a paragraph or a grid cell, and the companion rule is what keeps those values on tokens.",
  },
  examples: [
    {
      title: "A page inside a layout route",
      source: "src/routes/components._index.tsx",
      sourceFixed: true,
      wrong: `export default function Components() {
  return (
    <div>
      <h1 className="font-display text-quebi-display-l text-quebi-fg">components</h1>
      …
    </div>
  )
}`,
      right: `export default function Components() {
  return (
    <div className="max-w-full">
      <h1 className="font-display text-quebi-display-l text-quebi-fg">components</h1>
      …
    </div>
  )
}`,
      note: "This page renders into SectionLayout's content track: the shell is 90rem with a 1.5rem gutter each side, the sidebar takes 15rem and the gap 3rem, so the page gets what is left — 69rem at the widest window, and less below it. No token is 69rem and none should be. max-w-full is the true declaration, and it is the one that tells the next agent that the width it is about to fight is decided somewhere else.",
    },
    {
      title: "A page that owns the app's width",
      wrong: `export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] flex-col justify-end py-quebi-10">
      <h1 className="font-display text-quebi-display-xl text-quebi-fg">not found.</h1>
    </section>
  )
}`,
      right: `export default function NotFound() {
  return (
    <section className="quebi-shell flex min-h-[60vh] flex-col justify-end py-quebi-10">
      <h1 className="font-display text-quebi-display-xl text-quebi-fg">not found.</h1>
    </section>
  )
}`,
      note: "A route rendered straight into <main> with no layout around it is a top-level region, so it is the app's width. quebi-shell is max-w-quebi-shell, w-full, mx-auto and the gutter in one class — and it counts as the declaration.",
    },
    {
      title: "The no-op the rule exists to prevent",
      wrong: `// routes/reports.tsx — the layout, in a file the agent did not open
<div className="mx-auto max-w-3xl px-6"><Outlet /></div>

// routes/reports.summary.tsx — the page the agent was asked to widen
<div className="max-w-6xl">
  <SummaryTable rows={rows} />
</div>`,
      right: `// routes/reports.tsx — the layout owns the width, as a token
<div className="quebi-shell"><Outlet /></div>

// routes/reports.summary.tsx — the page says it does not
<div className="max-w-full">
  <SummaryTable rows={rows} />
</div>`,
      note: "max-w-6xl inside max-w-3xl renders exactly as if it were not there. The fix is in the layout, and writing max-w-full is what points there: a page that says its width is its parent's sends the reader up the tree instead of into another class.",
    },
  ],
  exceptions: [
    {
      scope: "A route whose root is a component (<SectionLayout>, <OnThisPage>, a layout of your own)",
      reason:
        "The rule reads the root only when it is an HTML element. A component at the root owns the container, so its declaration belongs in the component's own file — this repo's SectionLayout is quebi-shell at the top and max-w-full on the track its Outlet renders into. The check does not follow it there; that is a review question.",
    },
  ],
  enforcement: {
    kind: "lint",
    // The root is read off the return statements of the default export: a
    // return nested in a callback or a helper function inside it is skipped,
    // and an element nested in the returned tree is not a return argument at
    // all. The class list is matched as text, so a cn() call or a template
    // literal that contains max-w- anywhere counts as declaring — the forgiving
    // miss. Biome's GritQL `within` includes the node itself, which is why the
    // root is found from its return rather than as "a JSX element not within
    // another".
    biome: {
      via: "plugin",
      pattern: `JsReturnStatement(argument = $returned) as $return where {
  $return <: within JsExportDefaultDeclarationClause(),
  $return <: not within or { JsArrowFunctionExpression(), JsFunctionExpression(), JsFunctionDeclaration() },
  $returned <: or {
    JsxTagExpression(tag = $root),
    JsParenthesizedExpression(expression = JsxTagExpression(tag = $root))
  },
  $root <: or {
    JsxElement(opening_element = JsxOpeningElement(name = $element, attributes = $attributes)),
    JsxSelfClosingElement(name = $element, attributes = $attributes)
  },
  $element <: r"^[a-z][a-z0-9]*$",
  $attributes <: not contains r"(?s).*(?:\\bmax-w-|\\bquebi-(?:shell|section)\\b).*"`,
    },
    message:
      "A page container declares its width, because from inside this file you cannot see what caps it. Add max-w-full if the width comes from a parent (a layout route, a grid track), or quebi-shell / max-w-quebi-content if this page owns it. See https://ui-lib.quebi.de/rules/page-container-declares-its-width",
    note: "The check reads `export default function` and the element its return statements hand back, when that element is an HTML element. It does not see a default export written as an arrow function or wrapped in memo(), a root that is a fragment, or a root that is a component — each of those leaves the declaration to review. A class list is read as text, so anything containing max-w- passes, including a cn() whose max-w is conditional; the companion rule declared-width-is-a-token is what checks the value. And it checks that a width is declared, never that the declaration is true: a page that writes max-w-quebi-shell inside a narrower layout passes, and is still narrower. There is no ripgrep line: which element a module returns is a question about syntax, and a line-based search would list every <div> in the file.",
  },
  tags: ["layout", "tailwind", "width", "routes", "tier-2"],
}
