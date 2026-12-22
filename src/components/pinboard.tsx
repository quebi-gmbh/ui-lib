"use client"

import { ArrowLeft, Pin } from "lucide-react"
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Button as ButtonPrimitive, ToggleButton } from "react-aria-components"
import { Link } from "@/components/link"
import {
  accessibleName,
  groupAreas,
  hasSeveralWorkspaces,
  hueOf,
  indexAreas,
  isPinned as isPinnedIn,
  type PinArea,
  type PinboardState,
  type PinHue,
  pinArea,
  unpinArea,
  workspaceOf,
} from "@/lib/pinboard"
import { cn } from "@/lib/utils"

/**
 * Pinboard — quebi design system
 *
 * The shared half of a personal, pinnable navigation: one provider that holds
 * the catalogue of everything this user may open and the bar she composed from
 * it, and the pin that appears wherever a thing can be kept — a row of the
 * directory window, a tile of an overview page, the header of a page or a
 * record, the temporary row in the bar. `PinboardSidebar` and
 * `PinboardDirectory` are the two surfaces that read it.
 *
 * The provider is controlled and owns no storage: `value` is plain JSON
 * (`PinboardState`), `onChange` is where the app saves it for the user, and
 * `resetValue` is the default a new user starts from. `areas` is the app's own
 * list of what this user may see *now* — it is the permission check. An area
 * that leaves it disappears from the bar on the next render without anything
 * being written: a record the user lost access to stops showing its name.
 *
 * Hue is identity here and nothing else: a workspace wears one of the seven
 * data hues so its rows can be told from another workspace's. The head of a
 * group is the hue's ink as a fill with the page colour on it, an entry is the
 * hue's 10% tint with the ink as text — the two pairings the theme already
 * guarantees at 4.5:1 in both themes. With a single workspace there is nothing
 * to tell apart and no hue is drawn at all.
 *
 * Removing something from the bar outside customise mode leaves an `undo`
 * behind for a few seconds (`PinboardUndo`, which the sidebar renders).
 */

export interface PinboardLabels {
  /** The directory entry and the window's name. */
  allAreas: string
  home: string
  pin: string
  unpin: string
  /** Said after a removal, before the undo button. */
  removed: string
  undo: string
  customise: string
  done: string
  cancel: string
  reset: string
  moveUp: string
  moveDown: string
  remove: string
  /** Name of the drag handle on a row in customise mode. */
  drag: string
  colour: string
  /** Appended to the hue the workspace itself chose. */
  workspaceDefault: string
  fold: string
  unfold: string
  /** After the number of rows a fold hides. */
  hidden: string
  /** The open page is among the hidden rows. */
  currentInside: string
  resize: string
  /** Something is waiting in an area that is not in the bar. */
  openElsewhere: string
  /** Name of the temporary row for an open page that is not pinned. */
  notPinned: string
  search: string
  noResults: string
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
  /** The hint under the search field. */
  enterOpens: string
  backTo: string
  hues: Record<PinHue, string>
}

export const pinboardLabels: PinboardLabels = {
  allAreas: "all areas",
  home: "home",
  pin: "pin to sidebar",
  unpin: "remove from sidebar",
  removed: "removed from sidebar",
  undo: "undo",
  customise: "customise",
  done: "done",
  cancel: "cancel",
  reset: "reset to default",
  moveUp: "move up",
  moveDown: "move down",
  remove: "remove",
  drag: "drag",
  colour: "colour",
  workspaceDefault: "workspace default",
  fold: "fold",
  unfold: "unfold",
  hidden: "hidden",
  currentInside: "the open page is inside",
  resize: "resize sidebar",
  openElsewhere: "open items outside the sidebar",
  notPinned: "not pinned",
  search: "search pages, workflows and records",
  noResults: "nothing found",
  workflow: "workflow",
  isNew: "new",
  yourPages: "your pages",
  workflows: "workflows",
  workspaces: "workspaces",
  records: "records",
  recent: "recently opened",
  frequent: "opened often",
  allRecords: "all records",
  enterOpens: "enter opens the first result",
  backTo: "back to",
  hues: {
    blue: "blue",
    orange: "orange",
    emerald: "emerald",
    amber: "amber",
    pink: "pink",
    violet: "violet",
    rose: "rose",
  },
}

