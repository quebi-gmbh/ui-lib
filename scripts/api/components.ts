/**
 * The component half of the generated API.
 *
 * For every entry in the metadata registry: the raw source, its Shiki HTML, the
 * per-component JSON an agent fetches, and the shadcn registry item. Plus the
 * shared `@/lib/*` modules those components import, emitted as registry items of
 * their own so a copied component never lands with a dangling import.
 *
 * Nothing here is hand-written JSON: metadata comes from the registry, and
 * dependencies are read out of the `.tsx` files.
 */
import { existsSync } from "node:fs"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { metaRegistry } from "../../src/registry/meta"
import { messageDocs } from "../../src/registry/messages-docs"
import {
  BASE_URL,
  COMPONENTS_DIR,
  COMPONENTS_OUT,
  type Highlight,
  REGISTRY_OUT,
  SRC_DIR,
} from "./context"

/**
 * Parse module specifiers out of source — `import … from` and `export … from`
 * alike.
 *
 * The re-export half matters because it is an edge in the dependency graph that
 * looks like nothing: a component whose only reference to a sibling is
 * `export { X } from "@/components/sibling"` would otherwise ship with
 * `registryDependencies` that do not mention the sibling, and land in a
 * consumer's project with a dangling import. There is one such statement in the
 * library today (`table-shell` re-exports `TABLE_BAND_HEIGHT` from `table`) and
 * it happens to import the same module normally as well, so nothing was wrong —
 * which is exactly the kind of thing that stops being true quietly.
 */
/*
 * The statement has to open its line. Without that anchor the pattern also read
 * prose: `lib/utils.ts` says, in a doc comment, "import `tv` from here, never
 * from "tailwind-variants" directly", and the backtick after `import` was taken
 * for a quote — so `tv`, an unrelated hapi plugin on npm, was published as a
 * dependency of `lib-utils` and installed by every `shadcn add`. A comment line
 * starts with `*` or `//`, a real import with the keyword.
 */
