import { Badge, BadgeDot } from "@/components/badge"
import type { ComponentExample } from "./types"

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2">{children}</div>
)

export const badgeExamples: ComponentExample[] = [
  {
    title: "Intents",
    description:
      "Nine intents. The three states, brand (the signal), accent (violet) and info (blue) are tints; ai is the slate fill, neutral and outline the plain tag.",
    render: () => (
      <Row>
        <Badge intent="neutral">neutral</Badge>
        <Badge intent="brand">featured</Badge>
        <Badge intent="accent">best value</Badge>
        <Badge intent="success">live</Badge>
        <Badge intent="warning">review</Badge>
        <Badge intent="danger">overdue</Badge>
        <Badge intent="info">info</Badge>
        <Badge intent="ai">ai match</Badge>
        <Badge intent="outline">archived</Badge>
      </Row>
    ),
  },
  {
    title: "Categories",
    description:
      "The seven data hues, for a label that names a kind rather than a state. Assign them in this order — it is the one that keeps neighbours apart for a colour-blind reader — and keep the word: the hue is never the only cue.",
    render: () => (
      <Row>
        <Badge intent="blue">design</Badge>
        <Badge intent="orange">sales</Badge>
        <Badge intent="emerald">finance</Badge>
        <Badge intent="amber">support</Badge>
        <Badge intent="pink">marketing</Badge>
        <Badge intent="violet">research</Badge>
        <Badge intent="rose">legal</Badge>
      </Row>
    ),
  },
  {
    title: "With dot",
    description: "Prepend a dot for live-state indicators — it inherits the badge text colour.",
    render: () => (
      <Row>
        <Badge intent="success">
          <BadgeDot />
          live on kiosk
        </Badge>
        <Badge intent="warning">
          <BadgeDot />
          draft
        </Badge>
        <Badge intent="danger">
          <BadgeDot />
          overdue
        </Badge>
      </Row>
    ),
  },
]