/**
 * The hue recipes, as whole class strings so Tailwind can see them.
 *
 * `head` is the ink as a ground with `bg` as the text: the ink clears 4.5:1 on
 * the page in both themes, so the page colour clears it on the ink. `entry` is
 * the Badge pairing, ink on the 10% tint. `ring` and `outline` are the mark —
 * a graphic, 3:1 — for the active ring and the dashed temporary row.
 */
export const pinHueStyles: Record<
  PinHue,
  { head: string; entry: string; ring: string; outline: string; mark: string }
> = {
  blue: {
    head: "bg-quebi-blue-ink text-quebi-bg",
    entry: "bg-quebi-blue/10 text-quebi-blue-ink",
    ring: "ring-quebi-blue",
    outline: "outline-quebi-blue",
    mark: "bg-quebi-blue",
  },
  orange: {
    head: "bg-quebi-orange-ink text-quebi-bg",
    entry: "bg-quebi-orange/10 text-quebi-orange-ink",
    ring: "ring-quebi-orange",
    outline: "outline-quebi-orange",
    mark: "bg-quebi-orange",
  },
  emerald: {
    head: "bg-quebi-emerald-ink text-quebi-bg",
    entry: "bg-quebi-emerald/10 text-quebi-emerald-ink",
    ring: "ring-quebi-emerald",
    outline: "outline-quebi-emerald",
    mark: "bg-quebi-emerald",
  },
  amber: {
    head: "bg-quebi-amber-ink text-quebi-bg",
    entry: "bg-quebi-amber/10 text-quebi-amber-ink",
    ring: "ring-quebi-amber",
    outline: "outline-quebi-amber",
    mark: "bg-quebi-amber",
  },
  pink: {
    head: "bg-quebi-pink-ink text-quebi-bg",
    entry: "bg-quebi-pink/10 text-quebi-pink-ink",
    ring: "ring-quebi-pink",
    outline: "outline-quebi-pink",
    mark: "bg-quebi-pink",
  },
  violet: {
    head: "bg-quebi-violet-ink text-quebi-bg",
    entry: "bg-quebi-violet/10 text-quebi-violet-ink",
    ring: "ring-quebi-violet",
    outline: "outline-quebi-violet",
    mark: "bg-quebi-violet",
  },
  rose: {
    head: "bg-quebi-rose-ink text-quebi-bg",
    entry: "bg-quebi-rose/10 text-quebi-rose-ink",
    ring: "ring-quebi-rose",
    outline: "outline-quebi-rose",
    mark: "bg-quebi-rose",
  },
}

const UNDO_MS = 6000

interface PinboardUndoState {
  label: string
  previous: PinboardState
}

interface PinboardContextValue {
  areas: readonly PinArea[]
  byId: ReadonlyMap<string, PinArea>
  state: PinboardState
  setState: (next: PinboardState) => void
  resetValue: PinboardState | undefined
  currentId: string | null
  labels: PinboardLabels
  isPinned: (id: string) => boolean
  /** Pin, or unpin and leave an undo behind. */
  toggle: (id: string) => void
  /** The hue an area is drawn in, or `null` when no hue is drawn. */
  hueFor: (area: PinArea) => PinHue | null
  nameOf: (area: PinArea) => string
  undo: PinboardUndoState | null
  applyUndo: () => void
  isDirectoryOpen: boolean
  setDirectoryOpen: (open: boolean) => void
}

const PinboardContext = createContext<PinboardContextValue | null>(null)

/** The pinboard a component is under. Throws outside a `PinboardProvider`. */
export function usePinboard(): PinboardContextValue {
  const context = use(PinboardContext)
  if (!context) throw new Error("usePinboard must be used within a <PinboardProvider>")
  return context
}

export interface PinboardProviderProps {
  /** Everything this user may open right now. An area that is not here is not drawn anywhere. */
  areas: readonly PinArea[]
  /** The user's bar. Plain JSON — store it per user. */
  value: PinboardState
  onChange: (next: PinboardState) => void
  /** The default bar. Set it and customise mode offers "reset to default". */
  resetValue?: PinboardState
  /** Id of the area that is open. Not pinned, it is shown in the bar as a temporary row. */
  currentId?: string | null
  /** Start with the directory window open. */
  defaultDirectoryOpen?: boolean
  labels?: Partial<PinboardLabels>
  children: React.ReactNode
}

