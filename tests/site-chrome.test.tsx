/**
 * The site chrome's keyboard and small-screen paths (task #240): the skip link,
 * the section layout's mobile disclosure, the component search's ranking and
 * keys, and the "on this page" list below `xl`.
 *
 * Each of these is a path a pointer on a desktop never takes, which is why each
 * of them was missing without anyone noticing.
 */
import { beforeEach, describe, expect, mock, test } from "bun:test"
import { act } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
// A rendering fixture, not app code: routes are mounted under the router's
// memory adapter rather than the framework's runtime.
import { createMemoryRouter, RouterProvider, useLoaderData, useLocation } from "react-router"
import { Button } from "../src/components/button"
import { getComponent } from "../src/registry"
import { metaRegistry } from "../src/registry/meta"
import { filterComponents, groupSearchResults } from "../src/registry/grouping"
import { ComponentSidebar } from "../src/site/component-sidebar"
import { OnThisPageCompact } from "../src/site/on-this-page"
import { SectionLayout } from "../src/site/section-layout"

mock.module("@/registry/examples-lazy", () => ({
  loadExamples: async (slug: string) => getComponent(slug)?.examples ?? [],
}))
mock.module("@/registry/sources-lazy", () => ({ loadSource: async () => null }))

const App = (await import("../src/root")).default
const ruleRoute: {
  // biome-ignore lint/suspicious/noExplicitAny: the route's loader has its own generated arg type; the router passes the real args.
  loader: (args: any) => unknown
  // biome-ignore lint/suspicious/noExplicitAny: as above, for the generated component props.
  default: React.ComponentType<any>
} = await import("../src/routes/rules.$slug")

let user: ReturnType<typeof userEvent.setup>
beforeEach(() => {
  user = userEvent.setup()
})

async function settle() {
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
}

describe("skip link", () => {
  test("is the first stop on Tab and hands focus to <main>", async () => {
    const router = createMemoryRouter(
      [{ path: "/", Component: App, children: [{ index: true, element: <p>page</p> }] }],
      { initialEntries: ["/"] },
    )
    render(<RouterProvider router={router} />)

    await user.tab()
    const skip = screen.getByRole("link", { name: "Skip to content" })
    expect(document.activeElement).toBe(skip)
    expect(skip).toHaveAttribute("href", "#content")

    await user.click(skip)
    const main = screen.getByRole("main")
    expect(main.id).toBe("content")
    expect(document.activeElement).toBe(main)
  })

  test("skips the section sidebar too, so the next Tab is in the page", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/",
          Component: App,
          children: [
            {
              path: "components",
              element: (
                <SectionLayout
                  label="components"
                  sidebar={(close) => <ComponentSidebar onNavigate={close} />}
                />
              ),
              children: [{ index: true, element: <Button>first in page</Button> }],
            },
          ],
        },
      ],
      { initialEntries: ["/components"] },
    )
    render(<RouterProvider router={router} />)
    await settle()

    await user.tab()
    await user.click(screen.getByRole("link", { name: "Skip to content" }))
    const target = document.activeElement as HTMLElement
    expect(target.hasAttribute("data-skip-target")).toBe(true)
    expect(target.closest("aside")).toBeNull()

    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "first in page" }))
  })
})

describe("section layout's mobile disclosure", () => {
  function renderLayout() {
    const router = createMemoryRouter(
      [
        {
          path: "/components",
          element: (
            <SectionLayout
              label="components"
              sidebar={(close) => <ComponentSidebar onNavigate={close} />}
            />
          ),
          children: [{ index: true, element: <p>index</p> }],
        },
      ],
      { initialEntries: ["/components"] },
    )
    render(<RouterProvider router={router} />)
    return screen.getByRole("button", { name: "components" })
  }

  test("names the sidebar it controls", () => {
    const toggle = renderLayout()
    const id = toggle.getAttribute("aria-controls")
    expect(id).toBeTruthy()
    expect(document.getElementById(id ?? "")?.tagName).toBe("ASIDE")
  })

  test("Escape collapses it, from the button or from inside the sidebar", async () => {
    const toggle = renderLayout()

    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    await user.keyboard("{Escape}")
    expect(toggle).toHaveAttribute("aria-expanded", "false")

    await user.click(toggle)
    await user.click(screen.getByRole("link", { name: "all components" }))
    // Following a link closes it anyway; reopen and press Escape on a link instead.
    await user.click(toggle)
    screen.getByRole("link", { name: "focus indicators" }).focus()
    await user.keyboard("{Escape}")
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    expect(document.activeElement).toBe(toggle)
  })
})

