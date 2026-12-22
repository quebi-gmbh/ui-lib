"use client"

import { createContext, use, useRef, useState } from "react"
import {
  MenuContent,
  type MenuContentProps,
  MenuDescription,
  MenuHeader,
  MenuItem,
  MenuLabel,
  MenuSection,
  MenuSeparator,
  MenuShortcut,
} from "@/components/menu"
import { cn } from "@/lib/utils"

/**
 * ContextMenu — quebi design system
 *
 * A right-click (context) menu built on the shared Menu overlay. The trigger
 * captures the pointer position on `contextmenu` — or on a long press, on
 * touch — and anchors the popover there.
 * All surface and item styling is inherited from `@/components/menu`; only the
 * trigger's own classes live here.
 */

interface ContextMenuTriggerContextType {
  buttonRef: React.RefObject<HTMLButtonElement | null>
  contextMenuOffset: { offset: number; crossOffset: number } | null
  setContextMenuOffset: React.Dispatch<
    React.SetStateAction<{ offset: number; crossOffset: number } | null>
  >
}

const ContextMenuTriggerContext = createContext<ContextMenuTriggerContextType | undefined>(
  undefined,
)

const useContextMenuTrigger = () => {
  const context = use(ContextMenuTriggerContext)
  if (!context) {
    throw new Error("useContextMenuTrigger must be used within a ContextMenuTrigger")
  }
  return context
}

interface ContextMenuProps {
  children: React.ReactNode
}

const ContextMenu = ({ children }: ContextMenuProps) => {
  const [contextMenuOffset, setContextMenuOffset] = useState<{
    offset: number
    crossOffset: number
  } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  return (
    <ContextMenuTriggerContext.Provider
      value={{ buttonRef, contextMenuOffset, setContextMenuOffset }}
    >
      {children}
    </ContextMenuTriggerContext.Provider>
  )
}

type ContextMenuTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement>

/** How long a finger has to rest before a press becomes a long press. */
const LONG_PRESS_MS = 500
/** How far it may drift meanwhile and still be a press rather than a scroll. */
const LONG_PRESS_SLOP = 10

const ContextMenuTrigger = ({
  className,
  onContextMenu: onContextMenuProp,
  onPointerDown: onPointerDownProp,
  onPointerMove: onPointerMoveProp,
  onPointerUp: onPointerUpProp,
  onPointerCancel: onPointerCancelProp,
  ...props
}: ContextMenuTriggerProps) => {
  const { buttonRef, setContextMenuOffset } = useContextMenuTrigger()
  const longPress = useRef<{ x: number; y: number; timer: number } | null>(null)

  const openAt = (target: HTMLElement, x: number, y: number) => {
    const rect = target.getBoundingClientRect()
    setContextMenuOffset({ offset: y - rect.bottom, crossOffset: x - rect.left })
  }

  const cancelLongPress = () => {
    if (longPress.current) window.clearTimeout(longPress.current.timer)
    longPress.current = null
  }

  const onContextMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    onContextMenuProp?.(e)
    e.preventDefault()
    cancelLongPress()
    openAt(e.currentTarget, e.clientX, e.clientY)
  }

  // A long press opens the menu on touch. Android turns one into a
  // `contextmenu` event of its own, but iOS Safari never does — there a menu
  // reached only by right-click has no way in at all. The timer is ours, so
  // the gesture is the same on both; where Android's event also arrives it
  // opens the same menu at the same point.
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerDownProp?.(e)
    if (e.pointerType === "mouse") return
    cancelLongPress()
    const target = e.currentTarget
    const { clientX: x, clientY: y } = e
    longPress.current = {
      x,
      y,
      timer: window.setTimeout(() => {
        longPress.current = null
        openAt(target, x, y)
      }, LONG_PRESS_MS),
    }
  }
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerMoveProp?.(e)
    const start = longPress.current
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > LONG_PRESS_SLOP) {
      cancelLongPress()
    }
  }
  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerUpProp?.(e)
    cancelLongPress()
  }
  const onPointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerCancelProp?.(e)
    cancelLongPress()
  }

  return (
    // biome-ignore lint/correctness/noRestrictedElements: the trigger is defined by onContextMenu, a DOM event react-aria's Button does not forward, and it spreads arbitrary button props onto the element.
    <button
      className={cn(
        "cursor-default outline-hidden disabled:opacity-60 disabled:forced-colors:disabled:text-[GrayText]",
        "focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-2 focus-visible:ring-offset-quebi-bg",
        // The long press is the menu's; without these iOS answers it with its
        // own text-selection loupe and callout first.
        "select-none [-webkit-touch-callout:none]",
        className,
      )}
      ref={buttonRef}
      aria-haspopup="menu"
      {...props}
      onContextMenu={onContextMenu}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    />
  )
}

type ContextMenuContentProps<T> = Omit<
  MenuContentProps<T>,
  "arrow" | "isOpen" | "onOpenChange" | "triggerRef" | "placement" | "shouldFlip"
>

const ContextMenuContent = <T extends object>(props: ContextMenuContentProps<T>) => {
  const { contextMenuOffset, setContextMenuOffset, buttonRef } = useContextMenuTrigger()
  return contextMenuOffset ? (
    <MenuContent
      popover={{
        isOpen: !!contextMenuOffset,
        shouldFlip: false,
        triggerRef: buttonRef,
        onOpenChange: () => setContextMenuOffset(null),
        placement: "bottom left",
        offset: contextMenuOffset.offset,
        crossOffset: contextMenuOffset.crossOffset,
      }}
      onClose={() => setContextMenuOffset(null)}
      {...props}
    />
  ) : null
}

const ContextMenuItem = MenuItem
const ContextMenuSeparator = MenuSeparator
const ContextMenuDescription = MenuDescription
const ContextMenuSection = MenuSection
const ContextMenuHeader = MenuHeader
const ContextMenuShortcut = MenuShortcut
const ContextMenuLabel = MenuLabel

export type { ContextMenuProps }
export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuDescription,
  ContextMenuHeader,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSection,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
}
