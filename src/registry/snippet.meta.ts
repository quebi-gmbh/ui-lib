import type { ComponentMeta } from "./types"

export const snippetMeta: ComponentMeta = {
  slug: "snippet",
  name: "Snippet",
  description:
    "A single-line inline code surface for shell commands, with a copy-to-clipboard button: the command in mono on the raised ground, no border, and a fade at the edge when it runs longer than the box.",
  category: "Display",
  tags: ["code", "command", "terminal", "copy", "clipboard"],
  messages: ["snippet"],
}
