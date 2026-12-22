import { RuleSidebar } from "@/site/rule-sidebar"
import { SectionLayout } from "@/site/section-layout"

/**
 * Layout for the rules section: sidebar + content, mirroring the components
 * gallery — it is the same `SectionLayout`. Its mobile toggle is a Button
 * rather than a styled <button>, which is the rule this section opens with.
 */
export default function RulesLayout() {
  return <SectionLayout label="rules" sidebar={(close) => <RuleSidebar onNavigate={close} />} />
}
