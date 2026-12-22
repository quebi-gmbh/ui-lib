"use client"

import { createContext, createElement, type ReactNode, use, useMemo } from "react"

/**
 * Every word the library itself says, in one catalogue an app can replace.
 *
 * The components draw text of their own: a pager says "Next page", a table says
 * "No rows match your filters.", a filter chip's × says "Clear Status filter".
 * Hard-coded, those are English in every app — and an app whose UI is German
 * cannot translate them without editing the copied files, which is the edit a
 * copy-paste library exists to never require. So they are read from here, and
 * an app sets them once, at the root:
 *
 * ```tsx
 * <UiMessagesProvider messages={{ pagination: { next: "Nächste Seite" } }}>
 *   <App />
 * </UiMessagesProvider>
 * ```
 *
 * **One catalogue, not one per component.** A namespace per family — `table`,
 * `filter`, `pagination` … — and all of them typed in this one file, because
 * the catalogue is what a translator works from: the complete list of what the
 * library can say is one type, and an app that writes its own as a full
 * `UiMessages` (rather than a partial) is told by the compiler about every
 * string it has not translated yet, including the ones a library update adds.
 *
 * **Partial, and merged.** `messages` is a deep partial: whatever is not given
 * falls through to the provider above, and finally to the English defaults
 * below, so an app with no provider renders exactly what it rendered before
 * this file existed. Providers nest — a page can override one namespace for its
 * subtree without restating the rest.
 *
 * **Interpolated texts are functions.** A count, a range or a column name is an
 * argument, and the function owns the sentence — word order, plurals and
 * agreement are the language's, not the component's. Numbers arrive twice: as
 * `count` for choosing a plural form, and as `countText`, already formatted for
 * the active locale (the `I18nProvider`'s), so a translation never has to call
 * `Intl` itself and a prerendered page and its hydration agree on the digits.
 *
 * A prop the component already had — `placeholder`, `label`, `submitLabel`,
 * `emptyMessage`, `aria-label` — still wins over the catalogue: a message is the
 * default for every instance, a prop is the text for one.
 *
 * Nothing here imports another `@/lib/*` module: the API generator ships each
 * one as its own registry item with no dependencies of its own.
 */

/** A count, as the number that picks a plural form and the text that shows it. */
export interface Count {
  count: number
  /** `count`, formatted for the active locale. */
  countText: string
}

/** The table family: `table`, `table-shell`, `table-controls`, `data-table`, `server-table`. */
export interface TableMessages {
  /** `Table`'s empty state when nobody passed one. */
  noRecordsFound: string
  /** `emptyMessage`: the dataset itself is empty. */
  empty: string
  /** `noResultsMessage`: the filters left nothing. */
  noResults: string
  /** The pager's summary when the page is empty, and the card layout's empty state. */
  noRows: string
  /** The pager's summary. `total` is undefined when nobody counted the rows. */
  showing: (args: { from: string; to: string; total?: string }) => string
  rowsPerPage: string
  /** One option of the rows-per-page select. */
  perPage: (args: { size: string }) => string
  /** `TableSearch`'s accessible name when it has no visible label. */
  search: string
  searchPlaceholder: string
  /** `DataTable`'s search, which matches every column. */
  searchAllColumnsPlaceholder: string
  columns: string
  chooseColumns: string
  visibleColumns: string
  resetColumns: string
  density: string
  /** The density menu's accessible name, which says what is on. */
  densityValue: (args: { density: string }) => string
  densityCompact: string
  densityNormal: string
  densityComfortable: string
  /** The bulk bar, when the selection is "all matching" and nobody counted them. */
  allMatchingSelected: string
  rowsSelected: (args: Count & { isAllMatching: boolean }) => string
  /** Offered when the whole page is selected. `total` is undefined when unknown. */
  selectAllMatching: (args: { total?: string }) => string
  clearSelection: string
  save: string
  cancel: string
  /** Read to a screen reader while a cell's edit is being saved. */
  saving: string
  unsavedChanges: (args: Count) => string
  discard: string
  expandRow: string
  collapseRow: string
  /** A header's filter button. */
  filterColumn: (args: { column: string; isActive: boolean }) => string
  /** A header's options menu. */
  columnOptions: (args: { column: string }) => string
  sortAscending: string
  sortDescending: string
  clearSort: string
  groupByColumn: string
  ungroup: string
  pinToStart: string
  pinToEnd: string
  unpin: string
  hideColumn: string
  /** The row-actions column, named for screen readers only. */
  actions: string
  tryAgain: string
  loadingMore: string
  refreshing: string
  refresh: string
  export: string
  exportVisible: string
  exportAll: string
  copySelection: string
}

