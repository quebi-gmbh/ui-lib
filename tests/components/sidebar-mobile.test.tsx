/**
 * The sidebar's phone-width overlay.
 *
 * Below `md` the sidebar is a modal over the page. Its name used to sit on
 * react-aria's `Modal`, which does not forward `aria-label` to the DOM, so the
 * overlay was announced without one (task #260). The name now lives on a
 * `Dialog` inside the Modal — and a Dialog also owns focus, so the tests here
 * pin the three things that move with it: the name, where focus lands on open,
 * and that closing hands focus back to the trigger.
 */
import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import {
  Sidebar,
  SidebarContent,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "../../src/components/sidebar"

let restore: () => void = () => {}

/** A phone-width window: the provider reads `max-width` media queries. */
beforeEach(() => {
  const width = Object.getOwnPropertyDescriptor(window, "innerWidth")
  const matchMedia = window.matchMedia
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 500 })
  window.matchMedia = ((query: string) => {
    const list = matchMedia.call(window, query)
    const max = /max-width:\s*(\d+)px/.exec(query)
    return Object.defineProperty(list, "matches", {
      value: max ? 500 <= Number(max[1]) : list.matches,
    })
  }) as typeof window.matchMedia
  restore = () => {
    if (width) Object.defineProperty(window, "innerWidth", width)
    else Reflect.deleteProperty(window, "innerWidth")
    window.matchMedia = matchMedia
  }
})

afterEach(() => restore())

function Shell() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarItem href="#one">One</SidebarItem>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  )
}

describe("Sidebar on a phone", () => {
  test("the overlay is a dialog named by the catalogue's sidebar.label", async () => {
    const user = userEvent.setup()
    render(<Shell />)
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    const overlay = screen.getByRole("dialog", { name: "Sidebar" })
    expect(overlay.textContent).toContain("One")
  })

  test("opening moves focus into the overlay", async () => {
    const user = userEvent.setup()
    render(<Shell />)
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
    const overlay = screen.getByRole("dialog", { name: "Sidebar" })
    await waitFor(() => expect(overlay.contains(document.activeElement)).toBe(true))
  })

  test("Escape closes it and returns focus to the trigger", async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const trigger = screen.getByRole("button", { name: "Toggle Sidebar" })
    await user.click(trigger)
    expect(screen.getByRole("dialog", { name: "Sidebar" })).toBeTruthy()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })
})
