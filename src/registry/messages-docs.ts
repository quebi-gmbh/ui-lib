import { defaultUiMessages, type UiMessages } from "../lib/messages"

/**
 * The message catalogue, as rows a page or an API entry can print.
 *
 * A text message documents itself: its key and its English. A function does
 * not — its source is minified in the site bundle and says nothing to a reader
 * anyway — so each one is called here with its arguments as `{placeholders}`,
 * which turns `showing` into "Showing {from}–{to} of {total}": the sentence a
 * translator is replacing, with the holes in it named.
 *
 * The samples are typed against `UiMessages`, so a function message added to
 * the catalogue without a sample here is a type error rather than a row that
 * silently goes missing from the docs.
 */

type MessageFunction = (args: never) => string

type FunctionKeys<T> = {
  [K in keyof T]: T[K] extends MessageFunction ? K : never
}[keyof T]

type Samples = {
  [Namespace in keyof UiMessages]: {
    [Key in FunctionKeys<UiMessages[Namespace]>]: UiMessages[Namespace][Key] extends (
      args: infer Args,
    ) => string
      ? Required<Args>
      : never
  }
}

/** A count whose text is a placeholder and whose number picks the plural. */
const count = (name = "count") => ({ count: 2, countText: `{${name}}` })

const samples: Samples = {
  table: {
    showing: { from: "{from}", to: "{to}", total: "{total}" },
    perPage: { size: "{size}" },
    densityValue: { density: "{density}" },
    rowsSelected: { ...count(), isAllMatching: false },
    selectAllMatching: { total: "{total}" },
    unsavedChanges: count(),
    filterColumn: { column: "{column}", isActive: false },
    columnOptions: { column: "{column}" },
  },
  filter: {
    fieldWithOperator: { field: "{field}", operator: "{operator}" },
    operatorOf: { field: "{field}" },
    rangeFrom: { field: "{field}" },
    rangeTo: { field: "{field}" },
    lowest: { value: "{value}" },
    highest: { value: "{value}" },
    searchValues: { field: "{field}" },
    values: { field: "{field}" },
    clearFilter: { field: "{field}" },
    describeRange: { from: "{from}", to: "{to}" },
    describeAtLeast: { from: "{from}" },
    describeAtMost: { to: "{to}" },
    describeSelected: count(),
    describeWithOperator: { operator: "{operator}", value: "{value}" },
    filtersCount: count(),
    showResultsCount: count(),
    showMore: count(),
    resultsOfTotal: { ...count(), total: "{total}" },
    valueFor: { field: "{field}" },
    removeCondition: { field: "{field}" },
    results: count(),
    conditionsNotApplied: count(),
  },
  pagination: {
    enterPageBetween: { last: "{last}" },
  },
  fileTrigger: {},
  dialog: {},
  numberField: {},
  searchField: {},
  calendar: {
    weekNumber: { week: "{week}" },
    weekOfRange: { week: "{week}", range: "{range}" },
    weekField: { week: "{week}", range: "{range}" },
  },
  calendarViews: {
    currentView: { switcher: "{switcher}", view: "{view}" },
    more: count(),
    monthCount: count(),
    eventsOnDay: { ...count(), date: "{date}" },
    upToInADay: { max: "{max}" },
    eventStartTime: { event: "{event}" },
    eventEndTime: { event: "{event}" },
    span: { span: "{span}" },
    spanStartTime: { span: "{span}" },
    spanEndTime: { span: "{span}" },
    spanRange: { span: "{span}", from: "{from}", to: "{to}" },
  },
  timeline: {
    quarter: { quarter: "{quarter}", year: "{year}" },
    week: { week: "{week}", year: "{year}" },
    showMore: count(),
  },
  // @merge-anchor samples calendar
  commandMenu: {},
  toast: {},
  carousel: {},
  gallery: {
    thumbnail: count(),
  },
  sidebar: {},
  navbar: {},
  tableOfContents: {},
  quickActions: {},
  stepper: {},
  typingIndicator: {},
  loader: {},
  snippet: {},
  statusDot: {},
  alertDialog: {},
  // @merge-anchor samples chrome
  select: {
    removeItem: { name: "{name}" },
  },
  tagField: {
    removeTag: { tag: "{tag}" },
  },
  colorPicker: {},
  storagePicker: {
    gigabytes: count("size"),
    terabytes: count("size"),
  },
  commitGraph: {},
  // @merge-anchor samples picker
  pinboard: {
    openElsewhere: count(),
    pin: { name: "{name}" },
    unpin: { name: "{name}" },
    removed: { name: "{name}" },
    drag: { name: "{name}" },
    workspaceDefault: { hue: "{hue}" },
    fold: { name: "{name}" },
    unfold: { name: "{name}" },
    hidden: count(),
    enterOpens: count(),
    backTo: { name: "{name}" },
  },
  // @merge-anchor samples pinboard
}

export interface MessageDoc {
  /** Dotted path into `UiMessages`, e.g. `table.showing`. */
  key: string
  /** The arguments a function message takes; absent for a plain text. */
  args?: string[]
  /** The English default, with any arguments shown as `{placeholders}`. */
  english: string
}

/** Every message in the given namespaces, in catalogue order. */
export function messageDocs(namespaces: readonly (keyof UiMessages)[]): MessageDoc[] {
  const rows: MessageDoc[] = []
  for (const namespace of namespaces) {
    const messages = defaultUiMessages[namespace] as unknown as Record<string, unknown>
    const nsSamples = samples[namespace] as Record<string, Record<string, unknown> | undefined>
    for (const [key, value] of Object.entries(messages)) {
      const path = `${namespace}.${key}`
      if (typeof value === "string") {
        rows.push({ key: path, english: value })
      } else if (typeof value === "function") {
        const sample = nsSamples[key] ?? {}
        rows.push({
          key: path,
          args: Object.keys(sample),
          english: (value as (args: unknown) => string)(sample),
        })
      } else if (value && typeof value === "object") {
        for (const [inner, text] of Object.entries(value)) {
          rows.push({ key: `${path}.${inner}`, english: String(text) })
        }
      }
    }
  }
  return rows
}
