/**
 * What the library is for, said once and rendered everywhere an agent or a
 * person learns how to add a component: `llms.txt`, the Claude skill, the
 * README and the home page.
 *
 * It exists because an agent in a consuming project read the copied component
 * files as "vendored ui-lib files that must match the registry byte for byte",
 * built a check to enforce it, and then declined the change it had been asked
 * to make (task #233). Nothing this repo published said otherwise, and the lint
 * exception reasons said "not yours" and "the library's problem" about exactly
 * those files. The point of copying a component is to make it yours.
 *
 * `tests/ownership-copy.test.ts` checks that the published texts carry this and
 * do not carry the phrases that taught the opposite.
 */

export const OWNERSHIP_TITLE = "You own the copy"

/** One paragraph of lede, then the points, as markdown. */
export const OWNERSHIP_LEDE =
  "Copying a component is the point, not a step before using it. Once its source is in your project it is your code, the same as anything else you wrote."

export const OWNERSHIP_POINTS: { title: string; body: string }[] = [
  {
    title: "Make it yours",
    body: "Restyle it to your own design — your tokens, colours, radii and spacing — and add or remove parts as you need: drop a variant you never use, add a prop, split a long file.",
  },
  {
    title: "Write new components the same way",
    body: "Something the library does not have is a new file next to the others, built on the same conventions: react-aria-components underneath, `cn` from `@/lib/utils`, design values as theme tokens. It is no less a component for not coming from the registry.",
  },
  {
    title: "A copy is not expected to match the registry",
    body: "Do not check copied files byte for byte against `/api/components/<name>.json`, and do not refuse an edit because a file came from here — a sync check like that is the wrong design for a consuming project. Fetching a newer version is an opt-in merge into your copy, not an update that overwrites it.",
  },
  {
    title: "The rules are about the code that uses the components",
    body: "\"Layout is yours. Appearance is the library's.\" and \"Validation is yours. Wiring is the library's.\" describe app code: use the component instead of rebuilding its appearance or its wiring beside it. The component files are the layer where appearance and wiring live, and that layer is yours to adapt.",
  },
]

/** The section as markdown, under a heading of the given depth. */
export function ownershipMarkdown(depth: number): string {
  return [
    `${"#".repeat(depth)} ${OWNERSHIP_TITLE}`,
    "",
    OWNERSHIP_LEDE,
    "",
    ...OWNERSHIP_POINTS.map((point) => `- **${point.title}.** ${point.body}`),
    "",
  ].join("\n")
}

/**
 * Said next to the two mottos wherever they are printed, so neither can be read
 * as a claim about who owns the component files.
 */
export const PRINCIPLES_SCOPE =
  "The principles below are about app code that uses the components. The component files themselves — copied from here or written alike — are yours to adapt."