/** Prints the router's current path, so a navigation is observable. */
function CurrentPath() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

describe("component search", () => {
  test("ranks name matches ahead of description matches", () => {
    const groups = groupSearchResults("date", filterComponents("date", metaRegistry))
    const order = groups.flatMap((g) => g.components.map((c) => c.name))
    const lastNameMatch = Math.max(
      ...order.map((name, i) => (name.toLowerCase().includes("date") ? i : -1)),
    )
    for (const loose of ["Color Field", "Commit Graph", "Filter Bar", "Server Table"]) {
      expect(order).toContain(loose)
      expect(order.indexOf(loose)).toBeGreaterThan(lastNameMatch)
    }
    expect(groups[0]?.label).toBe("Date & time")
    // The loose ones are still found — in one group after everything named.
    expect(groups.at(-1)?.label).toBe("other matches")
    expect(groups.at(-1)?.components.map((c) => c.name)).toContain("Server Table")
  })

  test("an empty query keeps the canonical grouping", () => {
    const groups = groupSearchResults("", metaRegistry)
    expect(groups.slice(0, 3).map((g) => g.label)).toEqual(["Layout", "Navigation", "Actions"])
  })

  function renderSidebar() {
    const router = createMemoryRouter(
      [
        {
          path: "/components/*",
          element: (
            <>
              <ComponentSidebar />
              <CurrentPath />
            </>
          ),
        },
      ],
      { initialEntries: ["/components"] },
    )
    render(<RouterProvider router={router} />)
    return screen.getByRole("searchbox")
  }

  test("Enter opens the best match", async () => {
    const search = renderSidebar()
    await user.type(search, "date{Enter}")
    expect(screen.getByTestId("where").textContent).toBe("/components/date-field")
  })

  test("ArrowDown moves into the results, and the arrows walk them", async () => {
    const search = renderSidebar()
    await user.type(search, "date")
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement?.textContent).toBe("Date Field")

    await user.keyboard("{ArrowDown}")
    expect(document.activeElement?.textContent).toBe("Date Picker")

    await user.keyboard("{ArrowUp}{ArrowUp}")
    // Above the first link is its group's trigger; above that, the search box.
    expect(document.activeElement?.getAttribute("slot")).toBe("trigger")
    await user.keyboard("{ArrowUp}")
    expect(document.activeElement).toBe(search)
  })
})

/** The rule route's page, handed its loader answer the way the framework does. */
function RulePageWithLoaderData() {
  const Page = ruleRoute.default
  return <Page loaderData={useLoaderData()} />
}

describe("on this page, below xl", () => {
  test("is collapsed, hidden from xl up, and holds every link in its markup", async () => {
    render(
      <OnThisPageCompact
        contents={[
          { id: "a", title: "first" },
          { id: "b", title: "style/noExcessiveLinesPerFile", level: 3 },
        ]}
      />,
    )
    const wrapper = document.querySelector("[data-slot=on-this-page-compact]")
    expect(wrapper?.className).toContain("xl:hidden")
    const toggle = screen.getByRole("button", { name: "on this page" })
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    // Folded, not unmounted: the prerendered HTML carries the list either way.
    expect(wrapper?.querySelectorAll("a[href^='#']").length).toBe(2)

    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("link", { name: "first" })).toBeVisible()
  })

  test("a slash in a title is a place to break the line, and the text is unchanged", () => {
    render(<OnThisPageCompact contents={[{ id: "b", title: "style/noExcessiveLinesPerFile" }]} />)
    const link = document.querySelector("a[href='#b']")
    expect(link?.textContent).toBe("style/noExcessiveLinesPerFile")
    expect(link?.querySelectorAll("wbr").length).toBe(1)
  })

  test("a rule page draws it with the same links as its rail", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/rules/:slug",
          loader: ruleRoute.loader,
          Component: RulePageWithLoaderData,
          HydrateFallback: () => null,
        },
      ],
      { initialEntries: ["/rules/keep-files-readable"] },
    )
    const { container } = render(<RouterProvider router={router} />)
    await settle()

    const hrefs = (selector: string) =>
      Array.from(container.querySelectorAll(`${selector} a[href^='#']`)).map((a) =>
        a.getAttribute("href"),
      )
    const compact = hrefs("[data-slot=on-this-page-compact]")
    expect(compact.length).toBeGreaterThan(0)
    expect(compact).toEqual(hrefs("[data-slot=on-this-page]"))
  })
})
