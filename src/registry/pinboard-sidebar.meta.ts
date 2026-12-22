import type { ComponentMeta } from "./types"

export const pinboardSidebarMeta: ComponentMeta = {
  slug: "pinboard-sidebar",
  name: "Pinboard Sidebar",
  description:
    "The short navigation bar each user composes herself, read from a PinboardProvider. A fixed block (the directory entry with its shortcut, then home), then her own list: workspace and workflow groups under a filled head that folds, entries tinted in the workspace's hue, open counts at the right, one recipe for the current page, and a dashed temporary row for an open page that is not pinned — at the position it would be pinned to. Customise mode reorders by drag (a line between rows), by 44px buttons or by alt + arrows, removes with delete, recolours a workspace, and can be cancelled. The right edge resizes by drag or arrow keys and snaps to an icon rail with tooltips. Every row is 40px in every state.",
  category: "Navigation",
  messages: ["pinboard"],
  tags: [
    "navigation",
    "sidebar",
    "pin",
    "personalization",
    "workspace",
    "drag and drop",
    "resizable",
    "collapsible",
    "interactive",
  ],
}