export function PinboardProvider({
  areas,
  value,
  onChange,
  resetValue,
  currentId = null,
  defaultDirectoryOpen = false,
  labels,
  children,
}: PinboardProviderProps) {
  const [undo, setUndo] = useState<PinboardUndoState | null>(null)
  const [isDirectoryOpen, setDirectoryOpen] = useState(defaultDirectoryOpen)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const merged = useMemo(
    () => ({ ...pinboardLabels, ...labels, hues: { ...pinboardLabels.hues, ...labels?.hues } }),
    [labels],
  )
  const byId = useMemo(() => indexAreas(areas), [areas])
  const colourful = useMemo(() => hasSeveralWorkspaces(areas), [areas])

  const toggle = useCallback(
    (id: string) => {
      const area = byId.get(id)
      if (!area || area.isFixed) return
      if (timer.current) clearTimeout(timer.current)
      if (isPinnedIn(value, id)) {
        setUndo({ label: area.label, previous: value })
        timer.current = setTimeout(() => setUndo(null), UNDO_MS)
        onChange(unpinArea(value, id))
      } else {
        setUndo(null)
        onChange(pinArea(value, id, areas))
      }
    },
    [areas, byId, onChange, value],
  )

  const applyUndo = useCallback(() => {
    if (!undo) return
    if (timer.current) clearTimeout(timer.current)
    onChange(undo.previous)
    setUndo(null)
  }, [onChange, undo])

  const context = useMemo<PinboardContextValue>(
    () => ({
      areas,
      byId,
      state: value,
      setState: onChange,
      resetValue,
      currentId,
      labels: merged,
      isPinned: (id) => isPinnedIn(value, id),
      toggle,
      hueFor: (area) => {
        const workspace = workspaceOf(area, byId)
        return colourful && workspace ? hueOf(workspace, value, areas) : null
      },
      nameOf: (area) => accessibleName(area, workspaceOf(area, byId)),
      undo,
      applyUndo,
      isDirectoryOpen,
      setDirectoryOpen,
    }),
    [
      areas,
      byId,
      value,
      onChange,
      resetValue,
      currentId,
      merged,
      toggle,
      colourful,
      undo,
      applyUndo,
      isDirectoryOpen,
    ],
  )

  return <PinboardContext value={context}>{children}</PinboardContext>
}

/**
 * What stands for an area: its icon, or a record's thumbnail or initials. A
 * record is a person or an object, not a place, so it never borrows an icon.
 */
export function PinAreaIcon({ area, className }: { area: PinArea; className?: string }) {
  if (area.image) {
    return (
      <img
        src={area.image}
        alt=""
        className={cn("size-5 shrink-0 rounded-full object-cover", className)}
      />
    )
  }
  if (area.icon) {
    const Icon = area.icon
    return <Icon aria-hidden="true" className={cn("size-4 shrink-0", className)} />
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-content-center rounded-full bg-quebi-pressed font-medium text-[0.625rem] text-quebi-fg leading-none",
        className,
      )}
    >
      {area.initials ?? area.label.slice(0, 2)}
    </span>
  )
}

export interface PinToggleProps {
  /** Id of the area this pin keeps. */
  area: string
  className?: string
}

/**
 * The pin. The same control in every place a thing can be kept; pressed is
 * "in the bar", and the name says which thing and which workspace. It renders
 * nothing for an area that is fixed in the bar or that this user cannot see.
 */
export function PinToggle({ area: id, className }: PinToggleProps) {
  const { byId, isPinned, toggle, labels, nameOf } = usePinboard()
  const area = byId.get(id)
  if (!area || area.isFixed) return null
  const pinned = isPinned(id)
  return (
    <ToggleButton
      data-slot="pin-toggle"
      isSelected={pinned}
      onChange={() => toggle(id)}
      aria-label={`${pinned ? labels.unpin : labels.pin}: ${nameOf(area)}`}
      className={cn(
        "grid size-8 shrink-0 cursor-pointer place-content-center rounded-(--q-radius-control) text-quebi-fg-subtle outline-none transition-colors duration-150",
        "hover:bg-quebi-raised hover:text-quebi-fg selected:text-quebi-signal",
        "focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-inset",
        className,
      )}
    >
      <Pin aria-hidden="true" className={cn("size-4", pinned && "fill-current")} />
    </ToggleButton>
  )
}

