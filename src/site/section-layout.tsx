import { useId, useRef, useState } from "react"
import { Outlet } from "react-router"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"
import { SKIP_TARGET } from "@/site/skip-link"

/**
 * The layout the two catalog sections share: a section sidebar beside the
 * page from `lg` up, and below that a disclosure button that shows the same
 * sidebar above the page.
 *
 * The button names what it opens (`aria-controls`) as well as whether it is
 * open, and Escape closes it — from the button or from anywhere inside the
 * sidebar, which then hands focus back to the button so it is not stranded on
 * a link that has just been hidden. An Escape the sidebar's own search field
 * spends on clearing its text does not get here: react-aria stops it.
 *
 * No bottom padding of its own: the footer's `mt-quebi-10` is the gap between
 * the last section and the footer rule. The shell used to add another
 * `pb-quebi-10` on top, which stacked into a 240px empty band under every
 * component and rule page.
 */
export function SectionLayout({
  label,
  sidebar,
}: {
  /** The button's text: the section's name. */
  label: string
  /** The sidebar, given the callback that closes it after a link is followed. */
  sidebar: (close: () => void) => React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const asideId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)

  const closeOnEscape = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape" || !mobileOpen) return
    event.preventDefault()
    setMobileOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <div className="quebi-shell pt-quebi-8">
      <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:gap-12">
        <Button
          ref={buttonRef}
          intent="outline"
          size="sm"
          onPress={() => setMobileOpen((open) => !open)}
          onKeyDown={closeOnEscape}
          aria-expanded={mobileOpen}
          aria-controls={asideId}
          className="mb-4 lg:hidden"
        >
          {mobileOpen ? <X data-slot="icon" aria-hidden /> : <Menu data-slot="icon" aria-hidden />}
          {label}
        </Button>

        <aside
          id={asideId}
          aria-label={label}
          onKeyDown={closeOnEscape}
          className={cn(
            mobileOpen ? "block" : "hidden",
            "mb-8 lg:mb-0 lg:block lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)]",
          )}
        >
          {sidebar(() => setMobileOpen(false))}
        </aside>

        {/* The skip link's target: past the sidebar, not just the header. */}
        <div {...SKIP_TARGET} tabIndex={-1} className="min-w-0 max-w-full outline-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
