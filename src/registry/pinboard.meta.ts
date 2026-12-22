import type { ComponentMeta } from "./types"

export const pinboardMeta: ComponentMeta = {
  slug: "pinboard",
  name: "Pinboard",
  description:
    "The shared half of a personal, pinnable navigation: a controlled provider holding the catalogue of every area this user may open (pages, workspaces, a workspace's pages, workflows, records) and the bar she composed from it, plus the pin that appears wherever a thing can be kept — PinToggle for a page or record header, PinTile and PinOverview for overview pages, PinParentLink for the way back, and PinboardUndo for the confirmation a removal leaves behind. The state is plain JSON to store per user; the rules (groups, where a new pin lands, what happens to an area the user may no longer see) are pure functions in lib/pinboard. Pinboard Sidebar and Pinboard Directory are the two surfaces that read it.",
  category: "Navigation",
  messages: ["pinboard"],
  tags: ["navigation", "pin", "favorites", "personalization", "sidebar", "workspace", "provider"],
  usage: {
    when: [
      "The app has more pages than fit a sidebar, repeated per workspace (organisation, team, client), and each user returns to a different handful of them.",
      "A page, a workflow or a single record should be keepable in the navigation from where it is shown.",
    ],
    whenNot: [
      "The navigation is the same short list for everybody — use Sidebar.",
      "You only need a ⌘K palette of commands, with nothing to pin — use Command Menu.",
    ],
    instead: [
      {
        job: "A fixed app navigation",
        use: [{ name: "Sidebar", slug: "sidebar" }],
      },
      {
        job: "A command palette",
        use: [{ name: "Command Menu", slug: "command-menu" }],
      },
    ],
  },
}
