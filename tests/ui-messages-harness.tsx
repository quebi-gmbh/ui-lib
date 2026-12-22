/**
 * The pseudo-locale check of \`ui-messages.test.tsx\`, shared with the
 * per-family suites beside it (\`ui-messages-*.test.tsx\`).
 *
 * Every message is replaced by its own key in guillemets — \`«table.showing»\` —
 * under a Greek \`I18nProvider\`, so react-aria's own strings are Greek too.
 * After the markers are stripped, any Latin letter still on screen is English
 * an app could not reach: a text node, an \`aria-label\`, a placeholder.
 */
import { expect } from "bun:test"
import type { ReactNode } from "react"
import { I18nProvider } from "react-aria-components"
import { defaultUiMessages, type UiMessagesInput, UiMessagesProvider } from "../src/lib/messages"

/** Every message as its own key, and every function as its key plus its string arguments. */
export function pseudoLocale(): UiMessagesInput {
  const walk = (value: unknown, path: string): unknown => {
    if (typeof value === "string") return `«${path}»`
    if (typeof value === "function") {
      return (args: Record<string, unknown>) =>
        `«${path}»${Object.values(args ?? {})
          .filter((arg): arg is string => typeof arg === "string")
          .join(" ")}`
    }
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, inner]) => [
        key,
        walk(inner, `${path}.${key}`),
      ]),
    )
  }
  return Object.fromEntries(
    Object.entries(defaultUiMessages).map(([ns, messages]) => [ns, walk(messages, ns)]),
  ) as UiMessagesInput
}

export const PSEUDO = pseudoLocale()

export function Localized({ children }: { children: ReactNode }) {
  return (
    <I18nProvider locale="el-GR">
      <UiMessagesProvider messages={PSEUDO}>{children}</UiMessagesProvider>
    </I18nProvider>
  )
}

export const LABELLED = ["aria-label", "placeholder", "title", "alt", "aria-roledescription"]

/** Every string a reader can see or hear, with the markers taken out, that still has English in it. */
export function englishOnScreen(): string[] {
  const found = new Set<string>()
  const check = (text: string | null) => {
    if (!text) return
    const rest = text.replace(/«[^»]*»/g, "")
    if (/[A-Za-z]/.test(rest)) found.add(text.trim())
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement
    if (parent?.closest("script, style, template")) continue
    check(node.textContent)
  }
  for (const element of Array.from(document.body.querySelectorAll("*"))) {
    for (const attribute of LABELLED) check(element.getAttribute(attribute))
  }
  return [...found]
}

export const expectNoEnglish = (step: string) => expect({ step, english: englishOnScreen() }).toEqual({ step, english: [] })

/** By the marker a message was replaced with — which is also how the test finds the control. */
export const byKey = (key: string) => new RegExp(`«${key.replaceAll(".", "\\.")}»`)
