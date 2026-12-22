import { Fragment, Suspense, lazy, type ComponentType } from "react"
import { Link, data, useParams } from "react-router"
import { Badge } from "@/components/badge"
import { Card } from "@/components/card"
import { Code } from "@/components/text"
import {
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
} from "@/components/description-list"
import { metaRegistry } from "@/registry/meta"
import { messageDocs } from "@/registry/messages-docs"
import { loadExamples } from "@/registry/examples-lazy"
import { loadSource } from "@/registry/sources-lazy"
import { CodeBlock } from "@/site/code-block"
import { ProseLink } from "@/site/prose-link"
import {
  AlternativesSkeleton,
  CodeBlockSkeleton,
  ExampleBodySkeleton,
  GallerySkeleton,
  SourceUnavailable,
} from "@/site/page-states"
import { ANCHOR, headingId, OnThisPage, OnThisPageCompact, type PageSection } from "@/site/on-this-page"
import { seo } from "@/lib/seo"
import { cn } from "@/lib/utils"
import type { ComponentExample, ComponentMeta, ComponentUsage } from "@/registry/types"
import type { Route } from "./+types/components.$slug"
import { InlineMarkdown } from "@/site/inline-markdown"

export async function loader({ params }: Route.LoaderArgs) {
  const component = metaRegistry.find((c) => c.slug === params.slug)
  if (!component) throw data("Not found", { status: 404 })
  // Return only serializable fields for meta + prerender; the live examples are
  // loaded as their own chunk by <Gallery> (render fns aren't serializable).
  //
  // `exampleCount` is the exception that proves the rule: how many examples are
  // coming is the one thing the gallery's skeleton needs and the one thing the
  // metadata does not carry. It is counted here rather than generated into a
  // module or guessed at in the fallback because this loader is *already* the
  // build-time half of the page — `ssr: false` + `prerender()` runs it in Node
  // at build and writes the answer into `build/client/components/<slug>.data`,
  // which the browser has in hand (embedded on first load, fetched on a
  // navigation) before the route renders. So the count costs one number in a
  // file that is already downloaded, and the examples chunk it counted is not
  // shipped to the client on its account. The example titles go the same way
  // for the same reason: the "on this page" rail lists them, and it is part of
  // the frame (`src/site/on-this-page.tsx`).
  const examples = await loadExamples(component.slug)
  return {
    slug: component.slug,
    name: component.name,
    description: component.description,
    category: component.category,
    // Counted apart, because they are drawn in two places: an example with
    // `insteadOf` belongs to the "What to use instead" section, not the gallery.
    ...countExamples(examples),
    contents: componentContents(component, examples),
  }
}

/** The page's headings, in page order, for the rail. Ids match the markup below. */
function componentContents(
  component: ComponentMeta,
  examples: ComponentExample[],
): PageSection[] {
  const items: PageSection[] = []
  if (component.usage) {
    items.push({ id: "when", title: usageHeading(component.name) }, { id: "when-not", title: "don't" })
  }
  for (const example of examples.filter((e) => !isAlternative(e))) {
    items.push({ id: headingId("example", example.title), title: example.title })
  }
  if (component.usage) {
    items.push({ id: "instead", title: "what to use instead" })
    for (const example of examples.filter(isAlternative)) {
      items.push({ id: headingId("instead", example.title), title: example.title, level: 3 })
    }
  }
  if (component.messages?.length) items.push({ id: "messages", title: "messages" })
  items.push({ id: "source", title: "source" })
  return items
}

function usageHeading(name: string) {
  // "an index list", "an avatar": the article follows the sound, and every
  // name in the library that starts with a vowel letter starts with a vowel.
  const article = /^[aeiou]/i.test(name) ? "an" : "a"
  return `use ${article} ${name.toLowerCase()} when`
}

function isAlternative(example: ComponentExample) {
  return example.insteadOf !== undefined
}

function countExamples(examples: ComponentExample[]) {
  const gallery = examples.filter((e) => !isAlternative(e))
  return {
    exampleCount: gallery.length,
    // Which of them are drawn without the gallery's card, so the skeleton
    // draws the same shape: a card outline that vanishes when the table it was
    // standing in for arrives is the jump the skeleton exists to prevent.
    exampleFrames: gallery.map((e) => e.frame ?? "card"),
    alternativeCount: examples.length - gallery.length,
  }
}

export function meta({ loaderData: d }: Route.MetaArgs) {
  if (!d) return seo({ title: "Not found", description: "Component not found.", path: "/components" })
  return seo({
    title: d.name,
    description: d.description,
    path: `/components/${d.slug}`,
    image: `/og/${d.slug}.jpg`,
  })
}

