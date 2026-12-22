import type { RuleMeta } from "./types"

/**
 * Tier 3 — hardcoded design values. Always banned, with a documented escape hatch.
 */
export const noHardcodedDesignValuesRule: RuleMeta = {
  id: "no-hardcoded-design-values",
  title: "Design values come from quebi tokens, never from literals",
  navTitle: "Design values",
  summary:
    "No arbitrary values (bg-[#f00], text-[13px]), no raw Tailwind palette scales (text-gray-500), no hex in style props. Use the quebi token that means the thing — and if a value is genuinely domain-mandated, record it as an exception with its justification.",
  severity: "error",
  category: "element-usage",
  tier: 3,
  failureMode:
    "An agent that cannot recall a token name writes the value it can see: `bg-[#0ea5e9]`, `text-gray-500`. It renders identically today, which is exactly why nobody catches it, and it stops following the theme the moment the theme moves.",
  rationale: [
    "A token is a promise that one edit changes every site of a colour, radius, or elevation. A literal opts out of that promise silently: bg-[#0b0f14] looks identical to bg-quebi-bg today and stops matching the day the theme moves, and nothing fails when it does.",
    "Raw palette scales are the same defect wearing a nicer name. text-gray-500 is not a token — it is a hardcoded value with a Tailwind alias, it has no light/dark behaviour of its own, and it is why a page ends up with four almost-identical greys. quebi's tokens (quebi-fg-muted, quebi-fg-subtle, quebi-hairline) resolve per theme; the palette scales do not.",
    "None of this means the answer is grey. Where things have to be told apart — calendars, categories, people, series — quebi has seven data hues, each as a mark and as an ink, stepped for both themes and ordered so neighbours stay apart for a colour-blind reader. Reaching for bg-emerald-500 because the category wants green is the same defect as any other literal; bg-quebi-emerald is the token that means it.",
    "This tier is where an escape hatch has to exist rather than be pretended away. Some values are mandated by something outside the design system — a regulator's colour scale, a partner's brand mark. Those stay literal, and the rule records where and why, so a real carve-out is not indistinguishable from sloppiness.",
  ],
  appliesTo: ["app/**/*.{tsx,jsx,css}", "src/**/*.{tsx,jsx,css}"],
  classPolicy: {
    allowed: [
      "bg-quebi-*",
      "text-quebi-*",
      "bg-quebi-{blue,orange,emerald,amber,pink,violet,rose} (a data hue as a mark), text-quebi-<hue>-ink on bg-quebi-<hue>/10 (as a label)",
      "border-quebi-hairline, border-quebi-rule",
      "rounded-quebi-{s,l}, rounded-full (square is the default)",
      "shadow-quebi-float",
      "text-quebi-{display-xl,display-l,display-m,display-s,title,body,caption,label,…}",
      "text-{xs,sm,base,lg,xl,...}",
      "p-*, m-*, gap-* (the spacing scale)",
    ],
    violating: [
      "bg-[#...], text-[13px], p-[7px] (arbitrary values)",
      "text-gray-500, bg-slate-800 (raw palette scales)",
      "style={{ color: \"#0ea5e9\" }}",
      "rounded-md, rounded-lg (Tailwind's default radii — quebi is square; the exceptions are rounded-quebi-s and rounded-full)",
      "brand-*, ink-*, text-body-* (legacy Cellestial tokens)",
    ],
    note: "The spacing and type scales are tokens too — p-4 and text-sm are fine. It is colour, radius, elevation, and off-scale sizes that must resolve to quebi tokens. A page's max-width is the same species — max-w-6xl is a Tailwind default standing in for max-w-quebi-shell — but it has an argument of its own and a record of its own: declared-width-is-a-token.",
  },
  examples: [
    {
      title: "A hand-built chip with literal values",
      wrong: `<span className="rounded-md bg-[#0ea5e9] px-2 py-1 text-[13px] text-gray-500">
  beta
</span>`,
      right: `import { Badge } from "@/components/badge"

<Badge>beta</Badge>`,
      note: "Three literals and a Tailwind default radius, all to rebuild something the library ships. Tier 3 violations are usually tier 2 violations that went one step further.",
    },
    {
      title: "Translating literals to tokens",
      wrong: `<div className="border border-[#1f2937] bg-[#0b0f14] p-4 text-gray-400">
  <p className="text-[15px] font-medium text-white">Storage</p>
</div>`,
      right: `<div className="border border-quebi-hairline bg-quebi-bg p-4 text-quebi-fg-muted">
  <p className="text-base font-medium text-quebi-fg">Storage</p>
</div>`,
      note: "Same pixels today, and the only version that follows the theme. Note that text-white is a literal too: quebi has a light and a dark theme, and quebi-fg is what flips between them.",
    },
    {
      title: "The exception, and why it is one",
      source: "src/components/energy-class-badge.tsx",
      wrong: `band: {
  // Approximating the EU energy-label scale with palette tokens
  A: "bg-emerald-600 text-white",
  B: "bg-lime-500 text-black",
}`,
      right: `band: {
  // Official EU energy-label scale (Regulation (EU) 2017/1369, dark-green A ->
  // red G). These colours ARE the label, not quebi brand colours: a token that
  // shifted with the theme would make the chip wrong, not just off-brand.
  A: "bg-[#00843d] text-quebi-fg",
  B: "bg-[#4caf30] text-black",
}`,
      note: "The literal is right here and the token is wrong — which is exactly why the exception has to be written down next to the rule instead of argued case by case in review.",
    },
  ],
  exceptions: [
    {
      scope: "The component layer: your components, copied from ui-lib or written alike (components/ui/**)",
      paths: ["components/ui/**", "src/components/**"],
      reason:
        "This is the component layer, where design values are decided rather than consumed — a danger state on red-500, a Badge intent on emerald-500 is a component choosing its palette, on purpose. Restyling your copy to your own tokens and colours is the intended use: change the values there, once, and every use of the component follows. The rule is about the code that uses the components, which should not be choosing them again.",
    },
    {
      scope: "energy-class-badge.tsx — the seven A-G band colours",
      paths: ["src/components/energy-class-badge.tsx", "components/ui/energy-class-badge.tsx"],
      reason:
        "The EU energy-label colour scale is specified by regulation. The colours are domain-semantic — they identify the efficiency band the way the letter does — so they must not move with the quebi theme. The surrounding chip (radius, font, neutral fallback, text colours) is on quebi tokens, and the letter is always rendered as text so colour is never the sole signal.",
    },
    {
      scope: "Third-party brand marks (e.g. a provider's logo colour in an integration tile)",
      reason:
        "A partner's brand colour is not ours to theme. Keep it literal, next to a comment naming the brand, and keep everything around it on tokens.",
    },
  ],
  enforcement: {
    kind: "lint",
    // Both string kinds again: quebi components keep their classes in
    // tailwind-variants objects and cn() calls, so checking only JSX attributes
    // would miss the code this rule is most about — including the
    // energy-class-badge band colours its own exception is written for.
    biome: {
      via: "plugin",
      pattern: `or { string(), JsxString() } as $value where {
  $value <: r".*(?:\\[#[0-9a-fA-F]{3,8}\\]|\\[[0-9]+(?:px|rem|em)\\]|\\b(?:bg|text|border|ring|fill|stroke|from|via|to)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\\b).*"`,
    },
    message:
      "Hardcoded design value. Use a quebi token: colours -> bg-quebi-*/text-quebi-*/border-quebi-hairline, radii -> none (square) or rounded-quebi-s, elevation -> shadow-quebi-float. Raw palette scales (text-gray-500) are hardcoded values too — they do not follow the theme. See https://ui-lib.quebi.de/rules/no-hardcoded-design-values",
    grep: "\\[#[0-9a-fA-F]{3,8}\\]|\\b(bg|text|border|ring|fill|stroke)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}",
    note: "The check reads .tsx/.jsx only, so a hex in a stylesheet slips past — pair it with a CSS-side check everywhere except the file that defines your theme. A value mandated from outside the design system is not always a whole file you can except, so the last snippet shows how to claim that carve-out inline.",
  },
  tags: ["tokens", "tailwind", "theming", "tier-3"],
}