/** The filter family: `filter-bar`, `filter-rail`, `filter-builder`. */
export interface FilterMessages {
  /** One word per operator, for a menu item, a label and a chip. */
  operators: {
    is: string
    isNot: string
    contains: string
    doesNotContain: string
    startsWith: string
    between: string
    notBetween: string
  }
  /** A text filter's label when the operator is not a control of its own. */
  fieldWithOperator: (args: { field: string; operator: string }) => string
  /** The operator select's accessible name. */
  operatorOf: (args: { field: string }) => string
  typeToMatch: string
  any: string
  yes: string
  no: string
  from: string
  to: string
  /** A range bound's accessible name in the rail. */
  rangeFrom: (args: { field: string }) => string
  rangeTo: (args: { field: string }) => string
  /** Under a number bound, when the field knows its range. */
  lowest: (args: { value: string }) => string
  highest: (args: { value: string }) => string
  invertedNumberRange: string
  invertedDateRange: string
  searchValues: (args: { field: string }) => string
  searchValuesPlaceholder: string
  /** The option list's accessible name. */
  values: (args: { field: string }) => string
  loading: string
  noValues: string
  clear: string
  apply: string
  clearFilter: (args: { field: string }) => string
  clearAll: string
  savedFilters: string
  presets: string
  saveAsPreset: string
  /** `describeFilter`: a two-ended range. */
  describeRange: (args: { from: string; to: string }) => string
  describeAtLeast: (args: { from: string }) => string
  describeAtMost: (args: { to: string }) => string
  /** `describeFilter`: a range or a boolean that is not narrowing anything. */
  describeAny: string
  describeSelected: (args: Count) => string
  /** `describeFilter`: a value under a non-default operator. */
  describeWithOperator: (args: { operator: string; value: string }) => string
  /** `FilterBar`'s and `FilterRail`'s heading and accessible name. */
  filters: string
  filtersCount: (args: Count) => string
  resetAll: string
  reset: string
  showResults: string
  showResultsCount: (args: Count) => string
  addFilterLabel: string
  addFilter: string
  showFewer: string
  showMore: (args: Count) => string
  /** `FilterRailSummary`: the rows left, and of how many when that is known. */
  resultsOfTotal: (args: Count & { total?: string }) => string
  /** `FilterBuilder`'s accessible name. */
  filterConditions: string
  /** `FilterBuilder`: the word before the first condition. */
  where: string
  /** `FilterBuilder`: the word before every other condition. */
  and: string
  field: string
  operator: string
  valueFor: (args: { field: string }) => string
  /** The value trigger of a condition with nothing chosen yet. */
  chooseValue: string
  removeCondition: (args: { field: string }) => string
  conditionHasNoValue: string
  addFirstCondition: string
  addCondition: string
  results: (args: Count) => string
  conditionsNotApplied: (args: Count) => string
}

export interface PaginationMessages {
  /** The `nav` landmark's name. */
  label: string
  first: string
  previous: string
  next: string
  last: string
  goToPage: string
  go: string
  enterPage: string
  enterPageBetween: (args: { last: string }) => string
}

export interface FileTriggerMessages {
  browseFile: string
  browseFiles: string
  browseFolder: string
  /** `ConformFileTrigger`'s drop surface, when it has no `dropZoneLabel`. */
  dropFilesHere: string
}

export interface DialogMessages {
  close: string
}

export interface NumberFieldMessages {
  decrease: string
  increase: string
}

export interface SearchFieldMessages {
  label: string
  placeholder: string
}

/**
 * The date family: `calendar`, `range-calendar`, `date-picker`,
 * `date-range-picker`, `mini-month` and the month, year and week pickers — and
 * the words for a month, a year and a week that the calendar views share.
 *
 * Month and weekday names are not here: `Intl` spells those in the active
 * locale already.
 */
export interface CalendarMessages {
  /** The month grid a `Calendar` swaps into its body, named for screen readers. */
  monthAndYear: string
  /** A month grid's or a month field's accessible name. */
  month: string
  /** A year grid's or a year field's accessible name. */
  year: string
  /** A week grid's or a week field's accessible name. */
  week: string
  /** The chevrons that step by one unit — named for the unit they step. */
  previousDay: string
  nextDay: string
  previousWeek: string
  nextWeek: string
  previousMonth: string
  nextMonth: string
  previousYear: string
  nextYear: string
  /** `YearPicker`'s chevrons, which page ten years at a time. */
  previousDecade: string
  nextDecade: string
  /** A picker field's trigger while nothing is chosen. */
  selectMonth: string
  selectYear: string
  selectWeek: string
  /** `WeekPicker`'s column heading over the week numbers: short, it is 32px wide. */
  weekNumberColumn: string
  /** A week by its number alone — what type-ahead in the week grid matches. */
  weekNumber: (args: { week: string }) => string
  /** A week row's accessible name: its number and the days it covers. */
  weekOfRange: (args: { week: string; range: string }) => string
  /** `WeekPickerField`'s trigger once a week is chosen. */
  weekField: (args: { week: string; range: string }) => string
  /** The modal a date picker opens in on a phone. */
  datePicker: string
}

