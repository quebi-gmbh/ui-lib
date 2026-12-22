import { metaRegistry } from "./meta"
import type { ComponentMeta } from "./types"
import { componentCategories, type ComponentCategory } from "./categories"

export interface CategoryGroup {
  category: ComponentCategory
  components: ComponentMeta[]
}

/**
 * Components grouped by category: groups in the canonical order declared in
 * ./categories.ts, members alphabetical within a group, and categories with
 * nothing in them left out — so a filtered list produces only the groups that
 * still have a hit.
 *
 * A component's nav group is its `category` and nothing else. It used to be
 * computed: anything tagged `conform` was moved into a Conform bucket, which
 * also swept up Data Table and Table Controls, neither of which is a Conform
 * variant — they merely mention Conform among the things they support. The
 * Conform variants now carry `category: "Conform"` themselves.
 *
 * Typed against `ComponentMeta` and defaulting to `metaRegistry`, not
 * `ComponentEntry` and `registry`. Every field the catalog reads — `name`,
 * `description`, `category`, `tags`, `slug` — is plain data from a `*.meta.ts`
 * file, so grouping has no reason to reach `./index` and pull the live examples
 * of all 154 components in behind it. That import was the second edge into the
 * trap task #171 describes: a page that only counts components was loading
 * every chart and the whole Conform stack to do it. `ComponentEntry` extends
 * `ComponentMeta`, so a caller holding entries still passes them in unchanged.
 */
export function groupByCategory(components: ComponentMeta[] = metaRegistry): CategoryGroup[] {
  const byCategory = new Map<ComponentCategory, ComponentMeta[]>()
  for (const c of components) {
    const list = byCategory.get(c.category) ?? []
    list.push(c)
    byCategory.set(c.category, list)
  }
  return componentCategories.flatMap((category) => {
    const list = byCategory.get(category)
    if (!list) return []
    return [{ category, components: [...list].sort((a, b) => a.name.localeCompare(b.name)) }]
  })
}

/**
 * How well a component answers a query: 0 when its name starts with it (or a
 * word in its name does), 1 when the name contains it anywhere, 2 when only
 * the description, category or tags do. Lower is better. Assumes the component
 * matched `filterComponents` at all.
 */
export function matchRank(query: string, component: ComponentMeta): number {
  const q = query.trim().toLowerCase()
  const name = component.name.toLowerCase()
  if (!q) return 0
  if (name.startsWith(q) || name.split(/\s+/).some((word) => word.startsWith(q))) return 0
  if (name.includes(q)) return 1
  return 2
}

/** One heading in the sidebar's search results: a category, or the loose matches after them. */
export interface SearchGroup {
  /** Stable key for the disclosure: the category, or `OTHER_MATCHES`. */
  key: string
  label: string
  components: ComponentMeta[]
}

/** The key of the trailing group of components that match only outside their name. */
export const OTHER_MATCHES = "other-matches"

/**
 * Search results, ranked and grouped. A component whose *name* matches the
 * query (`matchRank` 0 or 1) is grouped by category as usual — a group with a
 * prefix match ahead of one with only a substring match, ties in canonical
 * order, and inside a group prefix matches first. A component that matched
 * only on its description, category or tags goes into one trailing "other
 * matches" group, alphabetical. So "date" lists every Date-something before
 * the Color Field, Commit Graph, Filter Bar and Server Table that merely
 * mention dates — they are still found, just after what was asked for.
 *
 * With an empty query this is `groupByCategory` unchanged.
 */
export function groupSearchResults(query: string, matches: ComponentMeta[]): SearchGroup[] {
  const asSearchGroup = (g: CategoryGroup): SearchGroup => ({
    key: g.category,
    label: g.category,
    components: g.components,
  })
  if (!query.trim()) return groupByCategory(matches).map(asSearchGroup)

  const named = matches.filter((c) => matchRank(query, c) < 2)
  const others = matches.filter((c) => matchRank(query, c) === 2)
  const ranked = groupByCategory(named).map((group) => {
    // Stable sorts throughout, so equal ranks keep the order they arrived in.
    const components = [...group.components].sort(
      (a, b) => matchRank(query, a) - matchRank(query, b),
    )
    const best = Math.min(...components.map((c) => matchRank(query, c)))
    return { group: asSearchGroup({ ...group, components }), best }
  })
  const groups = ranked.sort((a, b) => a.best - b.best).map(({ group }) => group)
  if (others.length > 0) {
    groups.push({
      key: OTHER_MATCHES,
      label: "other matches",
      components: [...others].sort((a, b) => a.name.localeCompare(b.name)),
    })
  }
  return groups
}

/** Filter components by a free-text query over name, description, category, and tags. */
export function filterComponents(
  query: string,
  components: ComponentMeta[] = metaRegistry,
): ComponentMeta[] {
  const q = query.trim().toLowerCase()
  if (!q) return components
  return components.filter((c) =>
    [c.name, c.description, c.category, ...c.tags].join(" ").toLowerCase().includes(q),
  )
}
