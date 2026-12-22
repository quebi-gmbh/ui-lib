/**
 * TableOfContents: the list is in the first render, nothing is current until
 * the scroll-spy runs after mount, and a click scrolls, writes the hash and
 * moves focus — without leaving a modified click to anything but the browser.
 */
import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import {
  collectTableOfContents,
  nestTableOfContents,
  TableOfContents,
} from "../../src/components/table-of-contents"

const ITEMS = [
  { id: "install", title: "Installation", level: 2 },
  { id: "cli", title: "Using the CLI", level: 3 },
  { id: "usage", title: "Usage", level: 2 },
]

function Page({ activeId }: { activeId?: string | null }) {
  return (
    <div>
      <TableOfContents items={ITEMS} {...(activeId !== undefined ? { activeId } : {})} />
      <h2 id="install">Installation</h2>
      <h3 id="cli">Using the CLI</h3>
      <h2 id="usage">Usage</h2>
    </div>
  )
}

describe("TableOfContents", () => {
  test("renders a named nav with the items nested by level", () => {
    render(<Page />)
    const nav = screen.getByRole("navigation", { name: "On this page" })
    const install = within(nav).getByRole("link", { name: "Installation" })
    expect(install).toHaveAttribute("href", "#install")
    // The h3 sits in a list inside the h2's list item.
    const cli = within(nav).getByRole("link", { name: "Using the CLI" })
    expect(install.closest("li")?.contains(cli)).toBe(true)
    expect(within(nav).getByRole("link", { name: "Usage" }).closest("li")?.contains(cli)).toBe(
      false,
    )
  })

  test("a visible label names the landmark", () => {
    render(<TableOfContents items={ITEMS} label="Contents" />)
    expect(screen.getByRole("navigation", { name: "Contents" })).toBeInTheDocument()
  })

  test("the server render has every link and nothing current", () => {
    const html = renderToString(<TableOfContents items={ITEMS} />)
    for (const item of ITEMS) expect(html).toContain(`href="#${item.id}"`)
    expect(html).not.toContain("aria-current")
  })

  test("a controlled activeId is marked as the current location", () => {
    render(<Page activeId="usage" />)
    expect(screen.getByRole("link", { name: "Usage" })).toHaveAttribute("aria-current", "location")
    expect(screen.getByRole("link", { name: "Installation" })).not.toHaveAttribute("aria-current")
  })

  test("a click writes the hash, focuses the heading and marks the row current", () => {
    render(<Page />)
    const link = screen.getByRole("link", { name: "Usage" })
    const notPrevented = fireEvent.click(link)
    expect(notPrevented).toBe(false)
    expect(window.location.hash).toBe("#usage")
    const heading = document.getElementById("usage")
    expect(document.activeElement).toBe(heading)
    expect(heading).toHaveAttribute("tabindex", "-1")
    expect(link).toHaveAttribute("aria-current", "location")
  })

  test("a modified click is left to the browser", () => {
    render(<Page />)
    const notPrevented = fireEvent.click(screen.getByRole("link", { name: "Usage" }), {
      metaKey: true,
    })
    expect(notPrevented).toBe(true)
  })
})

