"use client"

import { Search } from "lucide-react"
import { createContext, use, useEffect } from "react"
import type {
  AutocompleteProps,
  CollectionRenderer,
  MenuProps,
  MenuTriggerProps,
  ModalOverlayProps,
  SearchFieldProps,
} from "react-aria-components"
import {
  Autocomplete,
  Button,
  Collection,
  CollectionRendererContext,
  composeRenderProps,
  DefaultCollectionRenderer,
  Dialog,
  Header,
  Input,
  Menu as MenuPrimitive,
  MenuSection,
  Modal,
  ModalContext,
  ModalOverlay,
  OverlayTriggerStateContext,
  SearchField,
  useFilter,
} from "react-aria-components"
import { DropdownKeyboard } from "@/components/dropdown"
import { Loader } from "@/components/loader"
import {
  MenuDescription,
  MenuItem,
  MenuLabel,
  type MenuSectionProps,
  MenuSeparator,
} from "@/components/menu"
import { useUiMessages } from "@/lib/messages"
import { cn } from "@/lib/utils"

/**
 * Command Menu — quebi design system
 *
 * A ⌘K command palette built on react-aria-components' Autocomplete + Modal.
 * Renders the elevated floating surface (hairline edge, surface radius, float
 * shadow) inside a dimmed overlay, with a search row, sectioned results under
 * eyebrow headers, keyboard shortcut hints, and a footer. Items reuse the
 * shared Menu/Dropdown styling (control-radius rows, `raised` on hover
 * and focus).
 */

interface CommandMenuProviderProps {
  isPending?: boolean
  escapeButton?: boolean
}

const CommandMenuContext = createContext<CommandMenuProviderProps | undefined>(undefined)

const useCommandMenu = () => {
  const context = use(CommandMenuContext)

  if (!context) {
    throw new Error("useCommandMenu must be used within a <CommandMenuProvider />")
  }

  return context
}

const sizes = {
  xs: "sm:max-w-xs",
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
}

interface CommandMenuProps extends AutocompleteProps, MenuTriggerProps, CommandMenuProviderProps {
  isDismissable?: boolean
  "aria-label"?: string
  shortcut?: string
  className?: string
  size?: keyof typeof sizes
  overlay?: Pick<ModalOverlayProps, "className">
}

