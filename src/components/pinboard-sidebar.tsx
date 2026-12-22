"use client"

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  GripVertical,
  LayoutGrid,
  Pin,
  SlidersHorizontal,
  Trash2,
  Zap,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import {
  Button as ButtonPrimitive,
  DropIndicator,
  GridList,
  GridListItem,
  Radio,
  RadioGroup,
  useDragAndDrop,
} from "react-aria-components"
import { Button } from "@/components/button"
import { useFormatNumber } from "@/components/formatted-number"
import { Kbd } from "@/components/keyboard"
import { Link } from "@/components/link"
import {
  PinAreaIcon,
  type PinboardLabels,
  PinboardUndo,
  pinHueStyles,
  usePinboard,
} from "@/components/pinboard"
import { Separator } from "@/components/separator"
import { Tooltip, TooltipContent } from "@/components/tooltip"
import {
  fixedAreas,
  moveArea,
  PINBOARD_WIDTH,
  type PinArea,
  type PinboardState,
  type PinHue,
  type PinRow,
  pinArea,
  pinHues,
  reorderArea,
  resizePinboard,
  resolveRows,
  setWorkspaceHue,
  toggleFold,
  unpinArea,
  unpinnedOpenCount,
} from "@/lib/pinboard"
import { cn } from "@/lib/utils"

/**
 * Pinboard Sidebar — quebi design system
 *
 * The short bar each user composes herself. Top to bottom: the logo; a fixed
 * block she cannot change — the directory entry, which is the bar's one filled
 * action and shows its shortcut, then the home page; a rule; her own list; a
 * footer with whatever the app puts there (the profile menu) and `customise`.
 *
 * Every row is 40px in every state, so nothing below a row moves when it
 * becomes current, gains a second line or enters customise mode.
 *
 * - **Groups.** A workspace entry heads a group and so does the workflow
 *   overview. The head is the workspace's ink as a fill; each entry under it
 *   wears its own tint of the same hue and steps in by 8px. There is no shared
 *   panel behind a group and no stripe down its side. A head is two targets:
 *   its name opens the overview, the arrow folds the group — and a folded
 *   arrow says how many rows it hides and whether the open page is one of them.
 * - **Where am I.** One recipe: the `selected` ground (or the workspace tint),
 *   a semibold label and a 2px ring. An open page that is not in the bar is
 *   shown anyway, where it would be pinned, with a dashed outline and a pin.
 * - **Customise** is a mode, entered from the footer. The list becomes a grid
 *   list with a drag handle per row; a drop is a line between two rows; a
 *   selected row gets 44px buttons under the list — up, down, remove, and for a
 *   workspace its hues with the workspace's own default marked. `alt` + arrows
 *   move the focused row and `delete` removes it. `done` writes the result,
 *   `cancel` and `escape` put the bar back as it was.
 * - **Width.** The right edge is a separator that drags, takes arrow keys, and
 *   resets on a double click. Dragged narrow it snaps to an icon rail: names
 *   move into tooltips, a count becomes a dot, and the hues keep the groups
 *   apart. Customise mode widens a rail for as long as it lasts.
 *
 * The bar is in flow and as tall as its parent — put it in a `flex` row beside
 * the page. It reads everything from the `PinboardProvider` above it.
 */

/** A slot the bar draws in both widths: a node, or a function of which width it is. */
export type PinboardSidebarSlot =
  | React.ReactNode
  | ((state: { isRail: boolean }) => React.ReactNode)

const slot = (value: PinboardSidebarSlot, isRail: boolean) =>
  typeof value === "function" ? value({ isRail }) : value

export interface PinboardSidebarProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /**
   * The mark at the top. It links to `homeHref`. A function gets `isRail`, so
   * the wordmark can become a glyph when the bar is 52px wide.
   */
  logo?: PinboardSidebarSlot
  homeHref?: string
  /**
   * The footer's own content, beside `customise` — the profile menu. A
   * function gets `isRail`, so a name can drop to an avatar.
   */
  footer?: PinboardSidebarSlot
  /** How the directory's shortcut is written on its entry. `null` writes none. */
  shortcut?: string | null
}

const ROW =
  "group/row relative flex h-10 shrink-0 items-center rounded-(--q-radius-control) text-sm transition-colors duration-150"