/**
 * The calendar views: `calendar-shell` (and `day-view`, `week-view` around it),
 * `calendar-toolbar`, `month-view`, `year-view`, `calendar-timeline` and
 * `day-schedule`. The stepping words — "Previous month" — are `calendar`'s.
 */
export interface CalendarViewsMessages {
  /** The view switcher's word for each view the library names. */
  views: {
    day: string
    week: string
    month: string
    timeline: string
    agenda: string
    year: string
  }
  /** The view switcher's accessible name. */
  viewSwitcher: string
  /** The view menu's accessible name, which says what is on. */
  currentView: (args: { switcher: string; view: string }) => string
  today: string
  /** The group the chevrons and today are joined into. */
  navigation: string
  /** The toolbar's `⋯` menu. */
  moreOptions: string
  /** The toolbar's chevrons in the bar, where they are the only pair in sight. */
  previous: string
  next: string
  /** The grid the toolbar's date heading opens, by what it picks. */
  chooseDate: string
  chooseWeek: string
  chooseMonth: string
  chooseYear: string
  /** The all-day band's gutter label. */
  allDay: string
  /** The link to the events a day had no room for. */
  more: (args: Count) => string
  /** Read to a screen reader on an event that can be moved in a time grid. */
  moveHint: string
  /** The same, in `MonthView`, where a move is to another day. */
  moveHintToDay: string
  /** The word unavailable time is described with. */
  unavailable: string
  /** Read on the free-time cursor of a time grid. */
  slotSelectHint: string
  /** Read on the free-time cursor of `CalendarTimeline`, whose rows are calendars. */
  timelineSlotSelectHint: string
  /** `CalendarLegend`'s accessible name when it is a filter. */
  calendars: string
  /** `MonthView`'s carousel: the control that picks how many months are shown. */
  monthsShown: string
  /** One choice of that control, to a screen reader. */
  monthCount: (args: Count) => string
  /** `YearView`: a day cell's accessible name. `date` is already formatted. */
  eventsOnDay: (args: Count & { date: string }) => string
  /** `YearView`'s heatmap legend: the quiet end of the scale. */
  fewer: string
  /** The busy end of the heatmap scale. */
  busier: string
  /** After the heatmap legend, when the scale has a top. */
  upToInADay: (args: { max: string }) => string
  /** `YearView`'s `count` variant: the caption under the grid. */
  countCaption: string
  /** `CalendarTimeline`: a row with nothing on it. */
  nothingScheduled: string
  /** `CalendarTimeline`: a bar's resize handles. */
  eventStartTime: (args: { event: string }) => string
  eventEndTime: (args: { event: string }) => string
  /** `DaySchedule`: a span's bar, which moves the whole span. */
  span: (args: { span: string }) => string
  /** `DaySchedule`: a span's two edges, as handles and as typeable times. */
  spanStartTime: (args: { span: string }) => string
  spanEndTime: (args: { span: string }) => string
  /** `DaySchedule`: a span's bar, read as its value. */
  spanRange: (args: { span: string; from: string; to: string }) => string
}

/**
 * `timeline`: the words it says that `Intl` cannot say for it. A `labels` prop
 * still wins for one timeline; a `de` locale with nothing set here keeps the
 * German the component has always shipped.
 */
export interface TimelineMessages {
  /** The horizontal timeline's scroll region, when it has no `aria-label`. */
  label: string
  /** A date at quarter precision. Both arguments are already formatted. */
  quarter: (args: { quarter: string; year: string }) => string
  /** A date at ISO-week precision. Both arguments are already formatted. */
  week: (args: { week: string; year: string }) => string
  /** The end of an open range: "2023 – present". */
  present: string
  /** `TimelineNow`'s label. */
  now: string
  /** The toggle under a timeline cut by `collapseAfter`. */
  showMore: (args: Count) => string
  showLess: string
  /** `TimelineDetails`' trigger when it has no label. */
  details: string
  /** A timeline with no items and no `emptyState`. */
  empty: string
}

// @merge-anchor interfaces calendar
export interface CommandMenuMessages {
  /** The dialog's accessible name when the menu is given no `aria-label`. */
  label: string
  /** The search field's accessible name. */
  searchLabel: string
  searchPlaceholder: string
  /** The key cap on the button that closes the menu. */
  escape: string
  /** The list, when the query matches nothing. */
  noResults: string
}

export interface ToastMessages {
  /** The × on every toast. */
  dismiss: string
  /** The region landmark the stack sits in. */
  region: string
}