const CommandMenu = ({
  onOpenChange,
  className,
  isDismissable = true,
  escapeButton = true,
  isPending,
  overlay,
  size = "lg",
  shortcut,
  ...props
}: CommandMenuProps) => {
  const messages = useUiMessages("commandMenu")
  const { contains } = useFilter({ sensitivity: "base" })
  const filter = (textValue: string, inputValue: string) => contains(textValue, inputValue)
  useEffect(() => {
    if (!shortcut) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === shortcut && (e.metaKey || e.ctrlKey)) {
        onOpenChange?.(true)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [shortcut, onOpenChange])
  return (
    <CommandMenuContext value={{ isPending: isPending, escapeButton: escapeButton }}>
      <ModalContext value={{ isOpen: props.isOpen, onOpenChange: onOpenChange }}>
        <ModalOverlay
          {...props}
          isDismissable={isDismissable}
          className={composeRenderProps(overlay?.className, (resolved) =>
            cn(
              "fixed inset-0 z-50 h-(--visual-viewport-height,100vh) w-screen overflow-clip bg-black/60 backdrop-blur-sm",
              "grid grid-rows-[1fr_auto] justify-items-center text-center sm:grid-rows-[1fr_auto_3fr]",
              "entering:fade-in entering:animate-in entering:duration-300 entering:ease-out",
              "exiting:fade-out exiting:animate-out exiting:ease-in",
              resolved,
            ),
          )}
        >
          <Modal
            className={cn(
              "row-start-2 overflow-clip border border-quebi-hairline bg-quebi-elevated text-start text-quebi-fg shadow-quebi-float outline-none md:row-start-1",
              "max-h-[calc(var(--visual-viewport-height)*0.8)] w-full sm:fixed sm:top-[10%] sm:left-1/2 sm:-translate-x-1/2",
              "sm:rounded-(--q-radius-surface)",
              sizes[size],
              "entering:slide-in-from-bottom sm:entering:zoom-in-95 sm:entering:slide-in-from-bottom-0 entering:animate-in entering:duration-300 entering:ease-out",
              "exiting:slide-out-to-bottom sm:exiting:zoom-out-95 sm:exiting:slide-out-to-bottom-0 exiting:animate-out exiting:ease-in",
              className,
            )}
          >
            <Dialog
              aria-label={props["aria-label"] ?? messages.label}
              className="flex max-h-[inherit] flex-col overflow-clip outline-hidden"
            >
              <Autocomplete filter={filter} {...props} />
            </Dialog>
          </Modal>
        </ModalOverlay>
      </ModalContext>
    </CommandMenuContext>
  )
}

interface CommandMenuSearchProps extends SearchFieldProps {
  placeholder?: string
  className?: string
}

const CommandMenuSearch = ({ className, placeholder, ...props }: CommandMenuSearchProps) => {
  const state = use(OverlayTriggerStateContext)
  if (!state) throw new Error("CommandMenuSearch must be used within a CommandMenu")
  const { isPending, escapeButton } = useCommandMenu()
  const messages = useUiMessages("commandMenu")
  return (
    <SearchField
      aria-label={messages.searchLabel}
      autoFocus
      className={cn("flex w-full items-center px-2.5 py-1", className)}
      {...props}
    >
      {isPending ? (
        <Loader className="size-4.5" variant="spin" />
      ) : (
        <Search
          data-slot="command-menu-search-icon"
          className="size-5 shrink-0 text-quebi-fg-muted"
        />
      )}
      <Input
        placeholder={placeholder ?? messages.searchPlaceholder}
        className="w-full min-w-0 bg-transparent px-2.5 py-2 text-base text-quebi-fg placeholder-quebi-fg-subtle outline-hidden focus:outline-hidden sm:px-2 sm:py-1.5 sm:text-sm [&::-ms-reveal]:hidden [&::-webkit-search-cancel-button]:hidden"
      />
      {escapeButton && (
        <Button
          onPress={() => state?.close()}
          className="hidden cursor-default rounded-(--q-radius-mark) border border-quebi-hairline font-mono text-quebi-fg-subtle transition-colors duration-150 hover:bg-quebi-raised hover:text-quebi-fg lg:inline lg:px-1.5 lg:py-0.5 lg:text-xs"
        >
          {messages.escape}
        </Button>
      )}
    </SearchField>
  )
}

const CommandMenuList = <T extends object>({ className, ...props }: MenuProps<T>) => {
  return (
    <CollectionRendererContext.Provider value={renderer}>
      <MenuPrimitive
        className={composeRenderProps(className, (resolved) =>
          cn(
            "quebi-scrollbar relative grid max-h-full flex-1 grid-cols-[auto_1fr] content-start overflow-y-auto overflow-x-hidden border-quebi-hairline border-t p-2 sm:max-h-110 *:[[role=group]]:mb-6 *:[[role=group]]:last:mb-0",
            resolved,
          ),
        )}
        {...props}
      />
    </CollectionRendererContext.Provider>
  )
}

const CommandMenuSection = <T extends object>({
  className,
  ref,
  ...props
}: MenuSectionProps<T>) => {
  return (
    <MenuSection
      ref={ref}
      className={cn("col-span-full grid grid-cols-[auto_1fr] content-start", className)}
      {...props}
    >
      {"label" in props && (
        <Header className="col-span-full mb-1 min-w-(--trigger-width) truncate px-2.5 quebi-eyebrow">
          {props.label}
        </Header>
      )}
      <Collection items={props.items}>{props.children}</Collection>
    </MenuSection>
  )
}

const CommandMenuItem = ({ className, ...props }: React.ComponentProps<typeof MenuItem>) => {
  const textValue =
    props.textValue || (typeof props.children === "string" ? props.children : undefined)
  return (
    <MenuItem
      {...props}
      textValue={textValue}
      className={composeRenderProps(className, (resolved) =>
        cn("items-center gap-y-0.5", resolved),
      )}
    />
  )
}

interface CommandMenuDescriptionProps extends React.ComponentProps<typeof MenuDescription> {}

const CommandMenuDescription = ({ className, ...props }: CommandMenuDescriptionProps) => {
  return (
    <MenuDescription className={cn("col-start-3 row-start-1 ms-auto", className)} {...props} />
  )
}

/** The list's empty state: a component of its own so it can read the catalogue. */
const CommandMenuEmpty = () => {
  const messages = useUiMessages("commandMenu")
  return (
    <div className="col-span-full p-4 text-center text-quebi-fg-muted text-sm">
      {messages.noResults}
    </div>
  )
}

const renderer: CollectionRenderer = {
  CollectionRoot(props) {
    if (props.collection.size === 0) {
      return <CommandMenuEmpty />
    }
    return <DefaultCollectionRenderer.CollectionRoot {...props} />
  },
  CollectionBranch: DefaultCollectionRenderer.CollectionBranch,
}

const CommandMenuSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparator>) => (
  <MenuSeparator className={cn("-mx-2", className)} {...props} />
)

/**
 * The footer sits on the palette's text column: `px-4.5` is 18px, which is
 * where the search placeholder (SearchField `px-2.5` + Input `sm:px-2`), the
 * section headers (List `p-2` + Header `px-2.5`) and the item labels (List
 * `p-2` + `dropdownItemStyles` `sm:px-2.5`) all land. It used to be `px-2`, so
 * the footer copy hung 10px to the left of everything above it. `py-2` matches
 * the search row's 10px rather than crowding at 6px.
 *
 * It deliberately does not style bare `<kbd>` children. It used to, with a
 * `*:[kbd]:…` block that was a second, worse `Kbd` — 16px tall and with no
 * horizontal padding, so anything longer than one glyph ("esc") sat flush
 * against its own ring. `Kbd` from `@/components/keyboard` is the padded,
 * monospace, hairline version; put one in the footer. Restoring the arbitrary
 * variants alongside it is not an option: `*:[kbd]:` matches a `<Kbd>` direct
 * child too, and the two class sets would fight.
 */
const CommandMenuFooter = ({ className, ...props }: React.ComponentProps<"div">) => {
  return (
    <div
      className={cn(
        "flex-none border-quebi-hairline border-t px-4.5 py-2 text-quebi-fg-muted text-sm",
        className,
      )}
      {...props}
    />
  )
}

const CommandMenuLabel = MenuLabel
const CommandMenuShortcut = ({
  className,
  ...props
}: React.ComponentProps<typeof DropdownKeyboard>) => (
  <DropdownKeyboard
    className={cn(
      "gap-0.5 font-mono text-quebi-label uppercase *:inset-ring *:inset-ring-quebi-hairline *:grid *:size-5.5 *:place-content-center *:bg-quebi-bg",
      className,
    )}
    {...props}
  />
)

export type { CommandMenuDescriptionProps, CommandMenuProps, CommandMenuSearchProps }
export {
  CommandMenu,
  CommandMenuDescription,
  CommandMenuFooter,
  CommandMenuItem,
  CommandMenuLabel,
  CommandMenuList,
  CommandMenuSearch,
  CommandMenuSection,
  CommandMenuSeparator,
  CommandMenuShortcut,
}
