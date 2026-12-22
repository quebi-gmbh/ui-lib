/**
 * Every published GritQL plugin compiles in the Biome this repo runs (task #251).
 *
 * Biome 2.5.13 stopped compiling a pattern that named `JsxElement`'s `children`
 * slot, and said so with one bare line — "Failed to compile the Grit plugin" —
 * that names no plugin. Worse, one plugin that fails to load stops the whole
 * `biome lint` run: a consumer who installed the current Biome got no linting
 * at all, from any rule. Nothing here noticed, because the lockfile still
 * pinned 2.5.10 and so CI never ran the Biome consumers were getting.
 *
 * The rule suite in `tests/harness.ts` would have failed too — but as a few
 * hundred assertions about rules not firing, with the cause in a stderr nobody
 * reads. This file asks the one question directly, a plugin at a time, so the
 * failure names the plugin:
 *
 * - each committed `ui-lib-rules/*.grit` (what this repo lints itself with), and
 * - each plugin as `renderGritPlugin` writes it for `/api/rules/plugins/` (what
 *   a consumer downloads — generated, not committed, so it is rendered here).
 *
 * `BIOME_BIN` points the check at another Biome binary. The
 * `biome-latest` workflow uses it to run this file against whatever Biome was
 * released this week, so the next 2.5.13 is a red scheduled run in this repo
 * rather than a consumer's broken lint.
 */
import { describe, expect, test } from "bun:test"
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pluginRules, renderGritPlugin } from "../src/registry/rules/checks"
import { rulesRegistry } from "../src/registry/rules"

const REPO = join(import.meta.dir, "..")
const BIOME = process.env.BIOME_BIN ?? join(REPO, "node_modules", ".bin", "biome")

/** A file with JSX in it, so the plugin is not only compiled but run over a tree. */
const SAMPLE = `export function Sample() {\n  return <div className="p-4">hello</div>\n}\n`

/**
 * Load one plugin, alone, in an empty project and lint a trivial file with it.
 * Returns what went wrong, or `null` when Biome loaded it and finished cleanly.
 */
function loadFailure(source: string): string | null {
  const dir = mkdtempSync(join(tmpdir(), "quebi-plugin-compile-"))
  try {
    writeFileSync(join(dir, "plugin.grit"), source)
    writeFileSync(
      join(dir, "biome.json"),
      JSON.stringify({
        plugins: ["./plugin.grit"],
        linter: { enabled: true, rules: { recommended: false } },
      }),
    )
    writeFileSync(join(dir, "sample.tsx"), SAMPLE)
    const run = Bun.spawnSync([BIOME, "lint", "sample.tsx"], {
      cwd: dir,
      stdout: "pipe",
      stderr: "pipe",
    })
    const output = `${run.stdout.toString()}\n${run.stderr.toString()}`
    if (/Failed to compile|loading of plugins/i.test(output) || run.exitCode !== 0) {
      return output.trim() || `biome exited with ${run.exitCode}`
    }
    return null
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const committedDir = join(REPO, "ui-lib-rules")
const committed = readdirSync(committedDir)
  .filter((file) => file.endsWith(".grit"))
  .sort()
  .map((file) => [file, readFileSync(join(committedDir, file), "utf8")] as const)

const published = pluginRules(rulesRegistry).map(
  (rule) => [`${rule.id}.grit`, renderGritPlugin(rule)] as const,
)

describe(`every GritQL plugin compiles (${BIOME === join(REPO, "node_modules", ".bin", "biome") ? "node_modules Biome" : BIOME})`, () => {
  test("there are plugins to check", () => {
    // An empty list would pass every test below by checking nothing.
    expect(committed.length).toBeGreaterThan(0)
    expect(published.length).toBe(committed.length)
  })

  for (const [file, source] of committed) {
    test(`ui-lib-rules/${file}`, () => {
      expect(loadFailure(source)).toBeNull()
    })
  }

  for (const [file, source] of published) {
    // Identical to the committed file in a tree whose generated config is in
    // sync (tests/config.test.ts checks that) — loaded only when it is not, so
    // the suite does not spawn the same Biome run twice.
    if (committed.some(([name, text]) => name === file && text === source)) continue
    test(`/api/rules/plugins/${file}`, () => {
      expect(loadFailure(source)).toBeNull()
    })
  }

  test("a plugin that does not compile is reported, not passed", () => {
    // The check itself, against this Biome: if a future release reported a
    // load failure some other way, every test above would go quietly green.
    const broken = "language js;\nJsxElement() as $el where { register_diagnostic(span=$el, message=\"x\") nope }\n"
    expect(loadFailure(broken)).not.toBeNull()
  })
})