export interface CarouselMessages {
  /** `aria-roledescription` of the region: what a screen reader calls the widget. */
  roleDescription: string
  previous: string
  next: string
}

export interface GalleryMessages {
  /** The hero image's button, which opens the lightbox. */
  enlarge: string
  /** A thumbnail with no `alt`. `count` is its position, counting from one. */
  thumbnail: (args: Count) => string
  /** The lightbox's accessible name when the image has no `alt`. */
  lightbox: string
  previous: string
  next: string
}

export interface SidebarMessages {
  /** The mobile overlay's accessible name. */
  label: string
  /** `SidebarTrigger` and `SidebarRail`. */
  toggle: string
}

export interface NavbarMessages {
  /** The mobile drawer's accessible name. */
  label: string
  /** `NavbarTrigger`. */
  toggle: string
}

export interface TableOfContentsMessages {
  /** The `nav` landmark's name, and the collapsible header's text when there is no `label`. */
  label: string
}

export interface QuickActionsMessages {
  /** The floating button's accessible name, and the panel's title. */
  label: string
}

export interface StepperMessages {
  /** The list's accessible name. */
  label: string
}

export interface TypingIndicatorMessages {
  /** What a screen reader hears. */
  label: string
}

export interface LoaderMessages {
  /** The progress bar's accessible name. */
  label: string
}

export interface SnippetMessages {
  copy: string
  /** After the press, for two seconds — the button's text and its accessible name. */
  copied: string
  /** The button's accessible name before the press. */
  copyCommand: string
}

/** The word a `StatusDot` says when it is given no `children`. */
export interface StatusDotMessages {
  online: string
  idle: string
  busy: string
  offline: string
  unknown: string
}

/** `AlertDialog`, and the `useConfirm()` questions it draws. */
export interface AlertDialogMessages {
  confirm: string
  cancel: string
}

// @merge-anchor interfaces chrome
/**
 * The searchable pickers: `async-select`, `async-multiple-select`,
 * `multiple-select`, and the Conform variants built on them.
 */
export interface SelectMessages {
  /** The input's placeholder while nothing is selected. */
  placeholder: string
  /** `AsyncSelect`'s accessible name when nobody gave it one. */
  selectAnItem: string
  /** `AsyncSelect`'s ✕ that empties the field. */
  clearSelection: string
  /** In the results list while the first page is on its way. */
  loading: string
  /** In the results list when the search matched nothing. */
  noResults: string
  /** A chip's ✕ in a multiple select. */
  removeItem: (args: { name: string }) => string
  /** The results list's accessible name when the control has no `aria-label`. */
  options: string
}

export interface TagFieldMessages {
  /** The accessible name of the group of entered tags. */
  selectedTags: string
  /** A tag's ✕. */
  removeTag: (args: { tag: string }) => string
  /** The error of a required field left empty, when there is no `requiredMessage`. */
  required: string
}

/**
 * The colour family: `color-picker`, `color-field`, and the Conform colour
 * field, picker and swatch picker.
 */
export interface ColorPickerMessages {
  /** The `EyeDropper` button's accessible name. */
  eyeDropper: string
  /** Shown in place of the `EyeDropper` in a browser without the API. */
  eyeDropperUnsupported: string
  /** `ColorField`'s accessible name when nothing else names it. */
  colorField: string
  /** `ConformColorField`'s accessible name when it has no `label`. */
  color: string
  /** `ConformColorSwatchPicker`'s accessible name when it has no `label`. */
  colors: string
  /** `ConformColorPicker`'s trigger while no colour is chosen. */
  selectColor: string
  /** The hex input inside `ConformColorPicker`'s popover. */
  hexColor: string
}

/** `conform-storage-picker`. */
export interface StoragePickerMessages {
  /** The group's accessible name when it has no `label`. */
  label: string
  /** A size chip in gigabytes. The submitted value stays `128GB` whatever this says. */
  gigabytes: (args: Count) => string
  /** A size chip in terabytes. The submitted value stays `1TB` whatever this says. */
  terabytes: (args: Count) => string
}

export interface CommitGraphMessages {
  /** The list's accessible name. */
  label: string
  /** In place of the list when there are no commits. */
  empty: string
  /** The load-more button. */
  loadOlder: string
  /** The load-more button while a page is in flight. */
  loading: string
}

// @merge-anchor interfaces picker
/**
 * The pinboard family: `pinboard`, `pinboard-sidebar`, `pinboard-directory`.
 * `PinboardProvider`'s `labels` prop is laid over this namespace, so a prop
 * still wins for one pinboard.
 */
