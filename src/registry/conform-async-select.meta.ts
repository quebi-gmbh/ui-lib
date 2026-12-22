import type { ComponentMeta } from "./types"

export const conformAsyncSelectMeta: ComponentMeta = {
  slug: "conform-async-select",
  name: "Conform Async Select",
  description:
    "Async Select wired to Conform: derives name and validity from field metadata, mirrors the remote-loaded selection into a hidden input for submission, and renders inline errors.",
  category: "Conform",
  tags: ["conform", "select", "single-select", "async", "form", "validation", "search"],
  messages: ["select"],
}