/**
 * One `React.lazy` per slug, cached so a re-render does not rebuild the
 * component type and remount the gallery.
 *
 * `lazy` rather than an effect because this site is prerendered: React resolves
 * a Suspense boundary during the render that writes the HTML, and an effect
 * would run after the markup was already emitted — the examples would simply be
 * missing from the static page.
 *
 * What the build writes for this route is the resolved gallery, inline, inside
 * the boundary's `<!--$-->` markers, where the fallback would otherwise be —
 * `grep 'data-slot="card"' build/client/components/badge/index.html` finds the
 * example cards. That is not React's default and it is not free: the two
 * settings that buy it are in `src/lib/document-shape.ts`, and until task #200
 * this page shipped its gallery in a `<div hidden>` at the end of the document
 * with a skeleton in its place.
 *
 * Which raises the question this route's boundaries had to answer before any of
 * the skeletons below were worth drawing: that markup is in place when React
 * starts, and the examples chunk is not, so does React throw it away and paint
 * the fallback over it — content, skeleton, content, which is worse than no
 * skeleton at all?
 *
 * Measured, and no: React 19 leaves a suspended boundary's server HTML in place
 * and hydrates it when the lazy resolves. `tests/hydration-boundaries.test.tsx`
 * pins both that and its one exception — a re-render *from above* while the
 * boundary is still dehydrated does force a client render, and then the
 * fallback does replace the content. Nothing between the router and these
 * boundaries holds state that changes on its own today — the "on this page"
 * rail does, and is their sibling rather than their ancestor for that reason — so
 * a future ancestor that does would turn every component page into that flash,
 * and the test says so.
 */
const galleries = new Map<string, ComponentType>()

function galleryFor(slug: string): ComponentType {
  let Gallery = galleries.get(slug)
  if (!Gallery) {
    Gallery = lazy(async () => {
      const examples = (await loadExamples(slug)).filter((e) => !isAlternative(e))
      return { default: () => <ExampleList examples={examples} /> }
    })
    galleries.set(slug, Gallery)
  }
  return Gallery
}

/**
 * The same treatment for the examples that show what to use instead. Same
 * chunk as the gallery — `loadExamples` resolves one module per slug — but its
 * own boundary, because it is its own section with its own heading above it.
 */
const alternativeLists = new Map<string, ComponentType>()

function alternativesFor(slug: string): ComponentType {
  let Alternatives = alternativeLists.get(slug)
  if (!Alternatives) {
    Alternatives = lazy(async () => {
      const examples = (await loadExamples(slug)).filter(isAlternative)
      return { default: () => <AlternativeList examples={examples} /> }
    })
    alternativeLists.set(slug, Alternatives)
  }
  return Alternatives
}

/** The same per-slug lazy treatment for the baked source block. */
const sourceBlocks = new Map<string, ComponentType>()

function sourceFor(slug: string): ComponentType {
  let Source = sourceBlocks.get(slug)
  if (!Source) {
    Source = lazy(async () => {
      const data = await loadSource(slug)
      return {
        // A missing source is an answer, not a wait: it gets words, not the
        // pulse the boundary above is already using to mean "still coming".
        default: () =>
          data ? (
            <CodeBlock html={data.highlighted} code={data.source} />
          ) : (
            <SourceUnavailable slug={slug} />
          ),
      }
    })
    sourceBlocks.set(slug, Source)
  }
  return Source
}

function ExampleList({ examples }: { examples: ComponentExample[] }) {
  return (
    <>
      {examples.map((example, index) => (
        <div key={example.title}>
          <h2
            id={headingId("example", example.title)}
            className={cn(ANCHOR, "font-display text-quebi-fg text-quebi-title")}
          >
            {example.title}
          </h2>
          {example.description && (
            <p className="mt-2 max-w-quebi-measure text-quebi-body-s text-quebi-fg-muted">
              <InlineMarkdown>{example.description}</InlineMarkdown>
            </p>
          )}
          {/* One boundary per example, inside its frame. An example that
              reaches for something of its own — a lazily imported chart, a
              resource read with `use()` — blanks its own box and leaves its
              heading, its description and the fourteen examples around it
              alone. Without it the first example to suspend takes the whole
              gallery back to the fallback. */}
          {example.frame === "none" ? (
            // No card: the example is a surface itself, or belongs on the page
            // rather than in a panel, and a frame would be a box round a box.
            <div className="mt-4">
              <Suspense fallback={<ExampleBodySkeleton index={index} />}>
                {example.render()}
              </Suspense>
            </div>
          ) : (
            <Card className="mt-4 min-h-30 items-center justify-center p-8">
              <Suspense fallback={<ExampleBodySkeleton index={index} />}>
                {example.render()}
              </Suspense>
            </Card>
          )}
        </div>
      ))}
    </>
  )
}

