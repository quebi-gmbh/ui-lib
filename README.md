# ui-lib

quebi's public React component library — **104 components** built on
[`react-aria-components`](https://react-spectrum.adobe.com/react-aria/) and Tailwind CSS v4,
styled with the quebi design system. Copy-paste source, no package install required; every
component is self-contained.

🌐 **[ui-lib.quebi.de](https://ui-lib.quebi.de)** — live gallery with examples and source.

## Using a component

### Humans

Browse the [gallery](https://ui-lib.quebi.de/components), open a component, and copy its source
from the **Source** panel. Resolve the dependencies listed on the page.

### shadcn CLI

Components are published as a shadcn-compatible registry. The CLI pulls a component and all of its
dependencies automatically:

```sh
npx shadcn@latest add https://ui-lib.quebi.de/r/button.json
```

Every component pulls in the `quebi-theme` item, which writes `styles/quebi-theme.css` — the tokens,
utilities and fonts its classes resolve against. Import it once, after Tailwind, in your main
stylesheet:

```css
@import "tailwindcss";
@import "./styles/quebi-theme.css"; /* path relative to this file */
```

### AI agents

The library ships a static, fetchable API designed for coding agents — no scraping, no auth.

Start at **[ui-lib.quebi.de/llms.txt](https://ui-lib.quebi.de/llms.txt)**, which documents the
full workflow. In short:

| Endpoint | What |
|---|---|
| `/llms.txt` | Agent entry point and instructions |
| `/api/index.json` | Full catalog: every component with metadata, `dependencies`, `registryDependencies` |
| `/api/components/<name>.json` | One component: metadata + inlined raw `source` + highlighted HTML |
| `/api/components/<name>.tsx` | Raw, copy-paste-ready source |
| `/api/registry.json` | shadcn registry index |
| `/r/<name>.json` | shadcn registry item |
| `/api/rules.json` | Usage rules: when a raw HTML element is allowed and what to import instead |
| `/api/rules/<id>.json` | One rule: rationale, wrong/right pair, exceptions, runnable checks |
| `/api/rules/biome.jsonc` | Every rule as one Biome config, exceptions applied |
| `/api/rules/plugins/<id>.grit` | The GritQL plugin for a rule Biome has no built-in for |

A typical agent flow:

1. `GET /api/index.json`, match the user's need against `name`/`description`/`tags`.
2. `GET /api/components/<name>.json`, write its `source` into the project.
3. Recursively resolve `registryDependencies` (sibling components + the shared `lib/utils` helper).
4. Install the npm `dependencies`.

Or just have the agent run the `npx shadcn add <url>` command above, which resolves all of that.

### You own the copy

Copying a component is the point, not a step before using it. Once its source is in your project
it is your code, the same as anything else you wrote.

- **Make it yours.** Restyle it to your own design — your tokens, colours, radii and spacing — and
  add or remove parts as you need: drop a variant you never use, add a prop, split a long file.
- **Write new components the same way.** Something the library does not have is a new file next to
  the others, built on the same conventions: react-aria-components underneath, `cn` from
  `@/lib/utils`, design values as theme tokens.
- **A copy is not expected to match the registry.** Do not check copied files byte for byte
  against the registry, and do not refuse an edit because a file came from here. Fetching a newer
  version is an opt-in merge into your copy, not an update that overwrites it.

The same section is published in `llms.txt` and the Claude skill, from `src/registry/ownership.ts`.

## Rules

> **Layout is yours. Appearance is the library's.**
>
> That is about app code that *uses* the components. The component files themselves are yours to
> adapt — see "You own the copy" above.

[ui-lib.quebi.de/rules](https://ui-lib.quebi.de/rules) documents when a raw HTML element is allowed
in an app that uses ui-lib, and which component to import when it is not — in three tiers:
interactive and semantic elements (`button`, `input`, `a`, `dialog`, …) are always the library's;
layout elements (`div`, `span`, `section`, …) are yours as long as their classes only lay things
out; design values are always quebi tokens.

Rules are registry records (`src/registry/rules/*.rule.ts`), not prose: the page, the JSON
endpoints, `llms.txt` and the Claude skill all render from the same data, each rule names its
replacement component and its documented exceptions, and the build fails if a rule points at a
component that no longer exists.

The checks are generated from those same records rather than written alongside them. **Biome**
carries them two ways: the element rule is its built-in `noRestrictedElements`, configured from the
same replacement table the page renders, and the rest ship as **GritQL plugins**. Everything is
published ready to drop in — [`/api/rules/biome.jsonc`](https://ui-lib.quebi.de/api/rules/biome.jsonc)
plus one `.grit` file per plugin rule — with each documented exception applied: `overrides` for the
built-in rule, `$filename` guards inside the pattern for the plugins, because Biome's overrides do
not scope plugins.

ui-lib runs the rules on itself. `bun run lint` checks this repo with a config generated from the
same records (`biome.jsonc` + `ui-lib-rules/*.grit`, both committed and both rebuilt by
`bun run generate:lint`), and a pre-commit hook runs it on staged files. The gallery under
`src/routes/` gets every rule at full strength — it is a real React Router app built out of these
components, and it is the standing proof that the rules are livable. The scope decisions for the
other two kinds of code here (the gallery examples, the component source) live in
`scripts/generate-lint-config.ts`, each naming the rules it relaxes and why.

## Development

Requires [Bun](https://bun.sh).

```sh
bun install
bun run dev        # dev server (regenerates the API first)
bun run lint       # this repo, checked against the rules it publishes
bun run lint:fix   # the same, applying Biome's safe fixes
bun run test       # rule suite + component behaviour tests (rendered in happy-dom)
bun run build      # generate API + typecheck + production build
```

`bun install` installs the pre-commit hook (lefthook), which lints staged files and, when a rule
record is in the commit, checks that the generated config came with it. It is a convenience, not a
gate — `git commit --no-verify` skips it, and CI runs the same lint over the whole tree. If a
global `core.hooksPath` is set, as some dev containers do, git ignores `.git/hooks` and there is
nowhere to install it; `bun install` says so and carries on, and `bun run lint` is the same check by
hand.

`bun run test` covers two things. The rule suite under `tests/` runs every check through the real
Biome CLI with the generated config and plugins — the same artifacts consumers download — and
checks it for true and false positives and negatives, with each known blind spot asserted as a miss
so the list only shrinks deliberately.

`tests/components/` covers component behaviour, rendered in a real DOM. `bunfig.toml` preloads
`tests/dom.ts`, which registers happy-dom's globals, React Testing Library's cleanup and the
jest-dom matchers before any test file loads, so a test just imports `@testing-library/react` and
renders. What is tested there is behaviour that types and lint cannot see and that breaks silently —
Gallery's paging and selection, Link's router bypass for `mailto:`/`tel:`/external hrefs,
EnergyClassBadge's letter-as-text guarantee, ConformField staying editable when Conform supplies a
default value — not styling. A new component does not need a test file; a stateful one, or one with
a rule attached to its markup, does.

The site is a Vite + React Router SPA that auto-deploys to GitHub Pages on merge to `main`.

### Pull requests

Every PR targets `main`, and CI fails the ones that do not. The repo squash-merges, so a branch that
has already landed keeps its name and its tip on the remote while its content sits on `main` under a
different sha — merging into one is green, silent and lands the work nowhere. Two guards close that:
the repo has `delete_branch_on_merge` on, so a merged branch stops existing as a base at all, and the
`base-branch` job in `.github/workflows/ci.yml` states the rule where a reader can see it. If you
branched a follow-up from a task branch, rebase it onto `main` before opening the PR.

### Project layout

```
src/components/      component source (what gets shipped/copy-pasted) — nothing else
src/registry/        per-component metadata (*.meta.ts) + live gallery examples (*.examples.tsx)
src/registry/rules/  usage rule records (*.rule.ts) behind /rules and /api/rules*.json
tests/               rule suite (bun test): selectors, exceptions, generated config
tests/components/    component behaviour tests, rendered in happy-dom (see tests/dom.ts)
src/routes/          the SPA pages (landing, gallery, component detail, rules)
src/site/            the SPA's own chrome (header, footer, sidebars, code block) — app code,
                     linted at full strength like src/routes/
scripts/generate-api.ts   builds the static AI-discovery API from source
scripts/generate-lint-config.ts  builds this repo's own biome.jsonc + ui-lib-rules/*.grit
biome.jsonc          generated — the rules, scoped to this repo (do not edit by hand)
ui-lib-rules/        generated — the GritQL plugins biome.jsonc loads
```

### Adding a component

See the [`add-component`](.claude/skills/add-component/SKILL.md) skill — it documents the
source → meta → examples → register workflow, the quebi styling rules, and the self-contained
dependency conventions. The static API and shadcn registry are generated automatically from the
registry at build time (never hand-edit `public/api` or `public/r`).

## License

[MIT](LICENSE) © quebi GmbH. Use the components freely, commercially or otherwise.

## Thanks

Hosted for free on [GitHub Pages](https://pages.github.com/) — thank you, GitHub.
