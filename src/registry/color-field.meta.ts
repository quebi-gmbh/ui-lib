import type { ComponentMeta } from "./types"

export const colorFieldMeta: ComponentMeta = {
  slug: "color-field",
  name: "Color Field",
  description:
    "Accessible text input for editing a color as a hex value, built on react-aria-components and styled with the quebi design system. Parses and validates color input and threads value, validation, and disabled state to its field primitives.",
  category: "Color",
  tags: ["form", "input", "color", "hex", "interactive"],
  messages: ["colorPicker"],
}