const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-0 focus-visible:ring-inset"

/** The ground and ink of a row. The same answer in the bar and in customise mode. */
function rowSurface(row: PinRow): string {
  const hue = row.hue ? pinHueStyles[row.hue] : null
  if (row.isCurrent && !row.isGhost) {
    return cn(
      "font-semibold ring-2 ring-inset",
      hue ? [hue.entry, hue.ring] : "bg-quebi-selected text-quebi-on-selected ring-quebi-fg",
    )
  }
  const ghost =
    row.isGhost &&
    cn("outline-2 outline-dashed -outline-offset-2", hue ? hue.outline : "outline-quebi-fg-subtle")
  if (row.isHead) return cn("font-medium", hue ? hue.head : "bg-quebi-pressed text-quebi-fg", ghost)
  if (hue) return cn(hue.entry, ghost)
  if (row.isMember) return cn("bg-quebi-raised text-quebi-fg", ghost)
  return cn("text-quebi-fg-muted hover:bg-quebi-raised hover:text-quebi-fg", ghost)
}

/** A workspace's entry that is not under its head says which workspace, on a second line. */
const secondLine = (row: PinRow) =>
  row.workspace && row.workspace.id !== row.area.id && !row.isMember ? row.workspace.label : null

/** A workflow outside the workflow group carries the action mark; inside, the group says it. */
const isLooseWorkflow = (row: PinRow) => row.area.kind === "workflow" && !row.isMember

function RowText({ row }: { row: PinRow }) {
  const second = secondLine(row)
  return (
    <span className="flex min-w-0 flex-1 flex-col justify-center text-start">
      <span className="truncate leading-4">{row.area.label}</span>
      {/* A space between the two lines: the column is flex, so it draws nothing, but text-content
          readers (axe's label-content-name-mismatch, WCAG 2.5.3) would otherwise read "AB". */}
      {second && " "}
      {second && (
        <span className="truncate font-normal text-quebi-label leading-3 tracking-normal">
          {second}
        </span>
      )}
    </span>
  )
}

function BarRow({
  row,
  isRail,
  labels,
  name,
  onFold,
  onPin,
}: {
  row: PinRow
  isRail: boolean
  labels: PinboardLabels
  name: string
  onFold: () => void
  onPin: () => void
}) {
  const { area } = row
  const formatNumber = useFormatNumber()
  const loose = isLooseWorkflow(row)
  const fullName = loose ? `${name}, ${labels.workflow}` : name
  const link = (
    <Link
      href={area.href}
      aria-label={row.isGhost ? `${fullName}, ${labels.notPinned}` : fullName}
      aria-current={row.isCurrent ? "page" : undefined}
      className={cn(
        "flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-(--q-radius-control) text-inherit no-underline hover:no-underline",
        FOCUS,
        isRail ? "justify-center" : "px-2.5",
      )}
    >
      <span className="relative grid shrink-0 place-content-center">
        <PinAreaIcon area={area} className="text-current" />
        {isRail && loose && (
          <Zap aria-hidden="true" className="absolute -right-1.5 -bottom-1.5 size-2.5" />
        )}
      </span>
      {!isRail && <RowText row={row} />}
      {!isRail && !!area.count && (
        <span aria-hidden="true" className="font-mono text-quebi-caption tabular-nums">
          {area.count}
        </span>
      )}
      {!isRail && loose && <Zap aria-hidden="true" className="size-3.5 shrink-0 opacity-70" />}
      {isRail && !!area.count && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-current"
        />
      )}
    </Link>
  )

  return (
    <li
      data-slot="pinboard-row"
      data-ghost={row.isGhost || undefined}
      data-current={row.isCurrent || undefined}
      className={cn(ROW, rowSurface(row), row.isMember && !isRail && "ml-2")}
    >
      {isRail ? (
        <Tooltip delay={200}>
          {link}
          <TooltipContent placement="right">{fullName}</TooltipContent>
        </Tooltip>
      ) : (
        link
      )}
      {!isRail && row.isHead && (
        <ButtonPrimitive
          onPress={onFold}
          aria-expanded={!row.isFolded}
          aria-label={
            row.isFolded
              ? [
                  labels.unfold({ name: area.label }),
                  labels.hidden({ count: row.hiddenCount, countText: formatNumber(row.hiddenCount) }),
                  row.hidesCurrent && labels.currentInside,
                ]
                  .filter(Boolean)
                  .join(", ")
              : labels.fold({ name: area.label })
          }
          className={cn(
            "flex h-full shrink-0 cursor-pointer items-center gap-1 rounded-(--q-radius-control) px-2 text-inherit",
            FOCUS,
          )}
        >
          {row.isFolded && row.hidesCurrent && (
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          )}
          {row.isFolded && (
            <span aria-hidden="true" className="font-mono text-quebi-caption tabular-nums">
              {row.hiddenCount}
            </span>
          )}
          {row.isFolded ? (
            <ChevronRight aria-hidden="true" className="size-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="size-4" />
          )}
        </ButtonPrimitive>
      )}
      {!isRail && row.isGhost && (
        <ButtonPrimitive
          onPress={onPin}
          aria-label={labels.pin({ name })}
          className={cn(
            "grid h-full w-9 shrink-0 cursor-pointer place-content-center rounded-(--q-radius-control) text-inherit",
            FOCUS,
          )}
        >
          <Pin aria-hidden="true" className="size-4" />
        </ButtonPrimitive>
      )}
    </li>
  )
}

