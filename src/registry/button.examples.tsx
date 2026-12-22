import { Play, Star } from "lucide-react"
import { Button } from "@/components/button"
import type { ComponentExample } from "./types"

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>
)

export const buttonExamples: ComponentExample[] = [
  {
    title: "Intents",
    description:
      "Five intents. The solid primary is the one call to action on a surface; the others step down from it.",
    render: () => (
      <Row>
        <Button intent="primary">get started →</Button>
        <Button intent="secondary">preview</Button>
        <Button intent="outline">cancel</Button>
        <Button intent="ghost">dismiss</Button>
        <Button intent="danger">delete</Button>
      </Row>
    ),
  },
  {
    title: "Sizes",
    render: () => (
      <Row>
        <Button size="xs">extra small</Button>
        <Button size="sm">small</Button>
        <Button size="md">default</Button>
        <Button size="lg">large</Button>
        <Button size="xl">extra large</Button>
      </Row>
    ),
  },
  {
    title: "With icon",
    render: () => (
      <Row>
        <Button intent="primary">
          <Play data-slot="icon" aria-hidden="true" />
          run match
        </Button>
        <Button intent="outline">
          <Star data-slot="icon" aria-hidden="true" />
          favourite
        </Button>
      </Row>
    ),
  },
  {
    title: "Disabled",
    render: () => (
      <Row>
        <Button intent="primary" isDisabled>
          disabled
        </Button>
        <Button intent="outline" isDisabled>
          disabled
        </Button>
      </Row>
    ),
  },
]