/**
 * The confirmation a removal leaves behind: what went, and a way back. An
 * overlay strip, polite, gone on its own after a few seconds.
 */
export function PinboardUndo({ className }: { className?: string }) {
  const { undo, applyUndo, labels } = usePinboard()
  return (
    <div role="status" className={cn("empty:hidden", className)}>
      {undo && (
        <div className="quebi-on-overlay flex items-center gap-2 rounded-(--q-radius-control) bg-quebi-overlay px-3 py-2 text-quebi-caption text-quebi-on-overlay shadow-quebi-overlay">
          <span className="min-w-0 flex-1 truncate">
            {undo.label} · {labels.removed}
          </span>
          <ButtonPrimitive
            onPress={applyUndo}
            className="shrink-0 cursor-pointer rounded-(--q-radius-mark) font-medium text-quebi-signal-inverse underline underline-offset-3 outline-none focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-2 focus-visible:ring-offset-quebi-overlay"
          >
            {labels.undo}
          </ButtonPrimitive>
        </div>
      )}
    </div>
  )
}

export interface PinTileProps {
  /** Id of the area the tile opens. */
  area: string
  className?: string
}

/**
 * One area on an overview page: its icon, its name, one line of status, and
 * the pin. The tile is the link; the pin is a second target in its corner.
 */
export function PinTile({ area: id, className }: PinTileProps) {
  const { byId, nameOf } = usePinboard()
  const area = byId.get(id)
  if (!area) return null
  return (
    <div
      data-slot="pin-tile"
      className={cn(
        "relative flex min-h-24 rounded-(--q-radius-surface) border border-quebi-hairline bg-quebi-bg transition-colors duration-150 hover:bg-quebi-raised",
        className,
      )}
    >
      <Link
        href={area.href}
        aria-label={nameOf(area)}
        className="flex min-w-0 flex-1 flex-col gap-2 rounded-(--q-radius-surface) p-4 pr-12 text-quebi-fg no-underline hover:no-underline"
      >
        <PinAreaIcon area={area} className="text-quebi-fg-muted" />
        <span className="truncate font-medium text-sm">{area.label}</span>
        {(area.status || area.countLabel) && (
          <span className="truncate text-quebi-caption text-quebi-fg-muted">
            {area.status ?? area.countLabel}
          </span>
        )}
      </Link>
      <PinToggle area={id} className="absolute top-2 right-2" />
    </div>
  )
}

export interface PinOverviewProps {
  /** `"workflows"` for the workflow overview, or a workspace id for that workspace's pages. */
  of: string
  className?: string
}

/**
 * The body of an overview page — every workflow, or every page of one
 * workspace — as tiles under their group headings. Built from the catalogue,
 * so a new area appears here before anyone has pinned it.
 */
export function PinOverview({ of, className }: PinOverviewProps) {
  const { areas } = usePinboard()
  const listed = areas.filter((area) =>
    of === "workflows"
      ? area.kind === "workflow"
      : area.kind === "workspace-page" && area.workspace === of,
  )
  return (
    <div className={cn("flex flex-col gap-8", className)}>
      {groupAreas(listed).map((group) => (
        <section key={group.heading ?? ""} className="flex flex-col gap-3">
          {group.heading && (
            <h3 className="quebi-eyebrow">{group.heading}</h3>
          )}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3">
            {group.areas.map((area) => (
              <PinTile key={area.id} area={area.id} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/**
 * The way back from a page to what it is part of: a workflow to the workflow
 * overview, a workspace's page to its workspace. Renders nothing for an area
 * that has no such parent in the catalogue.
 */
export function PinParentLink({ area: id, className }: { area: string; className?: string }) {
  const { areas, byId, labels } = usePinboard()
  const area = byId.get(id)
  if (!area) return null
  const parent =
    area.kind === "workflow"
      ? areas.find((candidate) => candidate.kind === "workflows")
      : area.kind === "workspace"
        ? undefined
        : workspaceOf(area, byId)
  if (!parent) return null
  return (
    <Link
      href={parent.href}
      aria-label={`${labels.backTo} ${parent.label}`}
      className={cn(
        "inline-flex items-center gap-1.5 text-quebi-caption text-quebi-fg-muted no-underline hover:text-quebi-fg",
        className,
      )}
    >
      <ArrowLeft aria-hidden="true" className="size-3.5" />
      {parent.label}
    </Link>
  )
}
