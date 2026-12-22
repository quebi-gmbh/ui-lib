/**
 * Components that a server-rendered app hydrates: the HTML the server wrote and
 * the browser's first render have to agree.
 *
 * A component that branches on `typeof document` / `typeof window` in render
 * draws one thing on the server and another in the hydration render. React
 * answers that mismatch by throwing the server HTML away and rendering the
 * whole tree again — and `ToastProvider` wraps the whole app, so before task
 * #254 every page of a server-rendered consumer was rendered twice, with
 * "Hydration failed…" in the console on every route.
 *
 * Each case renders on the "server" (`renderToString`), hydrates that HTML,
 * and asserts React recovered from nothing. The happy-dom preload means
 * `window` exists during `renderToString` too, so what a component *would*
 * have read in render is pinned by asserting the server HTML itself.
 */
import { describe, expect, test } from "bun:test"
import { act, type ReactElement } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { ColorPicker, EyeDropper } from "@/components/color-picker"
import { ToastProvider } from "@/components/toast"
import { captureConsole } from "./console"

async function serverRenderThenHydrate(element: ReactElement) {
  const html = renderToString(element)
  const container = document.createElement("div")
  container.innerHTML = html
  document.body.appendChild(container)

  const recoverable: unknown[] = []
  const console = captureConsole()
  try {
    await act(async () => {
      hydrateRoot(container, element, {
        onRecoverableError: (error) => {
          recoverable.push(error)
        },
      })
    })
  } finally {
    console.restore()
  }
  const hydrationNoise = console.messages.filter((m) => /hydrat/i.test(m))
  return { html, container, recoverable, hydrationNoise }
}

describe("ToastProvider", () => {
  test("hydrates server HTML without a mismatch, and portals its stack after mount", async () => {
    const { html, container, recoverable, hydrationNoise } = await serverRenderThenHydrate(
      <ToastProvider>
        <p>app</p>
      </ToastProvider>,
    )

    // The server never renders into <body>, so neither may the first client render.
    expect(html).not.toContain("<section")
    expect(recoverable).toEqual([])
    expect(hydrationNoise).toEqual([])

    // Once mounted, the region landmark is there for toasts to land in.
    const region = document.body.querySelector('section[aria-label="Notifications"]')
    expect(region).not.toBeNull()
    expect(container.contains(region)).toBe(false)

    container.remove()
    region?.remove()
  })
})

describe("EyeDropper", () => {
  test("renders the button on the server and settles on the browser's answer after hydration", async () => {
    // happy-dom has no EyeDropper API, so this is the browser without one.
    expect(window.EyeDropper).toBeUndefined()

    const { html, container, recoverable, hydrationNoise } = await serverRenderThenHydrate(
      <ColorPicker defaultValue="#336699">
        <EyeDropper />
      </ColorPicker>,
    )

    // The server cannot know what the browser supports, so it draws the button…
    expect(html).toContain("<button")
    expect(recoverable).toEqual([])
    expect(hydrationNoise).toEqual([])
    // …and the render after hydration swaps it for the notice.
    expect(container.querySelector("button")).toBeNull()
    expect(container.textContent).not.toBe("")

    container.remove()
  })
})
