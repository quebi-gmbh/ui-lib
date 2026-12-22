import type { ComponentMeta } from "./types"

export const pinboardDirectoryMeta: ComponentMeta = {
  slug: "pinboard-directory",
  name: "Pinboard Directory",
  description:
    "The “all areas” window of a pinnable navigation, read from a PinboardProvider: a large centred dialog that opens from the sidebar's first entry or ctrl/⌘ K with the search field focused. Empty, it is the directory of the whole app — the user's pages, workflows by purpose, one workspace at a time behind a chip per workspace, and recently and often opened records. Typing turns it into one flat search across all of them plus the app's parametrised quick actions, and enter opens the first result. Every row is two targets: the row opens the area and closes the window, the pin adds it to or removes it from the bar. Shows open counts for every area and tags new ones.",
  category: "Overlays",
  messages: ["pinboard"],
  tags: ["overlay", "search", "directory", "command", "palette", "pin", "navigation", "keyboard"],
}
