import { Heading } from "@/components/heading"
import type { ComponentExample } from "./types"

const Stack = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col gap-3">{children}</div>
)

/**
 * No example renders `level={1}`, on purpose. A level-1 Heading is an `<h1>`,
 * and a page has exactly one: here it is the page's own title, which is drawn
 * at level 1's size. An example that rendered another would put a second and a
 * third `<h1>` on this page — and teach the copy-paste reader to do the same.
 */
export const headingExamples: ComponentExample[] = [
  {
    title: "Levels",
    description:
      "Four semantic levels (h1–h4) on the display scale: display-l, display-s, title, and a light 18px. Level 1 — the default when no `level` is given — is the page's title, and a page has one; this page's own title, above, is that size. The section levels below it are 2, 3 and 4.",
    render: () => (
      <Stack>
        <Heading level={2}>match candidates in seconds.</Heading>
        <Heading level={3}>match candidates in seconds.</Heading>
        <Heading level={4}>match candidates in seconds.</Heading>
      </Stack>
    ),
  },
  {
    title: "Custom className",
    description: "Override the size or weight via className.",
    render: () => (
      <Heading level={2} className="font-thin">
        a thinner section head.
      </Heading>
    ),
  },
]
