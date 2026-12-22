import type { ComponentEntry } from "./types"
import { metaRegistry } from "./meta"
import { activityPulseExamples } from "./activity-pulse.examples"
import { alertDialogExamples } from "./alert-dialog.examples"
import { areaChartExamples } from "./area-chart.examples"
import { asyncMultipleSelectExamples } from "./async-multiple-select.examples"
import { asyncSelectExamples } from "./async-select.examples"
import { avatarExamples } from "./avatar.examples"
import { badgeExamples } from "./badge.examples"
import { barChartExamples } from "./bar-chart.examples"
import { barListExamples } from "./bar-list.examples"
import { breadcrumbsExamples } from "./breadcrumbs.examples"
import { buttonExamples } from "./button.examples"
import { buttonGroupExamples } from "./button-group.examples"
import { calendarExamples } from "./calendar.examples"
import { calendarShellExamples } from "./calendar-shell.examples"
import { calendarTimelineExamples } from "./calendar-timeline.examples"
import { calendarToolbarExamples } from "./calendar-toolbar.examples"
import { cardExamples } from "./card.examples"
import { carouselExamples } from "./carousel.examples"
import { chartExamples } from "./chart.examples"
import { checkboxExamples } from "./checkbox.examples"
import { choiceBoxExamples } from "./choice-box.examples"
import { colorAreaExamples } from "./color-area.examples"
import { colorFieldExamples } from "./color-field.examples"
import { colorPickerExamples } from "./color-picker.examples"
import { colorSliderExamples } from "./color-slider.examples"
import { colorSwatchExamples } from "./color-swatch.examples"
import { colorSwatchPickerExamples } from "./color-swatch-picker.examples"
import { colorThumbExamples } from "./color-thumb.examples"
import { colorWheelExamples } from "./color-wheel.examples"
import { comboBoxExamples } from "./combo-box.examples"
import { commandMenuExamples } from "./command-menu.examples"
import { commitGraphExamples } from "./commit-graph.examples"
import { composedChartExamples } from "./composed-chart.examples"
import { conformAsyncMultipleSelectExamples } from "./conform-async-multiple-select.examples"
import { conformAsyncSelectExamples } from "./conform-async-select.examples"
import { conformCalendarExamples } from "./conform-calendar.examples"
import { conformCalendarTimelineExamples } from "./conform-calendar-timeline.examples"
import { conformCheckboxExamples } from "./conform-checkbox.examples"
import { conformCheckboxGroupExamples } from "./conform-checkbox-group.examples"
import { conformChoiceBoxExamples } from "./conform-choice-box.examples"
import { conformColorFieldExamples } from "./conform-color-field.examples"
import { conformColorPickerExamples } from "./conform-color-picker.examples"
import { conformColorSwatchPickerExamples } from "./conform-color-swatch-picker.examples"
import { conformComboBoxExamples } from "./conform-combo-box.examples"
import { conformDateFieldExamples } from "./conform-date-field.examples"
import { conformDatePickerExamples } from "./conform-date-picker.examples"
import { conformDateRangePickerExamples } from "./conform-date-range-picker.examples"
import { conformDayScheduleExamples } from "./conform-day-schedule.examples"
import { conformFieldExamples } from "./conform-field.examples"
import { conformFileTriggerExamples } from "./conform-file-trigger.examples"
import { conformInputOtpExamples } from "./conform-input-otp.examples"
import { conformMonthPickerExamples } from "./conform-month-picker.examples"
import { conformMultipleSelectExamples } from "./conform-multiple-select.examples"
import { conformNumberFieldExamples } from "./conform-number-field.examples"
import { conformRadioGroupExamples } from "./conform-radio-group.examples"
import { conformRangeCalendarExamples } from "./conform-range-calendar.examples"
import { conformSearchFieldExamples } from "./conform-search-field.examples"
import { conformSelectExamples } from "./conform-select.examples"
import { conformSliderExamples } from "./conform-slider.examples"
import { conformStoragePickerExamples } from "./conform-storage-picker.examples"
import { conformSwitchExamples } from "./conform-switch.examples"
import { conformTagFieldExamples } from "./conform-tag-field.examples"
import { conformTextareaExamples } from "./conform-textarea.examples"
import { conformTimeFieldExamples } from "./conform-time-field.examples"
import { conformWeekPickerExamples } from "./conform-week-picker.examples"
import { conformYearPickerExamples } from "./conform-year-picker.examples"
import { containerExamples } from "./container.examples"
import { contextMenuExamples } from "./context-menu.examples"
import { dataTableExamples } from "./data-table.examples"
import { dateFieldExamples } from "./date-field.examples"
import { datePickerExamples } from "./date-picker.examples"
import { dateRangePickerExamples } from "./date-range-picker.examples"
import { dayScheduleMinimapExamples } from "./day-schedule-minimap.examples"
import { dayScheduleExamples } from "./day-schedule.examples"
import { dayViewExamples } from "./day-view.examples"
import { descriptionListExamples } from "./description-list.examples"
import { dialogExamples } from "./dialog.examples"
import { disclosureGroupExamples } from "./disclosure-group.examples"
import { drawerExamples } from "./drawer.examples"
import { dropZoneExamples } from "./drop-zone.examples"
import { dropdownExamples } from "./dropdown.examples"
import { elapsedTimeExamples } from "./elapsed-time.examples"
import { energyClassBadgeExamples } from "./energy-class-badge.examples"
import { fieldExamples } from "./field.examples"
import { filterBarExamples } from "./filter-bar.examples"
import { filterBuilderExamples } from "./filter-builder.examples"
import { filterRailExamples } from "./filter-rail.examples"
import { fileTriggerExamples } from "./file-trigger.examples"
import { formattedDateExamples } from "./formatted-date.examples"
import { formattedNumberExamples } from "./formatted-number.examples"
import { formattedStorageExamples } from "./formatted-storage.examples"
import { galleryExamples } from "./gallery.examples"
import { gridListExamples } from "./grid-list.examples"
import { headingExamples } from "./heading.examples"
import { eyebrowExamples } from "./eyebrow.examples"
import { indexListExamples } from "./index-list.examples"
import { logoExamples } from "./logo.examples"
import { lowTitleExamples } from "./low-title.examples"
import { metaRowExamples } from "./meta-row.examples"
import { stageExamples } from "./stage.examples"
import { iconTileExamples } from "./icon-tile.examples"
import { inputExamples } from "./input.examples"
import { inputOtpExamples } from "./input-otp.examples"
import { structuredInputExamples } from "./structured-input.examples"
import { itemExamples } from "./item.examples"
import { keyboardExamples } from "./keyboard.examples"
import { leaderboardExamples } from "./leaderboard.examples"
import { lineChartExamples } from "./line-chart.examples"
import { listExamples } from "./list.examples"
import { linkExamples } from "./link.examples"
import { linkButtonExamples } from "./link-button.examples"
import { linkToggleGroupExamples } from "./link-toggle-group.examples"
import { listBoxExamples } from "./list-box.examples"
import { loaderExamples } from "./loader.examples"
import { menuExamples } from "./menu.examples"
import { meterExamples } from "./meter.examples"
import { modalExamples } from "./modal.examples"
import { monthPickerExamples } from "./month-picker.examples"
import { miniMonthExamples } from "./mini-month.examples"
import { monthViewExamples } from "./month-view.examples"
import { multipleSelectExamples } from "./multiple-select.examples"
import { navbarExamples } from "./navbar.examples"
import { noteExamples } from "./note.examples"
import { numberFieldExamples } from "./number-field.examples"
import { paginationExamples } from "./pagination.examples"
import { panelExamples } from "./panel.examples"
import { pieChartExamples } from "./pie-chart.examples"
import { pinboardExamples } from "./pinboard.examples"
import { pinboardDirectoryExamples } from "./pinboard-directory.examples"
import { pinboardSidebarExamples } from "./pinboard-sidebar.examples"
import { popoverExamples } from "./popover.examples"
import { progressBarExamples } from "./progress-bar.examples"
import { progressCircleExamples } from "./progress-circle.examples"
import { quickActionsExamples } from "./quick-actions.examples"
import { radarChartExamples } from "./radar-chart.examples"
import { radialBarChartExamples } from "./radial-bar-chart.examples"
import { radioExamples } from "./radio.examples"
import { rangeCalendarExamples } from "./range-calendar.examples"
import { scrollAreaExamples } from "./scroll-area.examples"
import { scatterChartExamples } from "./scatter-chart.examples"
import { searchFieldExamples } from "./search-field.examples"
import { selectExamples } from "./select.examples"
import { separatorExamples } from "./separator.examples"
import { serverTableExamples } from "./server-table.examples"
import { sheetExamples } from "./sheet.examples"
import { showMoreExamples } from "./show-more.examples"
import { sidebarExamples } from "./sidebar.examples"
import { signalBarsExamples } from "./signal-bars.examples"
import { skeletonExamples } from "./skeleton.examples"
import { sliderExamples } from "./slider.examples"
import { snippetExamples } from "./snippet.examples"
import { sparklineExamples } from "./sparkline.examples"
import { statExamples } from "./stat.examples"
import { statusDotExamples } from "./status-dot.examples"
import { stepperExamples } from "./stepper.examples"
import { sunburstChartExamples } from "./sunburst-chart.examples"
import { switchExamples } from "./switch.examples"
import { tableExamples } from "./table.examples"
import { tableControlsExamples } from "./table-controls.examples"
import { tableOfContentsExamples } from "./table-of-contents.examples"
import { tableShellExamples } from "./table-shell.examples"
import { tabsExamples } from "./tabs.examples"
import { tagFieldExamples } from "./tag-field.examples"
import { tagGroupExamples } from "./tag-group.examples"
import { textExamples } from "./text.examples"
import { textFieldExamples } from "./text-field.examples"
import { textareaExamples } from "./textarea.examples"
import { timeFieldExamples } from "./time-field.examples"
import { timelineExamples } from "./timeline.examples"
import { toastExamples } from "./toast.examples"
import { toggleExamples } from "./toggle.examples"
import { toggleGroupExamples } from "./toggle-group.examples"
import { toolbarExamples } from "./toolbar.examples"
import { tooltipExamples } from "./tooltip.examples"
import { trackerExamples } from "./tracker.examples"
import { treemapExamples } from "./treemap.examples"
import { treeExamples } from "./tree.examples"
import { typingIndicatorExamples } from "./typing-indicator.examples"
import { weekPickerExamples } from "./week-picker.examples"
import { weekViewExamples } from "./week-view.examples"
import { yearPickerExamples } from "./year-picker.examples"
import { yearViewExamples } from "./year-view.examples"

