import type { ComponentMeta } from "./types"

export const stepperMeta: ComponentMeta = {
  slug: "stepper",
  name: "Stepper",
  description:
    "Horizontal progress indicator for multi-step flows, drawn in ink: the active step is the one solid bullet, done steps an ink ring, upcoming ones a hairline. Admin (labelled) and kiosk (bullet-only) variants.",
  category: "Navigation",
  tags: ["navigation", "progress", "wizard", "steps", "stepper"],
  messages: ["stepper"],
}