export function parseImports(source: string): string[] {
  const re = /^[ \t]*(?:import|export)\s+(?:type\s+)?(?:[^"'`]+\s+from\s+)?["'`]([^"'`]+)["'`]/gm
  return [...new Set([...source.matchAll(re)].map((match) => match[1]))]
}

/** kebab id for a lib module (lib/utils -> "lib-utils") used as a registry name. */
function libName(libPath: string) {
  return libPath.split("/").join("-")
}

/**
 * Split parsed imports into:
 *  - dependencies:         npm packages
 *  - componentDeps:        sibling ui-lib components (slugs)
 *  - libDeps:              shared lib modules (e.g. "lib/utils"), shipped as
 *                          their own registry items so components stay self-contained
 */
function classifyDeps(specs: string[], allSlugs: Set<string>) {
  const dependencies = new Set<string>()
  const componentDeps = new Set<string>()
  const libDeps = new Set<string>()

  for (const spec of specs) {
    if (spec.startsWith("@/components/")) {
      const slug = spec.replace("@/components/", "")
      if (allSlugs.has(slug)) componentDeps.add(slug)
    } else if (spec.startsWith("@/lib/")) {
      // Shared helper (e.g. @/lib/utils) — ship it as a registry dependency
      // rather than duplicating it into every component.
      libDeps.add(spec.replace("@/", ""))
    } else if (spec.startsWith("@/") || spec.startsWith(".")) {
      // Other internal import — bundled with the source, not an npm package.
    } else {
      // Bare specifier → npm package. Normalize scoped/subpath to the package name.
      const pkg = spec.startsWith("@")
        ? spec.split("/").slice(0, 2).join("/")
        : spec.split("/")[0]
      dependencies.add(pkg)
    }
  }
  return {
    dependencies: [...dependencies].sort(),
    componentDeps: [...componentDeps].sort(),
    libDeps: [...libDeps].sort(),
  }
}

/**
 * The registry dependencies of one component's source: the sibling slugs it
 * imports plus the `@/lib/*` modules, in the shape written into
 * `registryDependencies`.
 *
 * Exported because one edge of that graph is a guarantee rather than an
 * artefact — `server-table` must not pull `data-table` in behind it, or
 * `npx shadcn add server-table` lands a client row model the component never
 * runs. `tests/registry-dependencies.test.ts` asserts it, and it asserts it
 * through this function rather than by reading `public/api/`, which is a build
 * output and gitignored. Sharing the function is the point: a test against a
 * second copy of the logic would pass while the emitted JSON said otherwise.
 */
export function registryDependenciesFor(source: string, allSlugs: Set<string>): string[] {
  const { componentDeps, libDeps } = classifyDeps(parseImports(source), allSlugs)
  return [...componentDeps, ...libDeps.map(libName)].sort()
}

/** One component's source and its build-time HTML, for the generated bake module. */
export interface ComponentSource {
  slug: string
  source: string
  highlighted: string
}

/** An entry in the shadcn registry index. */
export interface RegistryIndexEntry {
  name: string
  title: string
  url: string
}

/**
 * Emit every component, the shared libs they pull in, and the generated module
 * that bakes source into the prerendered detail pages.
 */
export async function emitComponents(highlight: Highlight): Promise<{
  catalog: unknown[]
  registryIndex: RegistryIndexEntry[]
  sources: ComponentSource[]
}> {
  const allSlugs = new Set(metaRegistry.map((m) => m.slug))
  const catalog: unknown[] = []
  const registryIndex: RegistryIndexEntry[] = []
  // Shared lib modules referenced by any component — emitted once at the end.
  const usedLibs = new Set<string>()
  // slug -> { source, highlighted } baked into a TS module so the detail page
  // renders source into static HTML at SSG build (no runtime fetch).
  const sources: ComponentSource[] = []

  for (const meta of metaRegistry) {
    const srcPath = join(COMPONENTS_DIR, `${meta.slug}.tsx`)
    if (!existsSync(srcPath)) {
      throw new Error(`Missing source for "${meta.slug}": ${srcPath}`)
    }
    const source = await readFile(srcPath, "utf8")
    const { dependencies, componentDeps, libDeps } = classifyDeps(
      parseImports(source),
      allSlugs,
    )
    for (const lib of libDeps) usedLibs.add(lib)

    // registryDependencies in our JSON lists both sibling components and the
    // shared libs the component needs — everything that must be pulled too.
    const registryDependencies = registryDependenciesFor(source, allSlugs)

    const files = {
      source: `/api/components/${meta.slug}.tsx`,
      meta: `/api/components/${meta.slug}.json`,
      html: `/api/components/${meta.slug}.html`,
      registryItem: `/r/${meta.slug}.json`,
    }

    // 1. raw source
    await writeFile(join(COMPONENTS_OUT, `${meta.slug}.tsx`), source)

    // 2. syntax-highlighted HTML (Shiki, build-time)
    const highlighted = highlight(source)
    await writeFile(join(COMPONENTS_OUT, `${meta.slug}.html`), highlighted)

    // 3. per-component metadata (source + highlighted HTML inlined so the
    //    detail page and agents get everything in one fetch)
    const componentJson = {
      ...meta,
      // The keys behind `messages`, with their English — what an agent writing
      // a translation for this component needs, in the same fetch.
      ...(meta.messages ? { messageKeys: messageDocs(meta.messages) } : {}),
      dependencies,
      registryDependencies,
      files,
      source,
      highlighted,
    }
    await writeFile(
      join(COMPONENTS_OUT, `${meta.slug}.json`),
      JSON.stringify(componentJson, null, 2),
    )

    // 3. shadcn-compatible registry item.
    // registryDependencies become full URLs so `npx shadcn add` resolves them.
    const registryItem = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: meta.slug,
      type: "registry:component",
      title: meta.name,
      description: meta.description,
      dependencies,
      registryDependencies: [
        `${BASE_URL}/r/${THEME_ITEM}.json`,
        ...componentDeps.map((slug) => `${BASE_URL}/r/${slug}.json`),
        ...libDeps.map((lib) => `${BASE_URL}/r/${libName(lib)}.json`),
      ],
      files: [
        {
          path: `components/${meta.slug}.tsx`,
          content: source,
          type: "registry:component",
          target: `components/ui/${meta.slug}.tsx`,
        },
      ],
    }
    await writeFile(
      join(REGISTRY_OUT, `${meta.slug}.json`),
      JSON.stringify(registryItem, null, 2),
    )

    catalog.push({ ...meta, dependencies, registryDependencies, files })
    registryIndex.push({
      name: meta.slug,
      title: meta.name,
      url: `${BASE_URL}/r/${meta.slug}.json`,
    })
    sources.push({ slug: meta.slug, source, highlighted })
  }

  // One generated TS module per component: its own source + Shiki markup, baked
  // into the prerendered HTML by the detail page.
  //
  // One module per slug rather than one `Record<slug, …>` for all of them.
  // Highlighted markup is enormous — the combined map was 9.6 MB of source, and
  // because a `Record` literal is a single binding, importing it to read one
  // entry pulled all 152 into the route chunk. That, not the examples, was the
  // bulk of the 9.29 MB chunk measured in task #171. Split per slug, the page
  // loads only the component it is showing.
  const sourcesDir = join(SRC_DIR, "registry/sources")
  await rm(sourcesDir, { recursive: true, force: true })
  await mkdir(sourcesDir, { recursive: true })
  for (const s of sources) {
    const mod = [
      "// AUTO-GENERATED by scripts/generate-api.ts. Do not edit.",
      `export const source = ${JSON.stringify(s.source)}`,
      `export const highlighted = ${JSON.stringify(s.highlighted)}`,
      "",
    ].join("\n")
    await writeFile(join(sourcesDir, `${s.slug}.generated.ts`), mod)
  }

  // Emit a registry item for each shared lib module a component depends on,
  // so components stay self-contained (no dangling @/lib import).
  for (const lib of [...usedLibs].sort()) {
    // A shared helper is usually a `.ts`, but it is allowed to render: the
    // width a control reserves for its own label is a `<span>` stack, and it is
    // shared by three components rather than owned by one. Resolving both
    // extensions is what keeps that a lib instead of a copy in each file, and
    // the emitted `path` carries whichever it is — a consumer's `lib/foo.ts`
    // holding JSX would not compile.
    const libExtension = existsSync(join(SRC_DIR, `${lib}.tsx`)) ? "tsx" : "ts"
    const libSrcPath = join(SRC_DIR, `${lib}.${libExtension}`)
    if (!existsSync(libSrcPath)) {
      throw new Error(`Component depends on @/${lib} but ${libSrcPath} is missing`)
    }
    const libSource = await readFile(libSrcPath, "utf8")
    const { dependencies } = classifyDeps(parseImports(libSource), allSlugs)
    const name = libName(lib)

    const libItem = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name,
      type: "registry:lib",
      title: lib,
      description: `Shared helper (${lib}) required by ui-lib components.`,
      dependencies,
      registryDependencies: [],
      files: [
        {
          path: `${lib}.${libExtension}`,
          content: libSource,
          type: "registry:lib",
          target: `${lib}.${libExtension}`,
        },
      ],
    }
    await writeFile(join(REGISTRY_OUT, `${name}.json`), JSON.stringify(libItem, null, 2))
    registryIndex.push({ name, title: lib, url: `${BASE_URL}/r/${name}.json` })
  }

  const themeCss = await readFile(join(SRC_DIR, "quebi-theme.css"), "utf8")
  await writeFile(
    join(REGISTRY_OUT, `${THEME_ITEM}.json`),
    JSON.stringify(themeRegistryItem(themeCss), null, 2),
  )
  registryIndex.push({
    name: THEME_ITEM,
    title: "quebi theme",
    url: `${BASE_URL}/r/${THEME_ITEM}.json`,
  })

  return { catalog, registryIndex, sources }
}