export interface PinboardMessages {
  /** The sidebar's `nav` landmark name, when nobody passed an `aria-label`. */
  label: string
  /** The directory entry and the window's name. */
  allAreas: string
  /** After `allAreas` on the directory entry: things waiting in areas that are not in the bar. */
  openElsewhere: (args: Count) => string
  /** The logo link's name. */
  home: string
  /** A pin that adds `name` to the bar. */
  pin: (args: { name: string }) => string
  /** A pin that takes `name` out of the bar. */
  unpin: (args: { name: string }) => string
  /** The confirmation a removal leaves behind, before the undo button. */
  removed: (args: { name: string }) => string
  undo: string
  customise: string
  done: string
  cancel: string
  reset: string
  moveUp: string
  moveDown: string
  remove: string
  /** The drag handle on a row in customise mode. */
  drag: (args: { name: string }) => string
  colour: string
  /** The swatch of the hue the workspace itself chose. */
  workspaceDefault: (args: { hue: string }) => string
  fold: (args: { name: string }) => string
  unfold: (args: { name: string }) => string
  /** After `unfold`: how many rows the fold hides. */
  hidden: (args: Count) => string
  /** After `hidden`: the open page is among the hidden rows. */
  currentInside: string
  resize: string
  /** After a row's name: the temporary row for an open page that is not pinned. */
  notPinned: string
  /** The directory's search field: its name and its placeholder. */
  search: string
  /** The key that closes the directory, as its hint beside the search field shows it. */
  escape: string
  noResults: string
  /** Read to a screen reader as the results change: how many, and that enter opens the first. */
  enterOpens: (args: Count) => string
  /** Tag on a workflow in search results, and the mark on one outside its group. */
  workflow: string
  isNew: string
  yourPages: string
  workflows: string
  workspaces: string
  records: string
  recent: string
  frequent: string
  allRecords: string
  /** `PinParentLink`'s name. */
  backTo: (args: { name: string }) => string
  /** A workspace's hue, named on its swatch in customise mode. */
  hues: {
    blue: string
    orange: string
    emerald: string
    amber: string
    pink: string
    violet: string
    rose: string
  }
}

// @merge-anchor interfaces pinboard

export interface UiMessages {
  table: TableMessages
  filter: FilterMessages
  pagination: PaginationMessages
  fileTrigger: FileTriggerMessages
  dialog: DialogMessages
  numberField: NumberFieldMessages
  searchField: SearchFieldMessages
  calendar: CalendarMessages
  calendarViews: CalendarViewsMessages
  timeline: TimelineMessages
  // @merge-anchor catalogue calendar
  commandMenu: CommandMenuMessages
  toast: ToastMessages
  carousel: CarouselMessages
  gallery: GalleryMessages
  sidebar: SidebarMessages
  navbar: NavbarMessages
  tableOfContents: TableOfContentsMessages
  quickActions: QuickActionsMessages
  stepper: StepperMessages
  typingIndicator: TypingIndicatorMessages
  loader: LoaderMessages
  snippet: SnippetMessages
  statusDot: StatusDotMessages
  alertDialog: AlertDialogMessages
  // @merge-anchor catalogue chrome
  select: SelectMessages
  tagField: TagFieldMessages
  colorPicker: ColorPickerMessages
  storagePicker: StoragePickerMessages
  commitGraph: CommitGraphMessages
  // @merge-anchor catalogue picker
  pinboard: PinboardMessages
  // @merge-anchor catalogue pinboard
}

/** What a provider accepts: any subset, at any depth. */
export type UiMessagesInput = {
  [Namespace in keyof UiMessages]?: {
    [Key in keyof UiMessages[Namespace]]?: UiMessages[Namespace][Key] extends (
      ...args: never[]
    ) => unknown
      ? UiMessages[Namespace][Key]
      : UiMessages[Namespace][Key] extends object
        ? Partial<UiMessages[Namespace][Key]>
        : UiMessages[Namespace][Key]
  }
}

const plural = (count: number, one: string, other: string) => (count === 1 ? one : other)

