import type { ComponentMeta } from "./types"

export const conformColorPickerMeta: ComponentMeta = {
  slug: "conform-color-picker",
  name: "Conform Color Picker",
  description:
    "The quebi Color Picker wired to Conform. Binds a hex-string field's name, default, required, and validity from field metadata, mirrors the chosen color into a hidden input, and renders inline errors.",
  category: "Conform",
  tags: ["form", "conform", "color", "color-picker", "validation"],
  messages: ["colorPicker"],
}
