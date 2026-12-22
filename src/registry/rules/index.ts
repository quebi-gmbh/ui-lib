import { bindFieldsThroughConformRule } from "./bind-fields-through-conform.rule"
import { declaredWidthIsATokenRule } from "./declared-width-is-a-token.rule"
import { formatValuesThroughTheLibraryRule } from "./format-values-through-the-library.rule"
import { gateLastResultOnIdleNavigationRule } from "./gate-last-result-on-idle-navigation.rule"
import { getRuleGroup, ruleGroups } from "./groups"
import { importComponentsNotPrimitivesRule } from "./import-components-not-primitives.rule"
import { intentButtonsMustNotBeTypeButtonRule } from "./intent-buttons-must-not-be-type-button.rule"
import { keepFilesReadableRule } from "./keep-files-readable.rule"
import { noAppearanceClassesOnLayoutElementsRule } from "./no-appearance-classes-on-layout-elements.rule"
import { noBrowserDialogsRule } from "./no-browser-dialogs.rule"
import { noClientSortingOnAServerDrivenTableRule } from "./no-client-sorting-on-a-server-driven-table.rule"
import { noHardcodedDesignValuesRule } from "./no-hardcoded-design-values.rule"
import { noNestedCardRule } from "./no-nested-card.rule"
import { noRawInteractiveElementsRule } from "./no-raw-interactive-elements.rule"
import { pageContainerDeclaresItsWidthRule } from "./page-container-declares-its-width.rule"
import { positionScrollContainersRule } from "./position-scroll-containers.rule"
import { renderFieldTextThroughTheFieldRule } from "./render-field-text-through-the-field.rule"
import { scrollOnOneAxisNamesTheOtherRule } from "./scroll-on-one-axis-names-the-other.rule"
import { seedTogglesWithDefaultSelectedRule } from "./seed-toggles-with-default-selected.rule"
import { validateOnTheServerWithTheSameSchemaRule } from "./validate-on-the-server-with-the-same-schema.rule"
import type { RuleGroup, RuleMeta, RuleSeverity } from "./types"

export * from "./types"
export * from "./why"
export { getRuleGroup, ruleGroups }

/**
 * Every rule, in reading order. Tier order inside a group is intentional:
 * the tiers build on each other.
 */
export const rulesRegistry: RuleMeta[] = [
  noRawInteractiveElementsRule,
  noAppearanceClassesOnLayoutElementsRule,
  scrollOnOneAxisNamesTheOtherRule,
  pageContainerDeclaresItsWidthRule,
  noHardcodedDesignValuesRule,
  declaredWidthIsATokenRule,
  importComponentsNotPrimitivesRule,
  keepFilesReadableRule,
  formatValuesThroughTheLibraryRule,
  noNestedCardRule,
  bindFieldsThroughConformRule,
  renderFieldTextThroughTheFieldRule,
  validateOnTheServerWithTheSameSchemaRule,
  seedTogglesWithDefaultSelectedRule,
  gateLastResultOnIdleNavigationRule,
  intentButtonsMustNotBeTypeButtonRule,
  noBrowserDialogsRule,
  noClientSortingOnAServerDrivenTableRule,
  positionScrollContainersRule,
]

export function getRule(id: string | undefined): RuleMeta | undefined {
  if (!id) return undefined
  return rulesRegistry.find((r) => r.id === id)
}

export interface RuleGroupWithRules {
  group: RuleGroup
  rules: RuleMeta[]
}

/** Rules bucketed under their group, groups in registry order, rules in registry order. */
export function groupRules(rules: RuleMeta[] = rulesRegistry): RuleGroupWithRules[] {
  return ruleGroups
    .map((group) => ({ group, rules: rules.filter((r) => r.category === group.id) }))
    .filter((g) => g.rules.length > 0)
}

/** The Badge intent that matches a severity, so listings and detail pages agree. */
export function severityIntent(severity: RuleSeverity): "danger" | "warning" {
  return severity === "error" ? "danger" : "warning"
}