/** The three-or-four 44px buttons, and a workspace's hues, for the selected row. */
function CustomisePanel({
  row,
  workspaceDefault,
  labels,
  onMove,
  onRemove,
  onHue,
}: {
  row: PinRow
  workspaceDefault: PinHue | undefined
  labels: PinboardLabels
  onMove: (direction: 1 | -1) => void
  onRemove: () => void
  onHue: (hue: PinHue) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="truncate font-medium text-quebi-fg text-sm">{row.area.label}</p>
      <div className="flex gap-2">
        <Button intent="outline" size="sq-md" aria-label={labels.moveUp} onPress={() => onMove(-1)}>
          <ArrowUp data-slot="icon" aria-hidden="true" />
        </Button>
        <Button
          intent="outline"
          size="sq-md"
          aria-label={labels.moveDown}
          onPress={() => onMove(1)}
        >
          <ArrowDown data-slot="icon" aria-hidden="true" />
        </Button>
        <Button
          intent="danger"
          size="sq-md"
          aria-label={labels.remove}
          onPress={onRemove}
          className="ml-auto"
        >
          <Trash2 data-slot="icon" aria-hidden="true" />
        </Button>
      </div>
      {row.area.kind === "workspace" && row.hue && (
        <RadioGroup
          aria-label={labels.colour}
          orientation="horizontal"
          value={row.hue}
          onChange={(hue) => onHue(hue as PinHue)}
          className="flex flex-wrap gap-1"
        >
          {pinHues.map((hue) => (
            <Radio
              key={hue}
              value={hue}
              aria-label={
                hue === workspaceDefault
                  ? labels.workspaceDefault({ hue: labels.hues[hue] })
                  : labels.hues[hue]
              }
              className={cn(
                "group/swatch relative grid size-8 cursor-pointer place-content-center rounded-full",
                "selected:ring-2 selected:ring-quebi-fg selected:ring-inset",
                "focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-2 focus-visible:ring-offset-quebi-bg",
              )}
            >
              <span
                className={cn(
                  "grid size-5 place-content-center rounded-full",
                  pinHueStyles[hue].mark,
                )}
              >
                {hue === workspaceDefault && (
                  <span className="size-1.5 rounded-full bg-quebi-bg" />
                )}
              </span>
            </Radio>
          ))}
        </RadioGroup>
      )}
    </div>
  )
}

