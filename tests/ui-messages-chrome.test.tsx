/**
 * App chrome, overlays and the small display components draw no English an
 * app cannot replace — the pseudo-locale check of `ui-messages.test.tsx`, run
 * over the command menu, toasts, carousel, gallery, sidebar, navbar, table of
 * contents, quick actions, stepper, typing indicator, loader, snippet, status
 * dot and alert dialog.
 *
 * Each scenario opens what hides text (a lightbox, a mobile drawer, a pressed
 * copy button) and reads the page after every step.
 */
import { afterAll, afterEach, beforeAll, describe, expect, test } from "bun:test"
import { act, cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MotionGlobalConfig } from "motion/react"
import { type ReactNode, useEffect } from "react"
import { AlertDialog, ConfirmProvider, useConfirm } from "../src/components/alert-dialog"
import {
  Carousel,
  CarouselButton,
  CarouselContent,
  CarouselHandler,
  CarouselItem,
} from "../src/components/carousel"
import {
  CommandMenu,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuSearch,
} from "../src/components/command-menu"
import { Gallery } from "../src/components/gallery"
import { Loader } from "../src/components/loader"
import { Navbar, NavbarProvider, NavbarTrigger } from "../src/components/navbar"
import {
  QuickActions,
  QuickActionsContent,
  QuickActionsFab,
  QuickActionsItem,
} from "../src/components/quick-actions"
import {
  Sidebar,
  SidebarContent,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "../src/components/sidebar"
import { Snippet } from "../src/components/snippet"
import { StatusDot } from "../src/components/status-dot"
import { Stepper } from "../src/components/stepper"
import { TableOfContents } from "../src/components/table-of-contents"
import { ToastProvider, useToast } from "../src/components/toast"
import { TypingIndicator } from "../src/components/typing-indicator"
import { byKey, expectNoEnglish, Localized } from "./ui-messages-harness"

afterEach(cleanup)

// Drawers leave through motion's AnimatePresence, which never finishes in happy-dom.
beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true
})
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false
})

/** A phone-width window, for the components that draw a drawer below `md`. */
function asPhone() {
  const width = Object.getOwnPropertyDescriptor(window, "innerWidth")
  const matchMedia = window.matchMedia
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 500 })
  window.matchMedia = ((query: string) => {
    const list = matchMedia.call(window, query)
    const max = /max-width:\s*(\d+)px/.exec(query)
    return Object.defineProperty(list, "matches", { value: max ? 500 <= Number(max[1]) : list.matches })
  }) as typeof window.matchMedia
  return () => {
    if (width) Object.defineProperty(window, "innerWidth", width)
    else Reflect.deleteProperty(window, "innerWidth")
    window.matchMedia = matchMedia
  }
}

// `SidebarRail` returns its `children` as given, and a react-aria render
// function is among the types that allows, so tsc will not take it as a JSX
// element type. With no children it is the rail button.
const Rail = SidebarRail as unknown as () => ReactNode

