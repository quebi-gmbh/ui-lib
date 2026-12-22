import { Calendar, CreditCard, Plus, Settings, User, Users } from "lucide-react"
import { useState } from "react"
import {
  CommandMenu,
  CommandMenuDescription,
  CommandMenuFooter,
  CommandMenuItem,
  CommandMenuLabel,
  CommandMenuList,
  CommandMenuSearch,
  CommandMenuSection,
  CommandMenuShortcut,
} from "@/components/command-menu"
import { Button } from "@/components/button"
import { Kbd } from "@/components/keyboard"
import type { ComponentExample } from "./types"

const Palette = ({
  isOpen,
  onOpenChange,
  isPending,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  isPending?: boolean
}) => (
  <CommandMenu isOpen={isOpen} onOpenChange={onOpenChange} isPending={isPending} shortcut="k">
    <CommandMenuSearch placeholder="Type a command or search..." />
    <CommandMenuList>
      <CommandMenuSection label="Suggestions">
        <CommandMenuItem textValue="Calendar">
          <Calendar data-slot="icon" />
          <CommandMenuLabel>calendar</CommandMenuLabel>
        </CommandMenuItem>
        <CommandMenuItem textValue="Search users">
          <Users data-slot="icon" />
          <CommandMenuLabel>search users</CommandMenuLabel>
          <CommandMenuDescription>team</CommandMenuDescription>
        </CommandMenuItem>
        <CommandMenuItem textValue="New project">
          <Plus data-slot="icon" />
          <CommandMenuLabel>new project</CommandMenuLabel>
          <CommandMenuShortcut>⌘N</CommandMenuShortcut>
        </CommandMenuItem>
      </CommandMenuSection>
      <CommandMenuSection label="Settings">
        <CommandMenuItem textValue="Profile">
          <User data-slot="icon" />
          <CommandMenuLabel>profile</CommandMenuLabel>
          <CommandMenuShortcut>⌘P</CommandMenuShortcut>
        </CommandMenuItem>
        <CommandMenuItem textValue="Billing">
          <CreditCard data-slot="icon" />
          <CommandMenuLabel>billing</CommandMenuLabel>
        </CommandMenuItem>
        <CommandMenuItem textValue="Settings">
          <Settings data-slot="icon" />
          <CommandMenuLabel>settings</CommandMenuLabel>
          <CommandMenuShortcut>⌘S</CommandMenuShortcut>
        </CommandMenuItem>
      </CommandMenuSection>
    </CommandMenuList>
    <CommandMenuFooter>
      {/* Keys are the instructions for a keyboard. On a touch screen there is
          no ↵ to press, so the hint says what a finger does instead — a CSS
          media query, not a JS check, so the prerender and the hydration agree. */}
      <span className="pointer-coarse:hidden">
        Press <Kbd>↵</Kbd> to select, <Kbd>esc</Kbd> to close.
      </span>
      <span className="hidden pointer-coarse:inline">Tap a command to run it.</span>
    </CommandMenuFooter>
  </CommandMenu>
)

export const commandMenuExamples: ComponentExample[] = [
  {
    title: "Command palette",
    description:
      "Open with the button or press ⌘K. Sectioned results with icons, descriptions, and shortcut hints.",
    render: () => {
      const [isOpen, setIsOpen] = useState(false)
      return (
        <>
          <Button intent="outline" size="sm" onPress={() => setIsOpen(true)}>
            Open command menu (⌘K)
          </Button>
          <Palette isOpen={isOpen} onOpenChange={setIsOpen} />
        </>
      )
    },
  },
  {
    title: "Pending state",
    description: "Set `isPending` to swap the search icon for a spinner while results load.",
    render: () => {
      const [isOpen, setIsOpen] = useState(false)
      return (
        <>
          <Button intent="outline" size="sm" onPress={() => setIsOpen(true)}>
            Open (loading)
          </Button>
          <Palette isOpen={isOpen} onOpenChange={setIsOpen} isPending />
        </>
      )
    },
  },
]
