import { Avatar } from "@/components/avatar"
import type { ComponentExample } from "./types"

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
)

const PHOTO =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=256&h=256&fit=crop&crop=faces"

export const avatarExamples: ComponentExample[] = [
  {
    title: "Image",
    description: "An avatar backed by a user photo. The image is clipped to the avatar box.",
    render: () => (
      <Row>
        <Avatar src={PHOTO} alt="Ada Lovelace" size="lg" />
        <Avatar src={PHOTO} alt="Ada Lovelace" size="xl" />
        <Avatar src={PHOTO} alt="Ada Lovelace" size="3xl" />
      </Row>
    ),
  },
  {
    title: "Initials fallback",
    description: "With no image, initials render in the muted ink on the raised ground.",
    render: () => (
      <Row>
        <Avatar initials="AL" alt="Ada Lovelace" size="lg" />
        <Avatar initials="GH" alt="Grace Hopper" size="xl" />
        <Avatar initials="AT" alt="Alan Turing" size="3xl" />
      </Row>
    ),
  },
  {
    title: "Coloured fallback",
    description:
      "color tints the initials with a data hue, so a row of people without photos can be told apart. Derive it from something stable about the person — their id — never from their place in the list.",
    render: () => (
      <Row>
        <Avatar initials="AL" alt="Ada Lovelace" size="lg" color="blue" />
        <Avatar initials="GH" alt="Grace Hopper" size="lg" color="orange" />
        <Avatar initials="AT" alt="Alan Turing" size="lg" color="emerald" />
        <Avatar initials="KJ" alt="Katherine Johnson" size="lg" color="amber" />
        <Avatar initials="HL" alt="Hedy Lamarr" size="lg" color="pink" />
        <Avatar initials="EN" alt="Emmy Noether" size="lg" color="violet" />
        <Avatar initials="MH" alt="Margaret Hamilton" size="lg" color="rose" />
      </Row>
    ),
  },
  {
    title: "Square",
    description: "Square variant via isSquare, for product or org logos.",
    render: () => (
      <Row>
        <Avatar src={PHOTO} alt="Ada Lovelace" size="xl" isSquare />
        <Avatar initials="QB" alt="quebi" size="xl" isSquare />
      </Row>
    ),
  },
  {
    title: "Sizes",
    description: "The scale runs xs through 9xl; here is a representative slice.",
    render: () => (
      <div className="flex flex-wrap items-end gap-3">
        {(["xs", "sm", "md", "lg", "xl", "2xl", "4xl"] as const).map((size) => (
          <div key={size} className="flex flex-col items-center gap-1.5">
            <Avatar initials="AL" alt={`Ada Lovelace, ${size}`} size={size} />
            <span className="font-mono text-quebi-caption text-quebi-fg-subtle">{size}</span>
          </div>
        ))}
      </div>
    ),
  },
]