/** Registry name of the stylesheet every component's classes resolve against. */
export const THEME_ITEM = "quebi-theme"

/** Where `shadcn add` writes the stylesheet, relative to the consumer's project. */
export const THEME_TARGET = "styles/quebi-theme.css"

/**
 * The theme as a registry item.
 *
 * Every class a component carries — `bg-quebi-raised`, `rounded-quebi-s`,
 * `quebi-field`, `animate-in` — is defined in `src/quebi-theme.css` and nowhere
 * else. Until this item existed the registry shipped components and libs only,
 * so `npx shadcn add …/r/button.json` landed a button whose classes resolved to
 * nothing. Every component item now lists this one first.
 *
 * Two things differ from the file the site imports, both because the copy
 * lands in someone else's project:
 *
 * - The font URLs are absolute. `/fonts/*.woff2` exists on this site, not in
 *   the consumer's `public/`; GitHub Pages serves the files with
 *   `access-control-allow-origin: *`, so a cross-origin `@font-face` loads.
 * - It carries `@plugin "tailwindcss-react-aria-components"`, which the site
 *   declares in `main.css`. Without the plugin Tailwind drops every utility
 *   that uses a react-aria state variant (`selected:`, `pressed:`, …) at build
 *   time and says nothing (issue #15), so it belongs with the tokens rather
 *   than in a step a consumer can skip.
 */
export function themeRegistryItem(css: string) {
  const published = [
    `/* quebi theme, from ${BASE_URL}/r/${THEME_ITEM}.json.`,
    '   Import it after "tailwindcss" in your main stylesheet:',
    '     @import "tailwindcss";',
    `     @import "./${THEME_TARGET.split("/").pop()}";   (path relative to that stylesheet) */`,
    "",
    '@plugin "tailwindcss-react-aria-components";',
    "",
    css.replace(/url\("\/fonts\//g, `url("${BASE_URL}/fonts/`),
  ].join("\n")
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: THEME_ITEM,
    type: "registry:item",
    title: "quebi theme",
    description: `The quebi design tokens, utilities and fonts every ui-lib component is styled with (Tailwind v4). Lands at ${THEME_TARGET}; import it after "tailwindcss" in your main stylesheet.`,
    dependencies: ["tailwindcss-react-aria-components"],
    registryDependencies: [],
    files: [
      {
        path: THEME_TARGET,
        content: published,
        type: "registry:file",
        target: THEME_TARGET,
      },
    ],
  }
}