const ΕΙΚΟΝΕΣ = [
  { id: "α", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
  { id: "β", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
]

/** Asks one question as it mounts, so the dialog useConfirm draws is on screen. */
function Ερώτηση() {
  const confirm = useConfirm()
  useEffect(() => {
    void confirm("Διαγραφή;")
  }, [confirm])
  return null
}

/** Raises one toast that stays, so its region and dismiss button are on screen. */
function Ειδοποίηση() {
  const toast = useToast()
  useEffect(() => {
    toast.success("Αποθηκεύτηκε", { description: "Όλα καλά", duration: 0 })
  }, [toast])
  return null
}

describe("UiMessages: chrome, overlays and display components", () => {
  test("CommandMenu — dialog, search, esc key, no results", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <CommandMenu isOpen onOpenChange={() => {}}>
          <CommandMenuSearch />
          <CommandMenuList>
            <CommandMenuItem id="ν">Νέο έργο</CommandMenuItem>
          </CommandMenuList>
        </CommandMenu>
      </Localized>,
    )
    expect(screen.getByRole("dialog", { name: byKey("commandMenu.label") })).toBeTruthy()
    expect(screen.getByText(byKey("commandMenu.escape"))).toBeTruthy()
    expectNoEnglish("open")
    await user.type(screen.getByRole("searchbox", { name: byKey("commandMenu.searchLabel") }), "ωωω")
    expect(screen.getByText(byKey("commandMenu.noResults"))).toBeTruthy()
    expectNoEnglish("no results")
  })

  test("CommandMenu — pending", () => {
    render(
      <Localized>
        <CommandMenu isOpen onOpenChange={() => {}} isPending>
          <CommandMenuSearch />
          <CommandMenuList>
            <CommandMenuItem id="ν">Νέο έργο</CommandMenuItem>
          </CommandMenuList>
        </CommandMenu>
      </Localized>,
    )
    expect(screen.getByRole("progressbar", { name: byKey("loader.label") })).toBeTruthy()
    expectNoEnglish("pending")
  })

  test("Toast — region and dismiss", async () => {
    render(
      <Localized>
        <ToastProvider>
          <Ειδοποίηση />
        </ToastProvider>
      </Localized>,
    )
    await waitFor(() => expect(screen.getByRole("button", { name: byKey("toast.dismiss") })).toBeTruthy())
    expect(screen.getByRole("region", { name: byKey("toast.region") })).toBeTruthy()
    expectNoEnglish("a toast")
  })

  test("Carousel — region and both buttons", () => {
    render(
      <Localized>
        <Carousel aria-label="Προϊόντα">
          <CarouselContent>
            <CarouselItem>Πρώτο</CarouselItem>
            <CarouselItem>Δεύτερο</CarouselItem>
          </CarouselContent>
          <CarouselHandler>
            <CarouselButton segment="previous" />
            <CarouselButton segment="next" />
          </CarouselHandler>
        </Carousel>
      </Localized>,
    )
    expect(screen.getByRole("button", { name: byKey("carousel.next") })).toBeTruthy()
    expectNoEnglish("carousel")
  })

  test("Gallery — hero, thumbnails, lightbox", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <Gallery items={ΕΙΚΟΝΕΣ} />
      </Localized>,
    )
    expect(screen.getAllByRole("button", { name: byKey("gallery.thumbnail") })).toHaveLength(2)
    expectNoEnglish("strip")
    await user.click(screen.getByRole("button", { name: byKey("gallery.enlarge") }))
    expect(screen.getByRole("dialog", { name: byKey("gallery.lightbox") })).toBeTruthy()
    expect(screen.getByRole("button", { name: byKey("gallery.previous") })).toBeTruthy()
    expectNoEnglish("lightbox")
  })

  test("Sidebar — trigger and rail, then the phone overlay", async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <Localized>
        <SidebarProvider>
          <Sidebar>
            <SidebarContent>Περιεχόμενο</SidebarContent>
            <Rail />
          </Sidebar>
          <SidebarTrigger />
        </SidebarProvider>
      </Localized>,
    )
    expect(screen.getAllByRole("button", { name: byKey("sidebar.toggle") })).toHaveLength(2)
    expectNoEnglish("desktop")
    unmount()

    const restore = asPhone()
    try {
      render(
        <Localized>
          <SidebarProvider>
            <Sidebar>
              <SidebarContent>Περιεχόμενο</SidebarContent>
            </Sidebar>
            <SidebarTrigger />
          </SidebarProvider>
        </Localized>,
      )
      await user.click(screen.getByRole("button", { name: byKey("sidebar.toggle") }))
      const overlay = screen.getByRole("dialog", { name: byKey("sidebar.label") })
      expect(overlay.textContent).toContain("Περιεχόμενο")
      expectNoEnglish("phone overlay")
    } finally {
      restore()
    }
  })

  test("Navbar — the phone bar and its drawer", async () => {
    const user = userEvent.setup()
    const restore = asPhone()
    try {
      render(
        <Localized>
          <NavbarProvider>
            <Navbar>Σύνδεσμοι</Navbar>
          </NavbarProvider>
        </Localized>,
      )
      expectNoEnglish("phone bar")
      await user.click(screen.getByRole("button", { name: byKey("navbar.toggle") }))
      expect(screen.getByRole("dialog", { name: byKey("navbar.label") })).toBeTruthy()
      expectNoEnglish("drawer")
    } finally {
      restore()
    }
  })

  test("NavbarTrigger on its own", () => {
    render(
      <Localized>
        <NavbarProvider>
          <NavbarTrigger />
        </NavbarProvider>
      </Localized>,
    )
    expectNoEnglish("trigger")
  })

  test("TableOfContents — landmark and collapsible header", () => {
    const items = [{ id: "εγκατάσταση", title: "Εγκατάσταση", level: 2 }]
    render(
      <Localized>
        <TableOfContents items={items} />
        <TableOfContents items={items} collapsible />
      </Localized>,
    )
    expect(screen.getAllByRole("navigation", { name: byKey("tableOfContents.label") })).toHaveLength(2)
    expect(screen.getByRole("button", { name: byKey("tableOfContents.label") })).toBeTruthy()
    expectNoEnglish("table of contents")
  })

  test("QuickActions — the FAB and the open panel", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <QuickActions>
          <QuickActionsFab />
          <QuickActionsContent side="bottom">
            <QuickActionsItem id="ν">Νέο έργο</QuickActionsItem>
          </QuickActionsContent>
        </QuickActions>
      </Localized>,
    )
    expectNoEnglish("FAB")
    await user.click(screen.getByRole("button", { name: byKey("quickActions.label") }))
    expect(screen.getByRole("menu", { name: byKey("quickActions.label") })).toBeTruthy()
    expectNoEnglish("panel")
  })

  test("Stepper, TypingIndicator, Loader, StatusDot", () => {
    const steps = [
      { id: "α", label: "Στοιχεία", status: "done" as const },
      { id: "β", label: "Πληρωμή", status: "active" as const },
    ]
    render(
      <Localized>
        <Stepper steps={steps} />
        <Stepper steps={steps} variant="kiosk" />
        <TypingIndicator />
        <Loader />
        <Loader variant="ring" />
        {(["online", "idle", "busy", "offline", "unknown"] as const).map((tone) => (
          <StatusDot key={tone} tone={tone} />
        ))}
      </Localized>,
    )
    expect(screen.getByText(byKey("statusDot.offline"))).toBeTruthy()
    expect(screen.getByText(byKey("typingIndicator.label"))).toBeTruthy()
    expectNoEnglish("small display components")
  })

  test("Snippet — before and after the copy", async () => {
    // `userEvent.setup()` puts a clipboard stub on `navigator` for the test.
    const user = userEvent.setup()
    render(
      <Localized>
        <Snippet text="ν ε ο" />
      </Localized>,
    )
    expectNoEnglish("ready")
    await user.click(screen.getByRole("button", { name: byKey("snippet.copyCommand") }))
    await waitFor(() => expect(screen.getByRole("button", { name: byKey("snippet.copied") })).toBeTruthy())
    expectNoEnglish("copied")
  })

  test("AlertDialog and useConfirm", async () => {
    const { unmount } = render(
      <Localized>
        <AlertDialog isOpen title="Διαγραφή;" description="Δεν αναιρείται." />
      </Localized>,
    )
    expect(screen.getByRole("button", { name: byKey("alertDialog.confirm") })).toBeTruthy()
    expectNoEnglish("alert dialog")
    unmount()

    render(
      <Localized>
        <ConfirmProvider>
          <Ερώτηση />
        </ConfirmProvider>
      </Localized>,
    )
    await act(async () => {})
    await waitFor(() => expect(screen.getByRole("alertdialog")).toBeTruthy())
    expect(screen.getByRole("button", { name: byKey("alertDialog.cancel") })).toBeTruthy()
    expectNoEnglish("useConfirm")
  })
})
