/**
 * Why these rules exist at all.
 *
 * Plain data, like everything else here, so the argument appears on /rules, in
 * `api/rules.json`, and in `llms.txt` from one source — including for the agents
 * the rules are largely written for.
 */

/** One thing coding agents reliably do, and the rules that catch it. */
export interface FailureMode {
  id: string
  title: string
  /** What the agent does, and why it does it — not a complaint, a description. */
  body: string
  /** Rule ids that catch this. */
  ruleIds: string[]
}

export const RULES_LEDE =
  "These rules are written for the code an agent writes. Not because agents are careless — because they optimise for the shortest path to something that looks right, and five specific detours are the predictable result."

export const failureModes: FailureMode[] = [
  {
    id: "reimplements-components",
    title: "It rebuilds what already exists",
    body: "Asked for a card, a button, a badge, an agent writes one. Producing four Tailwind classes is faster and more certain than discovering that the library ships the component — and the result renders correctly, so nothing in review objects. The same reflex reaches past the library for the values inside those components: toLocaleString() is one call, and it looks right on the machine that wrote it. Repeated across a codebase, that is how a design system stops being a system: not through one bad decision, but through fifty reasonable ones in fifty files. And once it has found the component, it uses it for every box — a card per section inside a card — which is the library's own surface, pressed into service as a layout.",
    ruleIds: [
      "no-raw-interactive-elements",
      "no-appearance-classes-on-layout-elements",
      "no-hardcoded-design-values",
      "import-components-not-primitives",
      "format-values-through-the-library",
      "no-nested-card",
    ],
  },
  {
    id: "hand-rolls-forms",
    title: "It hand-rolls forms it was told to bind",
    body: "Forms are where an agent's training data pulls hardest against the project's conventions. It writes useState, value, onChange and a literal name because that is the shape it has seen most often, rather than reading the binding off Conform's field metadata or posting to a React Router action. The form submits, so it looks finished — while the error wiring, the default values, and the server-side validation are simply absent.",
    ruleIds: [
      "bind-fields-through-conform",
      "render-field-text-through-the-field",
      "validate-on-the-server-with-the-same-schema",
      "seed-toggles-with-default-selected",
      "gate-last-result-on-idle-navigation",
      "intent-buttons-must-not-be-type-button",
    ],
  },
  {
    id: "takes-the-platform-shortcut",
    title: "It takes the shortcut the runtime offers",
    body: "A global needs no import, no provider and no discovery. alert() is there; Array.prototype.sort is there; both produce something that works on the first click, in the one tab the agent can see. Neither is wrong as JavaScript, which is what makes them hard to catch in review. But alert() draws a dialog the design system does not own, cannot theme and cannot render in a test, and sorting the rows already in memory reorders the answer the server just gave rather than asking it a different question — so the table and the query behind it quietly stop agreeing. The shape that would have been right in both cases — a toast under a provider, an awaited confirmation under another, a re-query through the callback the component already exposes — costs an import and a round trip. The shortcut costs neither, and that is the whole of its appeal. The same goes for a panel made to scroll with one overflow class: it scrolls, so it looks finished, and the browser's own focus-scrolling — which reaches an overflow-hidden frame as readily as a scrollbar — is what moves the frame the first time a hidden input inside it takes focus.",
    ruleIds: [
      "no-browser-dialogs",
      "no-client-sorting-on-a-server-driven-table",
      "position-scroll-containers",
    ],
  },
  {
    id: "trusts-the-one-screen-it-checked",
    title: "It trusts the one screen it checked",
    body: "An agent verifies a layout the way it can: one render, one browser, one theme, often a screenshot with scrollbars that only appear while scrolling. CSS has defaults that are invisible in exactly that check — overflow-x-auto quietly scrolls vertically too, and the pixel an underline hangs past its box becomes a scrollbar on someone else's machine. The class that would have prevented it is one word, and nothing on the screen it looked at asked for it. Width is the same blind spot one file over: the cap a page renders under is set in a layout route the agent never opened, so a page that comes out narrow gets a max-w-6xl of its own — which inside a narrower parent does nothing at all, and looks applied.",
    ruleIds: [
      "scroll-on-one-axis-names-the-other",
      "page-container-declares-its-width",
      "declared-width-is-a-token",
    ],
  },
  {
    id: "writes-oversized-files",
    title: "It appends until the file is unreadable",
    body: "Adding to the file already open is the cheapest edit available, and an agent never has to scroll the result. Nothing pushes back at 400 lines, or 900, or 2,000 — and past that point no human reviews the file properly and every later agent edit starts from a worse position, because reading it costs more and landing an edit in the right place is less certain.",
    ruleIds: ["keep-files-readable"],
  },
]

/**
 * The argument for a linter over a prompt. This is the part worth internalising:
 * it is why these are rules and not a paragraph in CLAUDE.md.
 */
export const whyLintNotInstructions = {
  title: "why a linter, and not just instructions",
  points: [
    {
      title: "Instructions are read once, at best",
      body: "A CLAUDE.md or a skill competes for attention with the actual task, and loses — it is skipped when context is tight, skimmed when it is long, and interpreted generously when it is vague. None of that is visible to you: the agent does not report which of your conventions it decided not to apply.",
    },
    {
      title: "A rule is checked every time, on every file",
      body: "A lint run does not get tired, does not run out of context, and does not weigh your convention against the feature it is trying to ship. It applies the same way on the first file and the four-hundredth.",
    },
    {
      title: "The error arrives where the mistake is",
      body: "This is the part that changes agent behaviour. A rule does not say \"follow the design system\" — it says, on the line in question, \"use <Button> from @/components/button\". That is a correction an agent can act on immediately and verify, which is why every message here names the replacement rather than the offence.",
    },
    {
      title: "It survives the people who wrote it",
      body: "Instructions decay as the codebase changes and nobody notices. These rules are generated from records the build validates, so a rule pointing at a component that no longer exists fails CI instead of quietly misleading whoever reads it next.",
    },
  ],
}
