/**
 * The published texts say the copy is the consumer's (task #233).
 *
 * An agent in a consuming project read its copied components as "vendored
 * ui-lib files that must match the registry byte for byte", built a check to
 * enforce that, and declined the change it had been asked to make. It got the
 * idea from us: exception reasons that called the component source "vendored",
 * "not yours to re-token" and "the library's problem", and an install section
 * that stopped at "write `source` into the project" without saying whose it
 * then was. This pins both halves — the section is published, and the phrases
 * do not come back.
 */
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { rulesLlmsSection, rulesSkillSection } from "../scripts/api/rules"
import { ruleGroups } from "../src/registry/rules/groups"
import { rulesRegistry } from "../src/registry/rules"
import {
  OWNERSHIP_TITLE,
  ownershipMarkdown,
  PRINCIPLES_SCOPE,
} from "../src/registry/ownership"

const REPO = join(import.meta.dir, "..")
const read = (path: string) => readFileSync(join(REPO, path), "utf8")

/**
 * Wording that frames the component files as someone else's code. "The dialog
 * is not yours" in no-browser-dialogs stays: it is about the browser's dialog,
 * not about a copied file, which is why the list names phrases, not the word.
 */
const DENIALS = [
  /vendored/i,
  /you did not write it/i,
  /not yours to/i,
  /the library's problem/i,
  /without forking/i,
  /dependency, not yours/i,
  /wherever you pasted/i,
]

describe("the component source is the consumer's to adapt", () => {
  test("no rule record calls it someone else's code", () => {
    // Every string a record publishes — summaries, messages, exception scopes
    // and reasons, notes — is in its JSON, which is what /api/rules.json serves.
    const published = JSON.stringify(rulesRegistry)
    expect(DENIALS.filter((phrase) => phrase.test(published)).map(String)).toEqual([])
  })

  test("the ownership section says to edit, extend and not to sync", () => {
    const section = ownershipMarkdown(2)
    expect(section).toContain(`## ${OWNERSHIP_TITLE}`)
    expect(section).toMatch(/restyle/i)
    expect(section).toMatch(/add or remove parts/i)
    expect(section).toMatch(/new components the same way/i)
    expect(section).toMatch(/byte for byte/i)
    expect(section).toMatch(/opt-in merge/i)
    expect(DENIALS.filter((phrase) => phrase.test(section)).map(String)).toEqual([])
  })

  test("llms.txt and the skill render it next to the install steps", () => {
    // Both are generated into public/, which is not committed, so the check
    // is on the generator: each one renders the shared section.
    expect(read("scripts/api/discovery.ts")).toContain("ownershipMarkdown(2)")
    expect(read("scripts/api/skill.ts")).toContain("ownershipMarkdown(2)")
    expect(read("README.md")).toContain(`### ${OWNERSHIP_TITLE}`)
  })

  test("the mottos are printed with what they are about", () => {
    const mottos = ruleGroups.map((group) => group.principle)
    expect(mottos).toContain("Layout is yours. Appearance is the library's.")
    for (const section of [rulesLlmsSection().join("\n"), rulesSkillSection()]) {
      const scope = section.indexOf(PRINCIPLES_SCOPE)
      expect(scope).toBeGreaterThanOrEqual(0)
      // Before the first motto, so it is read first.
      for (const motto of mottos) {
        const at = section.indexOf(motto)
        if (at >= 0) expect(scope).toBeLessThan(at)
      }
    }
  })
})
