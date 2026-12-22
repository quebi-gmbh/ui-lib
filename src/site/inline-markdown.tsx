import type { ReactNode } from "react"
import { Code } from "@/components/text"

/**
 * The inline Markdown the registry's prose is written in, rendered.
 *
 * Descriptions, rule prose and the theme contract's notes are written as
 * Markdown — "`Brush` in `overlays`", "*next to*" — because the same strings are
 * published to `/api/**`, `llms.txt` and the skills, where Markdown is the
 * format the reader expects. On the site they used to be dropped into JSX as
 * text, so every page showed literal backticks and asterisks (task #239). The
 * source strings stay exactly as they are; this renders them.
 *
 * Deliberately a small subset, the one the records actually use:
 *
 * - `` `code` `` → the library's `<Code>`, the inline-code style used elsewhere
 *   on the site. Code spans are cut out *first*, so nothing inside one is read
 *   as emphasis: "`*-btn` / `*-button`" stays two code spans.
 * - `**strong**` → `<strong>`.
 * - `*em*` → `<em>`. An asterisk opens emphasis only at the start of a word
 *   (after whitespace or opening punctuation) and when a non-space follows it,
 *   and closes only at the end of one, so "5 * 3" and "brand-*, ink-*" stay
 *   literal.
 *
 * Pure and synchronous: the same string gives the same tree on the server and in
 * the browser, so the prerendered HTML hydrates without a mismatch. Anything the
 * subset does not recognise is left as the text it was.
 */
export function InlineMarkdown({ children }: { children: string | undefined | null }): ReactNode {
  if (!children) return null
  return renderInlineMarkdown(children)
}

const CODE_SPAN = /`([^`]+)`/g
// `**strong**` before `*em*`, so a double asterisk is never read as two singles.
// An opener sits at the start, after whitespace or after opening punctuation;
// a closer before the end, whitespace or closing punctuation. That is what keeps
// "brand-*, ink-*" literal: its first asterisk follows a hyphen. A slash is
// neither, and emphasis never starts or ends beside one, so a glob in prose
// that forgot its backticks — "app/**/*.{tsx,jsx}, src/**/*.{tsx,jsx}" — stays
// a glob instead of turning its middle bold.
const EMPHASIS =
  /(?<=^|[\s([{"'“‘—–])(\*\*|\*)(?=[^\s*/])(.+?)(?<=[^\s*/])\1(?=$|[\s.,;:!?)\]}"'”’—–])/gu

/** The tree for one string, as an array of text and elements. */
export function renderInlineMarkdown(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(CODE_SPAN)) {
    const start = match.index ?? 0
    if (start > last) out.push(...renderEmphasis(text.slice(last, start), out.length))
    // A code span in prose can be one long unbreakable token
    // (`new Intl.DateTimeFormat().resolvedOptions().timeZone`), which pushed a
    // 390px page sideways; it may break anywhere rather than overflow.
    out.push(
      <Code key={`c${out.length}`} className="wrap-break-word">
        {match[1]}
      </Code>,
    )
    last = start + match[0].length
  }
  if (last < text.length) out.push(...renderEmphasis(text.slice(last), out.length))
  return out
}

function renderEmphasis(text: string, keyBase: number): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(EMPHASIS)) {
    const start = match.index ?? 0
    if (start > last) out.push(text.slice(last, start))
    const key = `e${keyBase + out.length}`
    out.push(
      match[1] === "**" ? (
        <strong key={key} className="font-medium text-quebi-fg">
          {match[2]}
        </strong>
      ) : (
        <em key={key}>{match[2]}</em>
      ),
    )
    last = start + match[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  // Bare strings need no key; only the elements do.
  return out
}