/** The English the library has always rendered. */
export const defaultUiMessages: UiMessages = {
  table: {
    noRecordsFound: "No records found.",
    empty: "No records yet.",
    noResults: "No rows match your filters.",
    noRows: "No rows",
    showing: ({ from, to, total }) => `Showing ${from}–${to} of ${total ?? "many"}`,
    rowsPerPage: "Rows per page",
    perPage: ({ size }) => `${size} / page`,
    search: "Search",
    searchPlaceholder: "Search…",
    searchAllColumnsPlaceholder: "Search all columns…",
    columns: "Columns",
    chooseColumns: "Choose columns",
    visibleColumns: "Visible columns",
    resetColumns: "Reset to defaults",
    density: "Density",
    densityValue: ({ density }) => `Density: ${density}`,
    densityCompact: "Compact",
    densityNormal: "Normal",
    densityComfortable: "Comfortable",
    allMatchingSelected: "Every row matching your filters is selected",
    rowsSelected: ({ count, countText, isAllMatching }) =>
      `${countText} ${plural(count, "row", "rows")} selected${isAllMatching ? " (all matching)" : ""}`,
    selectAllMatching: ({ total }) =>
      total == null ? "Select all matching" : `Select all ${total} matching`,
    clearSelection: "Clear selection",
    save: "Save",
    cancel: "Cancel",
    saving: "Saving…",
    unsavedChanges: ({ count, countText }) =>
      `${countText} ${plural(count, "unsaved change", "unsaved changes")}`,
    discard: "Discard",
    expandRow: "Expand row",
    collapseRow: "Collapse row",
    filterColumn: ({ column, isActive }) => `Filter ${column}${isActive ? " (active)" : ""}`,
    columnOptions: ({ column }) => `Options for ${column}`,
    sortAscending: "Sort ascending",
    sortDescending: "Sort descending",
    clearSort: "Clear sort",
    groupByColumn: "Group by this column",
    ungroup: "Ungroup",
    pinToStart: "Pin to start",
    pinToEnd: "Pin to end",
    unpin: "Unpin",
    hideColumn: "Hide column",
    actions: "Actions",
    tryAgain: "Try again",
    loadingMore: "Loading more…",
    refreshing: "Refreshing…",
    refresh: "Refresh",
    export: "Export",
    exportVisible: "Visible columns, this page",
    exportAll: "All columns, every filtered row",
    copySelection: "Copy selection",
  },
  filter: {
    operators: {
      is: "is",
      isNot: "is not",
      contains: "contains",
      doesNotContain: "does not contain",
      startsWith: "starts with",
      between: "between",
      notBetween: "not between",
    },
    fieldWithOperator: ({ field, operator }) => `${field} ${operator}`,
    operatorOf: ({ field }) => `${field} operator`,
    typeToMatch: "Type to match…",
    any: "Any",
    yes: "Yes",
    no: "No",
    from: "From",
    to: "To",
    rangeFrom: ({ field }) => `${field} from`,
    rangeTo: ({ field }) => `${field} to`,
    lowest: ({ value }) => `lowest ${value}`,
    highest: ({ value }) => `highest ${value}`,
    invertedNumberRange: "The lower bound must not be above the upper one",
    invertedDateRange: "The end date must not be before the start date",
    searchValues: ({ field }) => `Search ${field} values`,
    searchValuesPlaceholder: "Search values…",
    values: ({ field }) => `${field} values`,
    loading: "Loading…",
    noValues: "No values",
    clear: "Clear",
    apply: "Apply",
    clearFilter: ({ field }) => `Clear ${field} filter`,
    clearAll: "Clear all",
    savedFilters: "Saved filters",
    presets: "Presets",
    saveAsPreset: "Save as preset",
    describeRange: ({ from, to }) => `${from} – ${to}`,
    describeAtLeast: ({ from }) => `≥ ${from}`,
    describeAtMost: ({ to }) => `≤ ${to}`,
    describeAny: "any",
    describeSelected: ({ countText }) => `${countText} selected`,
    describeWithOperator: ({ operator, value }) => `${operator} ${value}`,
    filters: "Filters",
    filtersCount: ({ countText }) => `Filters (${countText})`,
    resetAll: "Reset all",
    reset: "Reset",
    showResults: "Show results",
    showResultsCount: ({ count, countText }) =>
      `Show ${countText} ${plural(count, "result", "results")}`,
    addFilterLabel: "Add a filter",
    addFilter: "Filter",
    showFewer: "Show fewer",
    showMore: ({ countText }) => `Show ${countText} more`,
    resultsOfTotal: ({ countText, total }) => (total == null ? countText : `${countText} of ${total}`),
    filterConditions: "Filter conditions",
    where: "Where",
    and: "and",
    field: "Field",
    operator: "Operator",
    valueFor: ({ field }) => `Value for ${field}`,
    chooseValue: "Select…",
    removeCondition: ({ field }) => `Remove condition on ${field}`,
    conditionHasNoValue: "No value yet — this condition is not narrowing anything.",
    addFirstCondition: "Add a condition",
    addCondition: "Add another condition",
    results: ({ count, countText }) => `${countText} ${plural(count, "result", "results")}`,
    conditionsNotApplied: ({ count, countText }) =>
      `${countText} ${plural(count, "condition", "conditions")} not applied`,
  },
  pagination: {
    label: "Pagination",
    first: "First page",
    previous: "Previous page",
    next: "Next page",
    last: "Last page",
    goToPage: "Go to page",
    go: "go",
    enterPage: "Enter a page number",
    enterPageBetween: ({ last }) => `Enter a page between 1 and ${last}`,
  },
  fileTrigger: {
    browseFile: "browse a file...",
    browseFiles: "browse files...",
    browseFolder: "browse...",
    dropFilesHere: "Drop files here",
  },
  dialog: {
    close: "Close",
  },
  numberField: {
    decrease: "Decrease",
    increase: "Increase",
  },
  searchField: {
    label: "Search",
    placeholder: "Search",
  },
  calendar: {
    monthAndYear: "Month and year",
    month: "Month",
    year: "Year",
    week: "Week",
    previousDay: "Previous day",
    nextDay: "Next day",
    previousWeek: "Previous week",
    nextWeek: "Next week",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    previousYear: "Previous year",
    nextYear: "Next year",
    previousDecade: "Previous decade",
    nextDecade: "Next decade",
    selectMonth: "Select month",
    selectYear: "Select year",
    selectWeek: "Select week",
    weekNumberColumn: "Wk",
    weekNumber: ({ week }) => `Week ${week}`,
    weekOfRange: ({ week, range }) => `Week ${week}, ${range}`,
    weekField: ({ week, range }) => `Week ${week} · ${range}`,
    datePicker: "Date picker",
  },
  calendarViews: {
    views: {
      day: "Day",
      week: "Week",
      month: "Month",
      timeline: "Timeline",
      agenda: "Agenda",
      year: "Year",
    },
    viewSwitcher: "Calendar view",
    currentView: ({ switcher, view }) => `${switcher}: ${view}`,
    today: "Today",
    navigation: "Calendar navigation",
    moreOptions: "More options",
    previous: "Previous",
    next: "Next",
    chooseDate: "Choose date",
    chooseWeek: "Choose week",
    chooseMonth: "Choose month",
    chooseYear: "Choose year",
    allDay: "all day",
    more: ({ countText }) => `+${countText} more`,
    moveHint: "Press the arrow keys to move this event.",
    moveHintToDay: "Press the arrow keys to move this event to another day.",
    unavailable: "Unavailable",
    slotSelectHint: "Press Enter to select this time. Arrow keys move, Shift with an arrow extends.",
    timelineSlotSelectHint:
      "Press Enter to select this time. Arrow keys move, Shift with left or right extends.",
    calendars: "Calendars",
    monthsShown: "Months shown",
    monthCount: ({ count, countText }) => `${countText} ${plural(count, "month", "months")}`,
    eventsOnDay: ({ count, countText, date }) =>
      `${countText} ${plural(count, "event", "events")} on ${date}`,
    fewer: "Fewer",
    busier: "More",
    upToInADay: ({ max }) => `(up to ${max} in a day)`,
    countCaption: "The number on a day is how many events it has.",
    nothingScheduled: "Nothing scheduled",
    eventStartTime: ({ event }) => `${event}, start time`,
    eventEndTime: ({ event }) => `${event}, end time`,
    span: ({ span }) => `${span} span`,
    spanStartTime: ({ span }) => `${span} start time`,
    spanEndTime: ({ span }) => `${span} end time`,
    spanRange: ({ span, from, to }) => `${span}, ${from} to ${to}`,
  },
  timeline: {
    label: "Timeline",
    quarter: ({ quarter, year }) => `Q${quarter} ${year}`,
    week: ({ week, year }) => `Week ${week}, ${year}`,
    present: "present",
    now: "Now",
    showMore: ({ countText }) => `Show ${countText} more`,
    showLess: "Show less",
    details: "Details",
    empty: "Nothing has happened yet.",
  },
  // @merge-anchor defaults calendar
  commandMenu: {
    label: "Command Menu",
    searchLabel: "Quick search",
    searchPlaceholder: "Search…",
    escape: "esc",
    noResults: "No results found.",
  },
  toast: {
    dismiss: "Dismiss notification",
    region: "Notifications",
  },
  carousel: {
    roleDescription: "carousel",
    previous: "Previous slide",
    next: "Next slide",
  },
  gallery: {
    enlarge: "Enlarge image",
    thumbnail: ({ countText }) => `Image ${countText}`,
    lightbox: "Image",
    previous: "Previous image",
    next: "Next image",
  },
  sidebar: {
    label: "Sidebar",
    toggle: "Toggle Sidebar",
  },
  navbar: {
    label: "Mobile Navbar",
    toggle: "Toggle Navbar",
  },
  tableOfContents: {
    label: "On this page",
  },
  quickActions: {
    label: "Actions",
  },
  stepper: {
    label: "Progress",
  },
  typingIndicator: {
    label: "Composing a reply",
  },
  loader: {
    label: "Loading…",
  },
  snippet: {
    copy: "Copy",
    copied: "Copied",
    copyCommand: "Copy command",
  },
  statusDot: {
    online: "Online",
    idle: "Idle",
    busy: "Busy",
    offline: "Offline",
    unknown: "Unknown",
  },
  alertDialog: {
    confirm: "Confirm",
    cancel: "Cancel",
  },
  // @merge-anchor defaults chrome
  select: {
    placeholder: "Select…",
    selectAnItem: "Select an item",
    clearSelection: "Clear selection",
    loading: "Loading…",
    noResults: "No results",
    removeItem: ({ name }) => `Remove ${name}`,
    options: "Options",
  },
  tagField: {
    selectedTags: "Selected tags",
    removeTag: ({ tag }) => `Remove ${tag}`,
    required: "At least one item is required",
  },
  colorPicker: {
    eyeDropper: "Eye dropper",
    eyeDropperUnsupported: "EyeDropper is not supported in your browser.",
    colorField: "Color field",
    color: "Color",
    colors: "Colors",
    selectColor: "Select color",
    hexColor: "Hex color",
  },
  storagePicker: {
    label: "Storage",
    gigabytes: ({ countText }) => `${countText}GB`,
    terabytes: ({ countText }) => `${countText}TB`,
  },
  commitGraph: {
    label: "Commit history",
    empty: "No commits to show.",
    loadOlder: "Load older commits",
    loading: "Loading…",
  },
  // @merge-anchor defaults picker
  pinboard: {
    label: "main",
    allAreas: "all areas",
    openElsewhere: ({ countText }) => `${countText} open items outside the sidebar`,
    home: "home",
    pin: ({ name }) => `pin to sidebar: ${name}`,
    unpin: ({ name }) => `remove from sidebar: ${name}`,
    removed: ({ name }) => `${name} · removed from sidebar`,
    undo: "undo",
    customise: "customise",
    done: "done",
    cancel: "cancel",
    reset: "reset to default",
    moveUp: "move up",
    moveDown: "move down",
    remove: "remove",
    drag: ({ name }) => `drag: ${name}`,
    colour: "colour",
    workspaceDefault: ({ hue }) => `${hue}, workspace default`,
    fold: ({ name }) => `fold: ${name}`,
    unfold: ({ name }) => `unfold: ${name}`,
    hidden: ({ countText }) => `${countText} hidden`,
    currentInside: "the open page is inside",
    resize: "resize sidebar",
    notPinned: "not pinned",
    search: "search pages, workflows and records",
    escape: "esc",
    noResults: "nothing found",
    enterOpens: ({ countText }) => `${countText} · enter opens the first result`,
    workflow: "workflow",
    isNew: "new",
    yourPages: "your pages",
    workflows: "workflows",
    workspaces: "workspaces",
    records: "records",
    recent: "recently opened",
    frequent: "opened often",
    allRecords: "all records",
    backTo: ({ name }) => `back to ${name}`,
    hues: {
      blue: "blue",
      orange: "orange",
      emerald: "emerald",
      amber: "amber",
      pink: "pink",
      violet: "violet",
      rose: "rose",
    },
  },
  // @merge-anchor defaults pinboard
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/**
 * `base` with `patch` laid over it, at every depth. A function or a string is a
 * leaf and is replaced whole; an `undefined` in the patch is "not given" and
 * leaves the base alone, so a spread of an object with optional keys cannot
 * blank a message.
 */
function merge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(patch)) return base
  const out: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue
    out[key] = isPlainObject(value) && isPlainObject(out[key]) ? merge(out[key], value) : value
  }
  return out as T
}