/**
 * Each alternative beside the thing it replaces. Deliberately not framed in the
 * gallery's Card: the "instead" half is shown on the page background, which is
 * where it would sit in an app — and a card drawn inside a card is the first
 * thing this section tells you not to do.
 */
function AlternativeList({ examples }: { examples: ComponentExample[] }) {
  return (
    <>
      {examples.map((example, index) => (
        <div key={example.title}>
          <h3
            id={headingId("instead", example.title)}
            className={cn(ANCHOR, "font-display text-quebi-fg text-quebi-title")}
          >
            {example.title}
          </h3>
          {example.description && (
            <p className="mt-2 max-w-quebi-measure text-quebi-body-s text-quebi-fg-muted">
              <InlineMarkdown>{example.description}</InlineMarkdown>
            </p>
          )}
          {/* min-w-0: a grid item defaults to its content's min width, so a
              table in one half would push the page sideways on a phone. */}
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div className="min-w-0">
              <span className="quebi-eyebrow">instead of</span>
              <div className="mt-3 opacity-70">
                <Suspense fallback={<ExampleBodySkeleton index={index} />}>
                  {example.insteadOf?.()}
                </Suspense>
              </div>
            </div>
            <div className="min-w-0">
              <span className="quebi-eyebrow">use</span>
              <div className="mt-3">
                <Suspense fallback={<ExampleBodySkeleton index={index} />}>
                  {example.render()}
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

/**
 * The usage lines are written for llms.txt as much as for this page, so a name
 * to type is in backticks. Here that is inline code rather than two stray
 * characters. Odd segments of a split on the backtick are the code.
 */
function WithCode({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        // biome-ignore lint/suspicious/noArrayIndexKey: segments of one fixed string; their position is their identity.
        index % 2 === 1 ? <Code key={index}>{part}</Code> : <Fragment key={index}>{part}</Fragment>,
      )}
    </>
  )
}

/**
 * When to use, when not to — straight from the metadata, so part of the frame.
 * Two ruled columns, the design's `.qb-cols`: a strong rule across the top, a
 * hairline between them.
 */
function UsageGuidance({ name, usage }: { name: string; usage: ComponentUsage }) {
  return (
    <div className="mt-quebi-9 grid border-quebi-rule border-t md:grid-cols-2">
      <div className="py-4 md:me-5 md:border-quebi-hairline md:border-e md:pe-5">
        <h2 id="when" className={cn(ANCHOR, "font-display text-quebi-fg text-quebi-title")}>
          {usageHeading(name)}
        </h2>
        <UsageLines lines={usage.when} />
      </div>
      <div className="border-quebi-hairline border-t py-4 md:border-t-0">
        <h2 id="when-not" className={cn(ANCHOR, "font-display text-quebi-fg text-quebi-title")}>
          don't
        </h2>
        <UsageLines lines={usage.whenNot} />
      </div>
    </div>
  )
}

function UsageLines({ lines }: { lines: string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-2 ps-5 text-quebi-body-s text-quebi-fg-muted marker:text-quebi-fg-subtle">
      {lines.map((line) => (
        <li key={line} className="max-w-quebi-measure">
          <WithCode text={line} />
        </li>
      ))}
    </ul>
  )
}

/** The alternatives by job, as a table of links. Also from the metadata. */
function AlternativeTable({ usage }: { usage: ComponentUsage }) {
  return (
    <DescriptionList className="mt-5 max-w-quebi-content">
      {usage.instead.map((group) => (
        <Fragment key={group.job}>
          <DescriptionTerm>{group.job}</DescriptionTerm>
          <DescriptionDetails>
            <ul className="flex flex-col gap-1">
              {group.use.map((alt) => (
                <li key={alt.name}>
                  {alt.slug ? (
                    <ProseLink to={`/components/${alt.slug}`}>{alt.name}</ProseLink>
                  ) : (
                    <span className="text-quebi-fg">{alt.name}</span>
                  )}
                  {alt.when && <span className="text-quebi-fg-muted"> — {alt.when}</span>}
                </li>
              ))}
            </ul>
          </DescriptionDetails>
        </Fragment>
      ))}
    </DescriptionList>
  )
}

/**
 * The texts the component draws, by key, with their English — so an app
 * translating the library knows what there is to translate without reading the
 * source. Plain data from the catalogue, so part of the frame.
 */
function MessageKeys({ namespaces }: { namespaces: NonNullable<ComponentMeta["messages"]> }) {
  const rows = messageDocs(namespaces)
  return (
    <section className="mt-quebi-10">
      <div className="flex items-end justify-between gap-4">
        <h2 id="messages" className={cn(ANCHOR, "font-display text-quebi-display-s text-quebi-fg")}>
          messages
        </h2>
        <span className="quebi-eyebrow">{rows.length} keys</span>
      </div>
      <p className="mt-3 max-w-quebi-measure text-quebi-body-s text-quebi-fg-muted">
        Every text this component draws comes from <Code>UiMessages</Code> in{" "}
        <Code>@/lib/messages</Code>. Set them once at the root with{" "}
        <Code>{"<UiMessagesProvider messages={…}>"}</Code> — any subset, the rest stay English. A key
        with arguments is a function: it gets them and returns the sentence, so word order and
        plurals are yours. Counts arrive as <Code>count</Code> and as <Code>countText</Code>, already
        formatted for the locale.
      </p>
      <DescriptionList className="mt-5 max-w-quebi-content">
        {rows.map((row) => (
          <Fragment key={row.key}>
            <DescriptionTerm>
              <Code>
                {row.key}
                {row.args ? `({ ${row.args.join(", ")} })` : ""}
              </Code>
            </DescriptionTerm>
            <DescriptionDetails>{row.english}</DescriptionDetails>
          </Fragment>
        ))}
      </DescriptionList>
    </section>
  )
}

export default function ComponentDetail({ loaderData }: Route.ComponentProps) {
  const { slug } = useParams()
  const component = slug ? metaRegistry.find((c) => c.slug === slug) : undefined

  if (!component) return null

  const Gallery = galleryFor(component.slug)
  const Source = sourceFor(component.slug)
  const Alternatives = alternativesFor(component.slug)

  return (
    <OnThisPage contents={loaderData.contents}>
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-quebi-caption text-quebi-fg-subtle">
          <li>
            <Link
              to="/components"
              className="text-quebi-fg-muted underline-offset-5 transition-colors duration-150 hover:text-quebi-fg hover:underline"
            >
              components
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="text-quebi-fg" aria-current="page">
            {component.name}
          </li>
        </ol>
      </nav>

      <header className="mt-quebi-8">
        <p className="quebi-eyebrow">component — {component.category.toLowerCase()}</p>
        <h1 className="mt-3 font-display text-quebi-display-l text-quebi-fg">{component.name}</h1>
        <p className="mt-5 max-w-quebi-measure text-quebi-body text-quebi-fg-muted">
          <InlineMarkdown>{component.description}</InlineMarkdown>
        </p>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {component.tags.map((tag) => (
            <li key={tag}>
              <Badge>{tag}</Badge>
            </li>
          ))}
        </ul>
      </header>
      <OnThisPageCompact contents={loaderData.contents} />

      {component.usage && <UsageGuidance name={component.name} usage={component.usage} />}

      {/* The count is the loader's, so it is frame, not chunk. */}
      <p className="mt-quebi-9 quebi-eyebrow">
        {String(loaderData.exampleCount).padStart(2, "0")} example
        {loaderData.exampleCount === 1 ? "" : "s"}
      </p>
      <div className="mt-5 space-y-quebi-8">
        <Suspense fallback={<GallerySkeleton count={loaderData.exampleCount} frames={loaderData.exampleFrames} />}>
          <Gallery />
        </Suspense>
      </div>

      {component.usage && (
        <section className="mt-quebi-10">
          <div className="flex items-end justify-between gap-4">
            <h2 id="instead" className={cn(ANCHOR, "font-display text-quebi-display-s text-quebi-fg")}>
              what to use instead
            </h2>
            <span className="quebi-eyebrow">by job</span>
          </div>
          <p className="mt-3 max-w-quebi-measure text-quebi-body-s text-quebi-fg-muted">
            By what the {component.name.toLowerCase()} was doing.
          </p>
          <AlternativeTable usage={component.usage} />
          <div className="mt-quebi-8 space-y-quebi-8">
            <Suspense fallback={<AlternativesSkeleton count={loaderData.alternativeCount} />}>
              <Alternatives />
            </Suspense>
          </div>
        </section>
      )}

      {component.messages?.length ? <MessageKeys namespaces={component.messages} /> : null}

      <section className="mt-quebi-10">
        <div className="flex items-end justify-between gap-4">
          <h2 id="source" className={cn(ANCHOR, "font-display text-quebi-display-s text-quebi-fg")}>
            source
          </h2>
          <span className="quebi-eyebrow">{component.slug}.tsx</span>
        </div>
        <p className="mt-3 max-w-quebi-measure text-quebi-body-s text-quebi-fg-muted">
          Copy this into your project. Resolve its dependencies from the{" "}
          <Code>registryDependencies</Code> in the component's API entry.
        </p>
        <div className="mt-5">
          <Suspense fallback={<CodeBlockSkeleton />}>
            <Source />
          </Suspense>
        </div>
      </section>
    </OnThisPage>
  )
}