describe("scroll-spy", () => {
  const tops: Record<string, number> = {}
  let resized: (() => void) | null = null
  // Both stubs are removed rather than reassigned: `getBoundingClientRect` is
  // inherited from Element, and happy-dom may not define ResizeObserver at all,
  // so writing the "original" back would leave an own property behind that
  // later suites (the charts measure their containers) would read.
  const hadObserver = Object.hasOwn(globalThis, "ResizeObserver")
  const Original = globalThis.ResizeObserver

  beforeEach(() => {
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        resized = callback
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      // A detached element measures as all zeros, as it does in a browser.
      const top = this.isConnected ? (tops[this.id] ?? 0) : 0
      return { top, bottom: top + 20, left: 0, right: 0, width: 0, height: 20 } as DOMRect
    }
  })

  afterEach(() => {
    if (hadObserver) globalThis.ResizeObserver = Original
    else Reflect.deleteProperty(globalThis, "ResizeObserver")
    Reflect.deleteProperty(HTMLElement.prototype, "getBoundingClientRect")
    resized = null
  })

  /** Run what the rail scheduled for the next frame. */
  const nextFrame = () =>
    act(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
    })

  const current = () => screen.queryByRole("link", { current: "location" })

  test("marks the last heading above the reading line", async () => {
    Object.assign(tops, { install: 400, cli: 800, usage: 1200 })
    render(<Page />)
    expect(current()).toBeNull()

    Object.assign(tops, { install: -300, cli: 50, usage: 500 })
    window.dispatchEvent(new Event("scroll"))
    await nextFrame()
    expect(current()).toHaveAccessibleName("Using the CLI")
  })

  test("follows a jump that carries every heading past the line at once", async () => {
    // Home from the bottom of the page: no heading is anywhere near the
    // reading line either side of the jump, which is exactly what an observer
    // of a band around the line never hears about.
    Object.assign(tops, { install: -3000, cli: -2000, usage: -1000 })
    render(<Page />)
    await nextFrame()
    expect(current()).toHaveAccessibleName("Usage")

    Object.assign(tops, { install: 400, cli: 800, usage: 1200 })
    window.dispatchEvent(new Event("scroll"))
    await nextFrame()
    expect(current()).toBeNull()
  })

  test("measures the heading that is on the page, not one it replaced", async () => {
    // A heading inside a Suspense boundary is a new element once the boundary
    // resolves; the old one, held from mount, would read as passed forever.
    Object.assign(tops, { install: 400, cli: 800, usage: 1200 })
    render(<Page />)
    const old = document.getElementById("cli")
    old?.replaceWith(old.cloneNode(true))
    window.dispatchEvent(new Event("scroll"))
    await nextFrame()
    expect(current()).toBeNull()
  })

  test("re-measures when the page moves under it without a scroll", async () => {
    // Content above the headings finishing its load pushes them down.
    Object.assign(tops, { install: 0, cli: 50, usage: 80 })
    render(<Page />)
    await nextFrame()
    expect(current()).toHaveAccessibleName("Usage")

    Object.assign(tops, { install: 400, cli: 800, usage: 1200 })
    act(() => resized?.())
    await nextFrame()
    expect(current()).toBeNull()
  })
  test("a click wins through the scroll it starts, and past it for a heading that cannot reach the line", async () => {
    // "Usage" is the last heading and too near the bottom of the page for the
    // reading line: when the scroll settles, the spy reads "Using the CLI".
    Object.assign(tops, { install: 400, cli: 800, usage: 1200 })
    render(<Page />)
    await nextFrame()
    expect(current()).toBeNull()

    fireEvent.click(screen.getByRole("link", { name: "Usage" }))
    expect(current()).toHaveAccessibleName("Usage")

    // The smooth scroll walks the spy through every heading on the way.
    for (const step of [
      { install: 50, cli: 450, usage: 850 },
      { install: -350, cli: 50, usage: 450 },
      { install: -500, cli: -100, usage: 300 },
    ]) {
      Object.assign(tops, step)
      window.dispatchEvent(new Event("scroll"))
      await nextFrame()
      expect(current()).toHaveAccessibleName("Usage")
    }

    // The scroll settles with the spy on "Using the CLI": the click still wins.
    window.dispatchEvent(new Event("scrollend"))
    await nextFrame()
    await nextFrame()
    expect(current()).toHaveAccessibleName("Usage")

    // The reader scrolls back up: the spy has moved off where it settled, so
    // it is in charge again.
    Object.assign(tops, { install: 50, cli: 450, usage: 850 })
    window.dispatchEvent(new Event("scroll"))
    await nextFrame()
    expect(current()).toHaveAccessibleName("Installation")
  })

  test("without scrollend, a quiet scroll counts as settled", async () => {
    Object.assign(tops, { install: 400, cli: 800, usage: 1200 })
    render(<Page />)
    await nextFrame()

    fireEvent.click(screen.getByRole("link", { name: "Usage" }))
    Object.assign(tops, { install: -500, cli: -100, usage: 300 })
    window.dispatchEvent(new Event("scroll"))
    await nextFrame()
    expect(current()).toHaveAccessibleName("Usage")

    // No scrollend arrives; the quiet period settles it, and the click holds.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 260))
    })
    await nextFrame()
    expect(current()).toHaveAccessibleName("Usage")

    Object.assign(tops, { install: 50, cli: 450, usage: 850 })
    window.dispatchEvent(new Event("scroll"))
    await nextFrame()
    expect(current()).toHaveAccessibleName("Installation")
  })
})

describe("TableOfContents collapsible", () => {
  test("the label is a button that hides and shows the list", () => {
    render(<TableOfContents items={ITEMS} label="Contents" collapsible />)
    const nav = screen.getByRole("navigation", { name: "Contents" })
    const toggle = within(nav).getByRole("button", { name: "Contents" })
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(within(nav).getByRole("link", { name: "Usage" })).toBeVisible()

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    const list = document.getElementById(toggle.getAttribute("aria-controls") ?? "")
    expect(list).toHaveAttribute("hidden")
    expect(within(nav).queryByRole("link", { name: "Usage" })).toBeNull()

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(list).not.toHaveAttribute("hidden")
  })

  test("a collapsed rail still ships every link in the server render", () => {
    const html = renderToString(
      <TableOfContents items={ITEMS} collapsible defaultExpanded={false} />,
    )
    for (const item of ITEMS) expect(html).toContain(`href="#${item.id}"`)
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain("On this page")
  })

  test("a controlled isExpanded reports the toggle and waits for the owner", () => {
    const calls: boolean[] = []
    render(
      <TableOfContents
        items={ITEMS}
        collapsible
        isExpanded={false}
        onExpandedChange={(next) => calls.push(next)}
      />,
    )
    const toggle = screen.getByRole("button", { name: "On this page" })
    fireEvent.click(toggle)
    expect(calls).toEqual([true])
    expect(toggle).toHaveAttribute("aria-expanded", "false")
  })
})

describe("helpers", () => {
  test("nestTableOfContents puts deeper levels under the item before them", () => {
    const tree = nestTableOfContents([
      { id: "a", title: "A", level: 2 },
      { id: "b", title: "B", level: 3 },
      { id: "c", title: "C", level: 3 },
      { id: "d", title: "D", level: 2 },
    ])
    expect(tree.map((i) => i.id)).toEqual(["a", "d"])
    expect(tree[0]?.children?.map((i) => i.id)).toEqual(["b", "c"])
  })

  test("collectTableOfContents reads the headings with ids", () => {
    const root = document.createElement("div")
    root.innerHTML = `<h2 id="one">One</h2><h3 id="two">Two</h3><h2>No id</h2>`
    expect(collectTableOfContents(root)).toEqual([
      { id: "one", title: "One", level: 2 },
      { id: "two", title: "Two", level: 3 },
    ])
  })
})