/** `messages` laid over the English defaults, for code that is not a component. */
export function resolveUiMessages(messages?: UiMessagesInput): UiMessages {
  return merge(defaultUiMessages, messages)
}

const UiMessagesContext = createContext<UiMessages>(defaultUiMessages)

export interface UiMessagesProviderProps {
  /** Any subset of the catalogue. What is missing comes from the provider above. */
  messages: UiMessagesInput
  children: ReactNode
}

/**
 * Set the library's texts for everything below. Mount it once at the root —
 * beside the `I18nProvider` that sets the locale — and again wherever a
 * subtree needs something different; the inner one is laid over the outer.
 *
 * Pass a catalogue that keeps its identity between renders — a module-level
 * constant, or one memoised on the locale. An object literal written inline is
 * a new catalogue on every render of the component that writes it, and every
 * component reading messages below re-renders with it.
 */
export function UiMessagesProvider({ messages, children }: UiMessagesProviderProps) {
  const parent = use(UiMessagesContext)
  const value = useMemo(() => merge(parent, messages), [parent, messages])
  // `createElement` rather than JSX so this stays a `.ts` module, which the
  // build scripts that document the catalogue can import without a JSX setting.
  return createElement(UiMessagesContext, { value }, children)
}

/** One namespace of the catalogue in effect here. */
export function useUiMessages<Namespace extends keyof UiMessages>(
  namespace: Namespace,
): UiMessages[Namespace] {
  return use(UiMessagesContext)[namespace]
}
