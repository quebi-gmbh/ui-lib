import type { ComponentMeta } from "./types"

export const commandMenuMeta: ComponentMeta = {
  slug: "command-menu",
  name: "Command Menu",
  description:
    "A ⌘K command palette built on react-aria-components' Autocomplete and Modal, styled with the quebi design system. Renders the elevated surface inside a dimmed overlay with a quebi search field, sectioned results with descriptions, keyboard shortcut hints, and a footer. Composes the menu and dropdown item styling, so the focused result takes the raised ground.",
  category: "Overlays",
  tags: ["overlay", "command", "palette", "cmdk", "search", "menu", "keyboard"],
  messages: ["commandMenu", "loader"],
}