export function PinboardSidebar({
  logo,
  homeHref = "/",
  footer,
  shortcut = "⌘K",
  className,
  style,
  "aria-label": ariaLabelProp,
  ...props
}: PinboardSidebarProps) {
  const { areas, byId, state, setState, resetValue, currentId, labels, nameOf, setDirectoryOpen } =
    usePinboard()
  const formatNumber = useFormatNumber()
  const ariaLabel = ariaLabelProp ?? labels.label
  // Customise mode is a draft of the whole state: every edit lands here, and
  // only `done` hands it to the app. `null` is "not customising".
  const [draft, setDraft] = useState<PinboardState | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [dragWidth, setDragWidth] = useState<number | null>(null)
  const refocus = useRef<string | null>(null)
  const navRef = useRef<HTMLElement>(null)

  const working = draft ?? state
  const update = draft ? setDraft : setState
  const isCustomising = draft !== null
  const isRail =
    !isCustomising &&
    (dragWidth === null ? working.isCollapsed : dragWidth < PINBOARD_WIDTH.collapseBelow)
  const naturalWidth = working.width ?? PINBOARD_WIDTH.default
  const width = isRail
    ? PINBOARD_WIDTH.rail
    : Math.max(PINBOARD_WIDTH.min, Math.min(PINBOARD_WIDTH.max, dragWidth ?? naturalWidth))

  const rows = resolveRows(working, areas, currentId).filter(
    (row) => !row.isHidden && !(isCustomising && row.isGhost),
  )
  const selectedRow = rows.find((row) => row.area.id === selected) ?? null
  const waiting = unpinnedOpenCount(working, areas)

  // A moved row is the same element in a new place, and a browser drops focus
  // from an element that is re-inserted. Put it back so `alt` + arrow repeats.
  useEffect(() => {
    if (!refocus.current) return
    const id = refocus.current
    refocus.current = null
    const items = navRef.current?.querySelectorAll<HTMLElement>("[data-pin-id]") ?? []
    for (const element of Array.from(items)) {
      if (element.dataset.pinId === id) element.focus()
    }
  })

  // Selecting a row opens the panel under the list, which takes the room the
  // row may have been in. Keep what the buttons act on in view.
  useEffect(() => {
    if (!selected) return
    const items = navRef.current?.querySelectorAll<HTMLElement>("[data-pin-id]") ?? []
    for (const element of Array.from(items)) {
      if (element.dataset.pinId === selected) element.scrollIntoView?.({ block: "nearest" })
    }
  }, [selected])

  const move = (id: string, direction: 1 | -1) => {
    refocus.current = id
    setDraft((current) => current && moveArea(current, id, direction, areas))
  }
  const remove = (id: string) => {
    setDraft((current) => current && unpinArea(current, id))
    setSelected(null)
  }
  const finish = (keep: boolean) => {
    if (keep && draft) setState(draft)
    setDraft(null)
    setSelected(null)
  }

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ "text/plain": byId.get(String(key))?.label ?? "" })),
    onReorder: (event) => {
      const id = [...event.keys][0]
      if (id === undefined || event.target.dropPosition === "on") return
      const position = event.target.dropPosition
      setDraft(
        (current) =>
          current && reorderArea(current, String(id), String(event.target.key), position, areas),
      )
    },
    // The drop position is a line in the gap between two rows, across the list.
    renderDropIndicator: (target) => (
      <DropIndicator
        target={target}
        // No height of its own, and its margins take back the list's gap: a line
        // that pushed the rows apart would move the thing being aimed at.
        className="relative -my-0.5 h-0 outline-none after:absolute after:inset-x-0 after:-top-px after:h-0.5 after:rounded-full after:bg-quebi-signal"
      />
    ),
  })

  const onCustomiseKey = (event: React.KeyboardEvent) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>("[data-pin-id]")
    const id = item?.dataset.pinId
    if (!id) return
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault()
      event.stopPropagation()
      move(id, event.key === "ArrowUp" ? -1 : 1)
    } else if (event.key === "Delete") {
      event.preventDefault()
      event.stopPropagation()
      remove(id)
    }
  }

  const resizeFromPointer = (event: React.PointerEvent) => {
    const left = navRef.current?.getBoundingClientRect().left ?? 0
    return event.clientX - left
  }

  const onResizeKey = (event: React.KeyboardEvent) => {
    const current = working.isCollapsed ? PINBOARD_WIDTH.min - PINBOARD_WIDTH.step : naturalWidth
    const steps: Record<string, number> = {
      ArrowLeft: current - PINBOARD_WIDTH.step,
      ArrowRight: working.isCollapsed ? PINBOARD_WIDTH.min : current + PINBOARD_WIDTH.step,
      Home: PINBOARD_WIDTH.min,
      End: PINBOARD_WIDTH.max,
    }
    const next = steps[event.key]
    if (next === undefined) return
    event.preventDefault()
    // One step below the minimum is the rail: the keyboard's way to the snap.
    update(resizePinboard(working, next < PINBOARD_WIDTH.min ? 0 : next))
  }

  return (
    <nav
      {...props}
      ref={navRef}
      aria-label={ariaLabel}
      data-slot="pinboard-sidebar"
      data-rail={isRail || undefined}
      data-customising={isCustomising || undefined}
      style={{ ...style, width }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        if (event.key === "Escape" && isCustomising) finish(false)
      }}
      className={cn(
        "relative flex h-full shrink-0 flex-col border-quebi-hairline border-r bg-quebi-bg text-quebi-fg",
        className,
      )}
    >
      {logo && (
        <div
          className={cn(
            "flex h-14 shrink-0 items-center overflow-hidden",
            isRail ? "justify-center" : "px-4",
          )}
        >
          <Link
            href={homeHref}
            aria-label={labels.home}
            className="rounded-(--q-radius-control) text-quebi-fg no-underline hover:no-underline"
          >
            {slot(logo, isRail)}
          </Link>
        </div>
      )}

      <div className={cn("flex shrink-0 flex-col gap-1 px-2", !logo && "pt-2")}>
        <ButtonPrimitive
          data-slot="pinboard-directory-entry"
          onPress={() => setDirectoryOpen(true)}
          aria-label={
            waiting > 0
              ? `${labels.allAreas}, ${labels.openElsewhere({ count: waiting, countText: formatNumber(waiting) })}`
              : labels.allAreas
          }
          className={cn(
            ROW,
            "cursor-pointer gap-2.5 bg-quebi-action font-medium text-quebi-on-action hover:bg-quebi-action-hover",
            "outline-none focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-2 focus-visible:ring-offset-quebi-bg",
            isRail ? "justify-center" : "px-2.5",
          )}
        >
          <LayoutGrid aria-hidden="true" className="size-4 shrink-0" />
          {!isRail && <span className="min-w-0 flex-1 truncate text-start">{labels.allAreas}</span>}
          {waiting > 0 &&
            (isRail ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-current"
              />
            ) : (
              <span aria-hidden="true" className="font-mono text-quebi-caption tabular-nums">
                {waiting}
              </span>
            ))}
          {!isRail && shortcut && (
            <Kbd className="border-current/30 text-quebi-on-action">{shortcut}</Kbd>
          )}
        </ButtonPrimitive>
        <ul className="flex flex-col gap-1">
          {fixedAreas(areas).map((area) => (
            <BarRow
              key={area.id}
              row={fixedRow(area, currentId === area.id)}
              isRail={isRail}
              labels={labels}
              name={nameOf(area)}
              onFold={noop}
              onPin={noop}
            />
          ))}
        </ul>
      </div>

      <Separator className="mx-2 my-2 w-auto" />

      <div className="quebi-scrollbar relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2">
        {isCustomising ? (
          // Catches alt+arrow and delete on their way to the focused grid row: GridList has no key hook.
          <div onKeyDownCapture={onCustomiseKey}>
            <GridList
              aria-label={labels.customise}
              items={rows}
              selectionMode="single"
              selectedKeys={selected ? [selected] : []}
              onSelectionChange={(keys) => {
                const [first] = keys === "all" ? [] : [...keys]
                setSelected(first === undefined ? null : String(first))
              }}
              dragAndDropHooks={dragAndDropHooks}
              className="flex flex-col gap-1 outline-none"
            >
              {(row) => (
                <GridListItem
                  id={row.area.id}
                  data-pin-id={row.area.id}
                  textValue={nameOf(row.area)}
                  className={cn(
                    ROW,
                    rowSurface(row),
                    "cursor-default gap-1.5 pr-2.5",
                    row.isMember && "ml-2",
                    "selected:ring-2 selected:ring-quebi-focus selected:ring-inset",
                    FOCUS,
                  )}
                >
                  <ButtonPrimitive
                    slot="drag"
                    aria-label={labels.drag({ name: nameOf(row.area) })}
                    className={cn(
                      "grid h-full w-7 shrink-0 cursor-grab place-content-center rounded-(--q-radius-control) text-inherit opacity-70",
                      FOCUS,
                    )}
                  >
                    <GripVertical aria-hidden="true" className="size-4" />
                  </ButtonPrimitive>
                  <PinAreaIcon area={row.area} className="text-current" />
                  <RowText row={row} />
                  {row.isFolded && (
                    <span aria-hidden="true" className="font-mono text-quebi-caption tabular-nums">
                      +{row.hiddenCount}
                    </span>
                  )}
                </GridListItem>
              )}
            </GridList>
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {rows.map((row) => (
              <BarRow
                key={row.area.id}
                row={row}
                isRail={isRail}
                labels={labels}
                name={nameOf(row.area)}
                onFold={() => update(toggleFold(working, row.area.id))}
                onPin={() => update(pinArea(working, row.area.id, areas))}
              />
            ))}
          </ul>
        )}
      </div>

      {!isRail && <PinboardUndo className="shrink-0 px-2 pb-2" />}

      <div className="flex shrink-0 flex-col gap-3 border-quebi-hairline border-t p-2">
        {isCustomising ? (
          <>
            {selectedRow && (
              <CustomisePanel
                row={selectedRow}
                workspaceDefault={selectedRow.area.hue}
                labels={labels}
                onMove={(direction) => move(selectedRow.area.id, direction)}
                onRemove={() => remove(selectedRow.area.id)}
                onHue={(hue) =>
                  setDraft((current) => current && setWorkspaceHue(current, selectedRow.area, hue))
                }
              />
            )}
            <div className="flex flex-wrap gap-2">
              <Button intent="secondary" size="sm" onPress={() => finish(true)}>
                {labels.done}
              </Button>
              <Button intent="ghost" size="sm" onPress={() => finish(false)}>
                {labels.cancel}
              </Button>
              {resetValue && (
                <Button
                  intent="ghost"
                  size="sm"
                  onPress={() => {
                    setDraft({ ...resetValue })
                    setSelected(null)
                  }}
                >
                  {labels.reset}
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className={cn("flex items-center gap-1", isRail && "flex-col")}>
            {footer && (
              <div
                className={cn(
                  "min-w-0 overflow-hidden",
                  isRail ? "flex w-full justify-center" : "flex-1",
                )}
              >
                {slot(footer, isRail)}
              </div>
            )}
            <Button
              intent="ghost"
              size="sq-sm"
              aria-label={labels.customise}
              onPress={() => setDraft({ ...state })}
              className={cn(!footer && !isRail && "ml-auto")}
            >
              <SlidersHorizontal data-slot="icon" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: a focusable separator with a value is the ARIA window-splitter widget; <hr> cannot take focus or keys. */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={labels.resize}
        aria-valuemin={PINBOARD_WIDTH.rail}
        aria-valuemax={PINBOARD_WIDTH.max}
        aria-valuenow={Math.round(width)}
        tabIndex={0}
        data-slot="pinboard-resize"
        onPointerDown={(event) => {
          event.preventDefault()
          event.currentTarget.setPointerCapture?.(event.pointerId)
          setDragWidth(resizeFromPointer(event))
        }}
        onPointerMove={(event) => {
          if (dragWidth !== null) setDragWidth(resizeFromPointer(event))
        }}
        onPointerUp={(event) => {
          if (dragWidth === null) return
          event.currentTarget.releasePointerCapture?.(event.pointerId)
          update(resizePinboard(working, dragWidth))
          setDragWidth(null)
        }}
        onPointerCancel={() => setDragWidth(null)}
        onDoubleClick={() => update({ ...working, width: null, isCollapsed: false })}
        onKeyDown={onResizeKey}
        className={cn(
          "absolute inset-y-0 -right-1 z-10 w-2 cursor-col-resize touch-none outline-none",
          "after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-transparent after:transition-colors after:duration-150",
          "hover:after:bg-quebi-hairline focus-visible:after:bg-quebi-focus",
          dragWidth !== null && "after:bg-quebi-focus",
        )}
      />
    </nav>
  )
}

const noop = () => {}

/** A fixed area as a row: never a head, never a ghost, never in a group. */
const fixedRow = (area: PinArea, isCurrent: boolean): PinRow => ({
  area,
  isHead: false,
  isMember: false,
  group: null,
  workspace: null,
  hue: null,
  isGhost: false,
  isCurrent,
  isFolded: false,
  hiddenCount: 0,
  hidesCurrent: false,
  isHidden: false,
})