const examplesBySlug: Record<string, ComponentEntry["examples"]> = {
  "activity-pulse": activityPulseExamples,
  "alert-dialog": alertDialogExamples,
  "area-chart": areaChartExamples,
  "async-multiple-select": asyncMultipleSelectExamples,
  "async-select": asyncSelectExamples,
  "avatar": avatarExamples,
  "badge": badgeExamples,
  "bar-chart": barChartExamples,
  "bar-list": barListExamples,
  "breadcrumbs": breadcrumbsExamples,
  "button": buttonExamples,
  "button-group": buttonGroupExamples,
  "calendar": calendarExamples,
  "calendar-shell": calendarShellExamples,
  "calendar-timeline": calendarTimelineExamples,
  "calendar-toolbar": calendarToolbarExamples,
  "card": cardExamples,
  "carousel": carouselExamples,
  "chart": chartExamples,
  "checkbox": checkboxExamples,
  "choice-box": choiceBoxExamples,
  "color-area": colorAreaExamples,
  "color-field": colorFieldExamples,
  "color-picker": colorPickerExamples,
  "color-slider": colorSliderExamples,
  "color-swatch": colorSwatchExamples,
  "color-swatch-picker": colorSwatchPickerExamples,
  "color-thumb": colorThumbExamples,
  "color-wheel": colorWheelExamples,
  "combo-box": comboBoxExamples,
  "command-menu": commandMenuExamples,
  "commit-graph": commitGraphExamples,
  "composed-chart": composedChartExamples,
  "conform-async-multiple-select": conformAsyncMultipleSelectExamples,
  "conform-async-select": conformAsyncSelectExamples,
  "conform-calendar": conformCalendarExamples,
  "conform-calendar-timeline": conformCalendarTimelineExamples,
  "conform-checkbox": conformCheckboxExamples,
  "conform-checkbox-group": conformCheckboxGroupExamples,
  "conform-choice-box": conformChoiceBoxExamples,
  "conform-color-field": conformColorFieldExamples,
  "conform-color-picker": conformColorPickerExamples,
  "conform-color-swatch-picker": conformColorSwatchPickerExamples,
  "conform-combo-box": conformComboBoxExamples,
  "conform-date-field": conformDateFieldExamples,
  "conform-date-picker": conformDatePickerExamples,
  "conform-date-range-picker": conformDateRangePickerExamples,
  "conform-day-schedule": conformDayScheduleExamples,
  "conform-field": conformFieldExamples,
  "conform-file-trigger": conformFileTriggerExamples,
  "conform-input-otp": conformInputOtpExamples,
  "conform-month-picker": conformMonthPickerExamples,
  "conform-multiple-select": conformMultipleSelectExamples,
  "conform-number-field": conformNumberFieldExamples,
  "conform-radio-group": conformRadioGroupExamples,
  "conform-range-calendar": conformRangeCalendarExamples,
  "conform-search-field": conformSearchFieldExamples,
  "conform-select": conformSelectExamples,
  "conform-slider": conformSliderExamples,
  "conform-storage-picker": conformStoragePickerExamples,
  "conform-switch": conformSwitchExamples,
  "conform-tag-field": conformTagFieldExamples,
  "conform-textarea": conformTextareaExamples,
  "conform-time-field": conformTimeFieldExamples,
  "conform-week-picker": conformWeekPickerExamples,
  "conform-year-picker": conformYearPickerExamples,
  "container": containerExamples,
  "context-menu": contextMenuExamples,
  "data-table": dataTableExamples,
  "date-field": dateFieldExamples,
  "date-picker": datePickerExamples,
  "date-range-picker": dateRangePickerExamples,
  "day-schedule": dayScheduleExamples,
  "day-schedule-minimap": dayScheduleMinimapExamples,
  "day-view": dayViewExamples,
  "description-list": descriptionListExamples,
  "dialog": dialogExamples,
  "disclosure-group": disclosureGroupExamples,
  "drawer": drawerExamples,
  "drop-zone": dropZoneExamples,
  "dropdown": dropdownExamples,
  "elapsed-time": elapsedTimeExamples,
  "energy-class-badge": energyClassBadgeExamples,
  "field": fieldExamples,
  "file-trigger": fileTriggerExamples,
  "filter-bar": filterBarExamples,
  "filter-builder": filterBuilderExamples,
  "filter-rail": filterRailExamples,
  "formatted-date": formattedDateExamples,
  "formatted-number": formattedNumberExamples,
  "formatted-storage": formattedStorageExamples,
  "gallery": galleryExamples,
  "grid-list": gridListExamples,
  "heading": headingExamples,
  "eyebrow": eyebrowExamples,
  "index-list": indexListExamples,
  "logo": logoExamples,
  "low-title": lowTitleExamples,
  "meta-row": metaRowExamples,
  "stage": stageExamples,
  "icon-tile": iconTileExamples,
  "input": inputExamples,
  "input-otp": inputOtpExamples,
  "structured-input": structuredInputExamples,
  "item": itemExamples,
  "keyboard": keyboardExamples,
  "leaderboard": leaderboardExamples,
  "line-chart": lineChartExamples,
  "list": listExamples,
  "link": linkExamples,
  "link-button": linkButtonExamples,
  "link-toggle-group": linkToggleGroupExamples,
  "list-box": listBoxExamples,
  "loader": loaderExamples,
  "menu": menuExamples,
  "meter": meterExamples,
  "modal": modalExamples,
  "month-picker": monthPickerExamples,
  "mini-month": miniMonthExamples,
  "month-view": monthViewExamples,
  "multiple-select": multipleSelectExamples,
  "navbar": navbarExamples,
  "note": noteExamples,
  "number-field": numberFieldExamples,
  "pagination": paginationExamples,
  "panel": panelExamples,
  "pie-chart": pieChartExamples,
  "pinboard": pinboardExamples,
  "pinboard-directory": pinboardDirectoryExamples,
  "pinboard-sidebar": pinboardSidebarExamples,
  "popover": popoverExamples,
  "progress-bar": progressBarExamples,
  "progress-circle": progressCircleExamples,
  "quick-actions": quickActionsExamples,
  "radar-chart": radarChartExamples,
  "radial-bar-chart": radialBarChartExamples,
  "radio": radioExamples,
  "range-calendar": rangeCalendarExamples,
  "scatter-chart": scatterChartExamples,
  "scroll-area": scrollAreaExamples,
  "search-field": searchFieldExamples,
  "select": selectExamples,
  "separator": separatorExamples,
  "server-table": serverTableExamples,
  "sheet": sheetExamples,
  "show-more": showMoreExamples,
  "sidebar": sidebarExamples,
  "signal-bars": signalBarsExamples,
  "skeleton": skeletonExamples,
  "slider": sliderExamples,
  "snippet": snippetExamples,
  "sparkline": sparklineExamples,
  "stat": statExamples,
  "status-dot": statusDotExamples,
  "stepper": stepperExamples,
  "sunburst-chart": sunburstChartExamples,
  "switch": switchExamples,
  "table": tableExamples,
  "table-controls": tableControlsExamples,
  "table-of-contents": tableOfContentsExamples,
  "table-shell": tableShellExamples,
  "tabs": tabsExamples,
  "tag-field": tagFieldExamples,
  "tag-group": tagGroupExamples,
  "text": textExamples,
  "text-field": textFieldExamples,
  "textarea": textareaExamples,
  "time-field": timeFieldExamples,
  "timeline": timelineExamples,
  "toast": toastExamples,
  "toggle": toggleExamples,
  "toggle-group": toggleGroupExamples,
  "toolbar": toolbarExamples,
  "tooltip": tooltipExamples,
  "tracker": trackerExamples,
  "treemap": treemapExamples,
  "tree": treeExamples,
  "typing-indicator": typingIndicatorExamples,
  "week-picker": weekPickerExamples,
  "week-view": weekViewExamples,
  "year-picker": yearPickerExamples,
  "year-view": yearViewExamples,
}

export const registry: ComponentEntry[] = metaRegistry.map((meta) => ({
  ...meta,
  examples: examplesBySlug[meta.slug] ?? [],
}))

export function getComponent(slug: string): ComponentEntry | undefined {
  return registry.find((c) => c.slug === slug)
}

export type { ComponentEntry, ComponentMeta } from "./types"
