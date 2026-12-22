import type { RuleMeta } from "./types"

/**
 * Tier 1 — interactive and semantic intrinsics. Banned unconditionally.
 */
export const noRawInteractiveElementsRule: RuleMeta = {
  id: "no-raw-interactive-elements",
  title: "Never render interactive or semantic HTML elements directly",
  navTitle: "Interactive elements",
  summary:
    "button, input, select, textarea, a, form, label, dialog and table are the library's. Import the component instead — this holds whether or not you style the element.",
  severity: "error",
  category: "element-usage",
  tier: 1,
  failureMode:
    "An agent reaches for a styled `<button>` because it is the shortest path to something that looks right on screen. What it produces looks correct in review and has lost focus management, press handling, and every ARIA connection the library's component would have brought.",
  rationale: [
    "These elements are not markup, they are behaviour. A ui-lib component wraps each one in a react-aria-components primitive that supplies focus management, press handling (pointer, keyboard, touch, and the 300ms-free press semantics), disabled and pending states, and the ARIA wiring that connects a control to its label, description, and error text. Rendering the intrinsic yourself throws all of that away and nothing in review reliably catches the absence of behaviour.",
    "Styling is the wrong axis to judge this on. An *unstyled* <button> is worse than a styled one, not better: it still misses focus-visible rings, still fails to pick up the react-aria context its ancestors provide (a Dialog's close-on-press, a Toolbar's roving tabindex, a Form's submission state), and it silently reads as a plain button to assistive technology. The safe-looking case is the trap.",
    "There is exactly one layer allowed to render these intrinsics, and it is the library. That is what makes a theme change, an accessibility fix, or a react-aria upgrade a one-file change instead of a codebase-wide hunt.",
  ],
  appliesTo: ["app/**/*.{tsx,jsx}", "src/**/*.{tsx,jsx}"],
  replacements: [
    {
      element: "button",
      use: [
        { name: "Button", from: "@/components/button", slug: "button", when: "performs an action in place" },
        { name: "LinkButton", from: "@/components/link-button", slug: "link-button", when: "navigates — a control that changes the URL must be an anchor" },
        { name: "Toggle", from: "@/components/toggle", slug: "toggle", when: "has an on/off pressed state" },
      ],
      note: "Button takes onPress, not onClick — that is the point, not an inconvenience: onPress covers pointer, keyboard, and touch uniformly.",
    },
    {
      element: "a",
      use: [
        { name: "Link", from: "@/components/link", slug: "link", when: "an inline text link (it renders a plain anchor for http(s)/mailto/tel hrefs, so external links keep working outside a router)" },
        { name: "LinkButton", from: "@/components/link-button", slug: "link-button", when: "a link that should look like a button" },
      ],
      note: "In a React Router app, navigation between your own routes stays on the router's <Link>/<NavLink>: they render an anchor and add client-side navigation, and this rule is not asking you to give that up. Reach for ui-lib's <Link> for everything the router does not own — an external site, a static file served from /public, a mailto: — which is exactly where a raw <a> tends to survive. When one of your own routes should look like a button, keep the router's <Link> and take the appearance from `buttonStyles` (exported by @/components/button) instead of reaching for LinkButton: LinkButton is react-aria's Link, and with no react-aria RouterProvider wired to your router it navigates with a full page load. Composing the styles keeps client-side navigation and the design tokens at the same time.",
    },
    {
      element: "input",
      use: [
        { name: "TextField", from: "@/components/text-field", slug: "text-field", when: "a labelled field with description and error text" },
        { name: "Input", from: "@/components/input", slug: "input", when: "the bare control, inside a Field you compose yourself" },
        { name: "SearchField", from: "@/components/search-field", slug: "search-field", when: "type=search" },
        { name: "NumberField", from: "@/components/number-field", slug: "number-field", when: "type=number — adds steppers and locale-aware parsing" },
        { name: "Checkbox", from: "@/components/checkbox", slug: "checkbox", when: "type=checkbox" },
        { name: "RadioGroup", from: "@/components/radio", slug: "radio", when: "type=radio" },
        { name: "Switch", from: "@/components/switch", slug: "switch", when: "a boolean rendered as a switch" },
      ],
    },
    {
      element: "select",
      use: [
        { name: "Select", from: "@/components/select", slug: "select", when: "a single choice from a known list" },
        { name: "ComboBox", from: "@/components/combo-box", slug: "combo-box", when: "the list is long enough to need typeahead" },
        { name: "MultipleSelect", from: "@/components/multiple-select", slug: "multiple-select", when: "multiple" },
      ],
    },
    {
      element: "textarea",
      use: [{ name: "Textarea", from: "@/components/textarea", slug: "textarea" }],
    },
    {
      element: "form",
      use: [
        { name: "Form", from: "react-router", when: "submitting to a route action" },
        { name: "ConformField", from: "@/components/conform-field", slug: "conform-field", when: "binding fields to a Conform form" },
      ],
      note: "ui-lib deliberately ships no Form component: submission belongs to the router. Use React Router's Form and the conform-* variants for the fields inside it.",
    },
    {
      element: "label",
      use: [
        { name: "Label", from: "@/components/field", slug: "field", when: "composing a field by hand" },
      ],
      note: "Most form components render their own label from a `label` prop or their children, and wire htmlFor/id themselves. Reach for the Label slot only when you are assembling a Field yourself.",
    },
    {
      element: "dialog",
      use: [
        { name: "Modal", from: "@/components/modal", slug: "modal", when: "a centered overlay" },
        { name: "Drawer", from: "@/components/drawer", slug: "drawer", when: "an edge-anchored panel" },
        { name: "Sheet", from: "@/components/sheet", slug: "sheet", when: "a side sheet" },
        { name: "Dialog", from: "@/components/dialog", slug: "dialog", when: "the dialog content itself (title, body, footer)" },
      ],
      note: "The native <dialog> element has no focus-trap parity across browsers and no scroll locking. The library's overlays get both from react-aria.",
    },
    {
      element: "table",
      use: [
        { name: "Table", from: "@/components/table", slug: "table", when: "a static table (with TableHeader, TableBody, TableColumn, TableRow, TableCell)" },
        { name: "DataTable", from: "@/components/data-table", slug: "data-table", when: "the rows you have are all of them — the browser holds the dataset and sorts, filters, pages and groups it" },
        { name: "ServerTable", from: "@/components/server-table", slug: "server-table", when: "the rows are a page of a larger answer — sorting, filtering and paging are queries the server runs" },
        { name: "TableShell", from: "@/components/table-shell", slug: "table-shell", when: "neither mode fits and you are bringing a TanStack instance of your own" },
      ],
      note: "Table is not a drop-in for <table>: react-aria throws at runtime unless exactly one Column carries isRowHeader, every Row has an id, and each row has one cell per column — so a hand-rolled table migrated without row ids crashes rather than degrades. DataTable and ServerTable do all three for you (getRowId is required, the row header is the first column, the cells come from the column list); bare Table does not. Between those two the question is where the rows come from, not how many there are — DataTable holds the answer and sorts it, ServerTable reports intent and asks again. They are two assemblies of the same parts: TableShell (@/components/table-shell) draws rows, and the toolbar, filter panels, pager and bulk bar come from @/components/table-controls — both usable directly when neither ready-made mode is the right shape. There is also no footer or caption wrapper on bare Table: a <tfoot> has no ui-lib equivalent, and because the primitive ban is derived from what the library imports, TableFooter is not banned — importing it is the honest migration, and the one place this rule sends you to react-aria rather than to a component.",
    },
  ],
  examples: [
    {
      title: "A raw anchor where a LinkButton belongs",
      source: "src/routes/_index.tsx (hero GitHub link)",
      sourceFixed: true,
      wrong: `<a
  href="https://github.com/quebi-gmbh"
  target="_blank"
  rel="noreferrer"
  className="inline-flex items-center gap-2 rounded-none border border-quebi-hairline px-6 py-3 text-quebi-fg transition-colors duration-200 hover:border-quebi-action hover:text-quebi-fg"
>
  GitHub
</a>`,
      right: `import { LinkButton } from "@/components/link-button"

<LinkButton href="https://github.com/quebi-gmbh" target="_blank" rel="noreferrer" intent="outline">
  GitHub
</LinkButton>`,
      note: "The hand-written classes are an approximation of buttonStyles({ intent: 'outline' }) that will not follow the next token change. The component also brings the focus ring the anchor is missing.",
    },
    {
      title: "A styled raw button where a Button belongs",
      source: "src/routes/components.tsx (mobile sidebar toggle)",
      sourceFixed: true,
      wrong: `<button
  type="button"
  onClick={() => setMobileOpen((o) => !o)}
  className="mb-4 inline-flex items-center gap-2 rounded-none border border-quebi-hairline px-3 py-2 text-sm text-quebi-fg-muted transition-colors duration-200 hover:border-quebi-action hover:text-quebi-fg lg:hidden"
  aria-expanded={mobileOpen}
>
  <Menu className="h-4 w-4" />
  Components
</button>`,
      right: `import { Button } from "@/components/button"

<Button
  intent="outline"
  size="sm"
  onPress={() => setMobileOpen((o) => !o)}
  aria-expanded={mobileOpen}
  className="mb-4 lg:hidden"
>
  <Menu data-slot="icon" />
  Components
</Button>`,
      note: "Layout classes (mb-4, lg:hidden) stay on the component — that part is yours. Everything describing how the control looks moves to intent/size. onClick becomes onPress.",
    },
    {
      title: "A raw search box where a SearchField belongs",
      source: "src/site/component-sidebar.tsx (the docs-site sidebar, not a library primitive)",
      sourceFixed: true,
      wrong: `<div className="relative">
  <Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 h-4 w-4 text-quebi-fg-subtle" />
  <input
    type="search"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search components"
    aria-label="Search components"
    className="w-full rounded-none border border-quebi-hairline bg-transparent py-2 pr-3 pl-9 text-sm text-quebi-fg placeholder:text-quebi-fg-subtle transition-colors duration-200 focus:border-quebi-action focus:outline-none"
  />
</div>`,
      right: `import { SearchField, SearchInput } from "@/components/search-field"

<SearchField aria-label="Search components" value={query} onChange={setQuery}>
  <SearchInput placeholder="Search components" />
</SearchField>`,
      note: "Eleven lines become three, and the field gains what the raw input never had: a clear button, Escape-to-clear, and an icon the component positions instead of an absolutely-positioned sibling that has to be kept in sync with the padding. onChange hands you the value rather than an event. The <input> carve-out below is about the layer that owns a control's value, not about a directory name — a sidebar that happens to sit next to the library source is still app code. This one used to sit in src/components/ and was excused by that address until it was moved out; if your app keeps its own chrome next to its components, keep the two apart the same way.",
    },
    {
      title: "An unstyled button is not the safe case",
      wrong: `<button onClick={onClose}>Close</button>`,
      right: `import { Button } from "@/components/button"

<Button intent="ghost" onPress={onClose}>
  Close
</Button>`,
      note: "No className, so nothing looks wrong in review — and it still has no focus ring, no press semantics, and no connection to the Dialog context that would close the overlay.",
    },
  ],
  exceptions: [
    {
      scope: "<input> inside the component layer (components/ui/**)",
      paths: ["src/components/**", "components/ui/**"],
      elements: ["input"],
      reason:
        "Only <input>, and only there. A component that owns a controlled value has to submit it through a hidden input, and react-aria has no primitive for that — a hidden input is not an interactive control, so none of this rule's reasoning applies to it. Everything else on the list stays banned inside the library too: quebi's Button does not wrap <button>, it wraps react-aria's Button, so there is no layer here that needs the raw element.",
    },
    {
      scope: "A <form> that submits on the client only, with no route action behind it",
      reason:
        "React Router's Form posts to a route action; where there is none — a filter panel, a wizard step, a Conform form handled entirely in the browser — a raw <form> bound with getFormProps(form) is the right element, and the closest thing to a replacement would be worse. This covers the form element only: everything inside it stays on this list.",
    },
  ],
  enforcement: {
    kind: "lint",
    // Biome has a built-in rule for exactly this, and its `elements` option is
    // an element -> message map: the same shape as `replacements` above, so the
    // config is generated from that table rather than restating it.
    biome: { via: "rule", rule: "correctness/noRestrictedElements" },
    message:
      "Raw interactive/semantic elements are the library's. Import the ui-lib component instead. See https://ui-lib.quebi.de/rules/no-raw-interactive-elements",
    grep: "<(a|button|dialog|form|input|label|select|table|textarea)($|[\\s/>])",
    note: "Biome reports one message per element, naming that element's own replacement — so <a> tells you about Link and LinkButton rather than listing all nine. The rule would also fire on the <input> a component submits its value through, which is why the documented exception scopes that one element away in the component layer; point it at wherever your components live (components/ui by shadcn convention).",
  },
  tags: ["elements", "accessibility", "react-aria", "tier-1"],
}
