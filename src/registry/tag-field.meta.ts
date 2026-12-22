import type { ComponentMeta } from "./types"

export const tagFieldMeta: ComponentMeta = {
  slug: "tag-field",
  name: "Tag Field",
  description:
    "Text field that commits typed entries into removable hairline chips on Enter, comma, or semicolon. Built on react-aria-components and styled with the quebi design system; supports controlled and uncontrolled values, case-insensitive de-duplication, required validation, and a hidden mirror input for native form submission.",
  category: "Inputs",
  tags: ["form", "input", "tags", "chips", "multi-value"],
  messages: ["tagField"],
}
