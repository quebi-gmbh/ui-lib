import type { ComponentType } from "react"

/**
 * The pinboard model — what a personal, pinnable navigation bar *is*, with no
 * React in it.
 *
 * Two inputs and nothing else:
 *
 * - the **catalogue** (`PinArea[]`): every place in the app this user may open
 *   right now. It is the app's, it is the same list the directory window draws,
 *   and it is the permission check — an area that is not in it does not exist
 *   for this user.
 * - the **state** (`PinboardState`): what this user has chosen. Which areas are
 *   in the bar and in what order, which hue she gave a workspace, which groups
 *   are folded, how wide the bar is. Plain JSON, so it can be stored per user
 *   on a server and handed back unchanged.
 *
 * Everything the bar draws is derived from those two by the functions below,
 * which is why none of the rules live in a component:
 *
 * - **A group is positional.** A workspace entry is the head of a group, and so
 *   is the workflow overview; the entries directly below a head that belong to
 *   it are its group. Nothing is stored about membership, so moving one entry
 *   above its head takes it out of the group without a second write.
 * - **An unknown id is invisible, not an error.** A pinned record the user lost
 *   access to, a feature that was switched off, a workspace she left: the id
 *   stays in `entries`, the catalogue no longer has it, and every function here
 *   skips it. It does not split a group, it is not counted, and it comes back in
 *   place if the area does. `prunePinboard` drops such ids for good when the
 *   app wants that (a closed record should not return).
 * - **Adding lands where the thing belongs** (`insertIndex`), and the same
 *   function places the temporary row for an open page that is not pinned — so
 *   "where am I" and "where would this go" are one answer.
 */

/** The seven data hues of the quebi theme, in their colour-blind-safe order. */
export const pinHues = ["blue", "orange", "emerald", "amber", "pink", "violet", "rose"] as const
export type PinHue = (typeof pinHues)[number]

export type PinAreaKind =
  /** A page of the user's own: calendar, inbox. */
  | "page"
  /** A workspace. Opens its overview page; head of a group. */
  | "workspace"
  /** A page that exists once per workspace. */
  | "workspace-page"
  /** The workflow overview ("start something"). Head of the workflow group. */
  | "workflows"
  /** An action that starts a multi-step flow. */
  | "workflow"
  /** One detail view the user returns to: a customer, a case, a document. */
  | "record"

export interface PinArea {
  id: string
  kind: PinAreaKind
  label: string
  href: string
  /** Id of the workspace area this belongs to (a workspace page, or a record inside one). */
  workspace?: string
  /** The heading it is listed under in the directory and on an overview page. */
  group?: string
  /** Open items waiting there. Drawn at the right of the row; 0 and undefined draw nothing. */
  count?: number
  /** The count in words, for the accessible name: "6 waiting". */
  countLabel?: string
  /** One line of status for an overview tile: "3 without notes". */
  status?: string
  /** A feature nobody has pinned yet because it did not exist. Marked in the directory. */
  isNew?: boolean
  /** Always in the bar, directly under the directory entry, and never pinnable: the home page. */
  isFixed?: boolean
  /** A workspace's default hue — what every member sees until she overrides it. */
  hue?: PinHue
  /** Extra words the search should match. */
  keywords?: string[]
  /** No two areas share one. A record shows `initials` or `image` instead. */
  icon?: ComponentType<{ className?: string }>
  initials?: string
  image?: string
}

export interface PinboardState {
  /** Area ids in bar order. */
  entries: string[]
  /** The user's own hue per workspace id, over the workspace's default. */
  hues: Record<string, PinHue>
  /** Ids of the group heads that are folded. */
  folded: string[]
  /** Width of the bar in px; `null` is the default width. */
  width: number | null
  /** The narrow icon-only bar. */
  isCollapsed: boolean
}

export const emptyPinboard: PinboardState = {
  entries: [],
  hues: {},
  folded: [],
  width: null,
  isCollapsed: false,
}

export const PINBOARD_WIDTH = {
  min: 208,
  max: 400,
  default: 272,
  /** Dragged narrower than this, the bar snaps to the icon rail. */
  collapseBelow: 160,
  rail: 52,
  step: 16,
} as const

/** One row of the bar, with everything a renderer needs to draw it. */
export interface PinRow {
  area: PinArea
  /** Head of a group: a workspace, or the workflow overview. */
  isHead: boolean
  /** Sits directly below its head, inside the group. */
  isMember: boolean
  /** Id of the head whose group this row is in — its own id for a head. */
  group: string | null
  /** The workspace this row belongs to (itself for a workspace head). */
  workspace: PinArea | null
  /** `null` when there is nothing to tell apart: one workspace, or no workspace. */
  hue: PinHue | null
  /** The open page, not pinned, shown where it would be pinned. */
  isGhost: boolean
  isCurrent: boolean
  /** Head only: the group is folded. */
  isFolded: boolean
  /** Head only: how many rows the fold hides. */
  hiddenCount: number
  /** Head only: the open page is among the hidden rows. */
  hidesCurrent: boolean
  /** Member of a folded group. Renderers skip these. */
  isHidden: boolean
}

export const isHeadKind = (area: PinArea) => area.kind === "workspace" || area.kind === "workflows"

/** Whether `area`, placed directly below `head`, is part of its group. */
export function belongsTo(area: PinArea, head: PinArea): boolean {
  if (isHeadKind(area)) return false
  if (head.kind === "workspace") return area.workspace === head.id
  if (head.kind === "workflows") return area.kind === "workflow"
  return false
}

export const indexAreas = (areas: readonly PinArea[]) =>
  new Map(areas.map((area) => [area.id, area]))

type ById = ReadonlyMap<string, PinArea>

/** The entries this user can see, in order — unknown ids and fixed areas dropped. */
export function visibleEntries(entries: readonly string[], byId: ById): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const id of entries) {
    const area = byId.get(id)
    if (!area || area.isFixed || seen.has(id)) continue
    seen.add(id)
    out.push(id)
  }
  return out
}

/** For each visible entry, the id of the head whose group it is in (its own, for a head). */
function groupsOf(visible: readonly string[], byId: ById): (string | null)[] {
  let head: PinArea | null = null
  return visible.map((id) => {
    const area = byId.get(id) as PinArea
    if (isHeadKind(area)) {
      head = area
      return area.id
    }
    if (head && belongsTo(area, head)) return head.id
    head = null
    return null
  })
}

/**
 * Put the ids the user cannot see back where they were: each one directly
 * after the visible entry it followed. Every edit works on the visible list,
 * and this is what keeps an edit from silently deleting what is only hidden.
 */
function mergeHidden(raw: readonly string[], visible: readonly string[], byId: ById): string[] {
  const visibleSet = new Set(visible)
  const leading: string[] = []
  const after = new Map<string, string[]>()
  let anchor: string | null = null
  for (const id of raw) {
    if (visibleSet.has(id)) {
      anchor = id
    } else if (!byId.has(id)) {
      if (anchor === null) leading.push(id)
      else after.set(anchor, [...(after.get(anchor) ?? []), id])
    }
  }
  return [...leading, ...visible.flatMap((id) => [id, ...(after.get(id) ?? [])])]
}

/**
 * Where `area` goes when it is added to `visible`:
 *
 * - a workspace's page: at the end of that workspace's group;
 * - a workflow: at the end of the workflow group;
 * - a head: in front of the entries it would be the head of, so they become
 *   its group; a workspace with none goes after the other workspaces;
 * - everything else, and anything whose head is not in the bar: before the
 *   first workspace group.
 */
export function insertIndex(visible: readonly string[], area: PinArea, byId: ById): number {
  const groups = groupsOf(visible, byId)
  const at = (id: string) => byId.get(id) as PinArea

  if (isHeadKind(area)) {
    const first = visible.findIndex((id) => belongsTo(at(id), area))
    if (first !== -1) return first
    if (area.kind === "workspace") return visible.length
  } else {
    const headId = area.kind === "workflow" ? visible.find((id) => at(id).kind === "workflows") : area.workspace
    const last = headId === undefined ? -1 : groups.lastIndexOf(headId)
    if (last !== -1 && belongsTo(area, at(headId as string))) return last + 1
  }
  const firstWorkspace = visible.findIndex((id) => at(id).kind === "workspace")
  return firstWorkspace === -1 ? visible.length : firstWorkspace
}

export const isPinned = (state: PinboardState, id: string) => state.entries.includes(id)

/** Add an area to the bar, where it belongs. A no-op for a fixed or already pinned one. */
export function pinArea(state: PinboardState, id: string, areas: readonly PinArea[]): PinboardState {
  const byId = indexAreas(areas)
  const area = byId.get(id)
  if (!area || area.isFixed || state.entries.includes(id)) return state
  const visible = visibleEntries(state.entries, byId)
  const index = insertIndex(visible, area, byId)
  const next = [...visible.slice(0, index), id, ...visible.slice(index)]
  return { ...state, entries: mergeHidden(state.entries, next, byId) }
}

/** Remove one entry. A head leaves its group behind: the entries stay, outside a group. */
export function unpinArea(state: PinboardState, id: string): PinboardState {
  if (!state.entries.includes(id)) return state
  return {
    ...state,
    entries: state.entries.filter((entry) => entry !== id),
    folded: state.folded.filter((entry) => entry !== id),
  }
}

/** The rows that move with `id`: a head takes its group, anything else moves alone. */
function blockOf(visible: readonly string[], id: string, byId: ById): string[] {
  const area = byId.get(id)
  if (!area || !isHeadKind(area)) return [id]
  const groups = groupsOf(visible, byId)
  return visible.filter((_, index) => groups[index] === id)
}

/**
 * Insert `block` into `rest` at `index`, first sliding the index out of any
 * group the block cannot be part of — a head, or an entry of another
 * workspace, dropped between a head and its entries would cut that group in
 * two. `direction` is which way to slide.
 */
function place(
  rest: readonly string[],
  block: readonly string[],
  index: number,
  direction: 1 | -1,
  byId: ById,
): string[] {
  const groups = groupsOf(rest, byId)
  const mover = byId.get(block[0]) as PinArea
  let at = Math.max(0, Math.min(rest.length, index))
  const splitsGroup = (position: number) => {
    if (position <= 0 || position >= rest.length) return false
    const below = groups[position]
    // The row below is a *member* (not a head) of a group: we are inside it.
    if (below === null || below === rest[position]) return false
    return !(block.length === 1 && belongsTo(mover, byId.get(below) as PinArea))
  }
  while (splitsGroup(at)) at += direction
  return [...rest.slice(0, at), ...block, ...rest.slice(at)]
}

/** Move an entry one step up or down. A head moves its whole group. */
export function moveArea(
  state: PinboardState,
  id: string,
  direction: 1 | -1,
  areas: readonly PinArea[],
): PinboardState {
  const byId = indexAreas(areas)
  const visible = visibleEntries(state.entries, byId)
  const block = blockOf(visible, id, byId)
  const start = visible.indexOf(block[0])
  if (start === -1) return state
  if (direction === -1 && start === 0) return state
  if (direction === 1 && start + block.length >= visible.length) return state
  const rest = visible.filter((entry) => !block.includes(entry))
  const next = place(rest, block, start + direction, direction, byId)
  return { ...state, entries: mergeHidden(state.entries, next, byId) }
}

/** Drop an entry before or after another one. A head brings its group. */
export function reorderArea(
  state: PinboardState,
  id: string,
  target: string,
  position: "before" | "after",
  areas: readonly PinArea[],
): PinboardState {
  const byId = indexAreas(areas)
  const visible = visibleEntries(state.entries, byId)
  const block = blockOf(visible, id, byId)
  if (!visible.includes(id) || block.includes(target)) return state
  const rest = visible.filter((entry) => !block.includes(entry))
  const targetIndex = rest.indexOf(target)
  if (targetIndex === -1) return state
  const index = position === "before" ? targetIndex : targetIndex + 1
  const next = place(rest, block, index, 1, byId)
  return { ...state, entries: mergeHidden(state.entries, next, byId) }
}

export function toggleFold(state: PinboardState, id: string): PinboardState {
  const folded = state.folded.includes(id)
    ? state.folded.filter((entry) => entry !== id)
    : [...state.folded, id]
  return { ...state, folded }
}

/** Set the user's own hue for a workspace; the workspace's default clears the override. */
export function setWorkspaceHue(
  state: PinboardState,
  workspace: PinArea,
  hue: PinHue,
): PinboardState {
  const hues = { ...state.hues }
  if (hue === workspace.hue) delete hues[workspace.id]
  else hues[workspace.id] = hue
  return { ...state, hues }
}

/** A width from a drag or a key: clamps, and snaps to the icon rail below the threshold. */
export function resizePinboard(state: PinboardState, width: number): PinboardState {
  if (width < PINBOARD_WIDTH.collapseBelow) return { ...state, isCollapsed: true }
  const clamped = Math.round(Math.max(PINBOARD_WIDTH.min, Math.min(PINBOARD_WIDTH.max, width)))
  return {
    ...state,
    isCollapsed: false,
    width: clamped === PINBOARD_WIDTH.default ? null : clamped,
  }
}

/** Drop every id the catalogue no longer has. For when hidden must mean gone. */
export function prunePinboard(state: PinboardState, areas: readonly PinArea[]): PinboardState {
  const byId = indexAreas(areas)
  return {
    ...state,
    entries: state.entries.filter((id) => byId.has(id)),
    folded: state.folded.filter((id) => byId.has(id)),
    hues: Object.fromEntries(Object.entries(state.hues).filter(([id]) => byId.has(id))),
  }
}

/** Hues are drawn only when there is more than one workspace to tell apart. */
export const hasSeveralWorkspaces = (areas: readonly PinArea[]) =>
  areas.filter((area) => area.kind === "workspace").length > 1

/** The workspace an area belongs to — itself, for a workspace. */
export function workspaceOf(area: PinArea, byId: ById): PinArea | null {
  if (area.kind === "workspace") return area
  return (area.workspace && byId.get(area.workspace)) || null
}

/**
 * A workspace's hue for this user: her override, else the workspace's default,
 * else the next hue in order by the workspace's position in the catalogue —
 * assigned in order and never cycled past the seventh, which stays rose.
 */
export function hueOf(
  workspace: PinArea,
  state: PinboardState,
  areas: readonly PinArea[],
): PinHue {
  const own = state.hues[workspace.id]
  if (own) return own
  if (workspace.hue) return workspace.hue
  const index = areas.filter((area) => area.kind === "workspace").indexOf(workspace)
  return pinHues[Math.min(Math.max(index, 0), pinHues.length - 1)]
}

/**
 * What a screen reader hears. Two workspaces can each have "invoices"; the
 * workspace is part of the name, and so is what is waiting there.
 */
export function accessibleName(area: PinArea, workspace: PinArea | null): string {
  const parts = [area.label]
  if (workspace && workspace.id !== area.id) parts.push(workspace.label)
  if (area.count && area.countLabel) parts.push(area.countLabel)
  return parts.join(", ")
}

/**
 * The bar, row by row. `currentId` is the open page: if it is pinned its row
 * is `isCurrent`; if it is not, it is inserted as a ghost row at the position
 * `insertIndex` would pin it to. A ghost is never hidden by a fold — it is the
 * answer to "where am I".
 */
export function resolveRows(
  state: PinboardState,
  areas: readonly PinArea[],
  currentId?: string | null,
): PinRow[] {
  const byId = indexAreas(areas)
  const visible = visibleEntries(state.entries, byId)
  const current = currentId ? byId.get(currentId) : undefined
  const ghost = current && !current.isFixed && !visible.includes(current.id) ? current : null
  const ordered = ghost
    ? (() => {
        const index = insertIndex(visible, ghost, byId)
        return [...visible.slice(0, index), ghost.id, ...visible.slice(index)]
      })()
    : visible
  const groups = groupsOf(ordered, byId)
  const colourful = hasSeveralWorkspaces(areas)

  const rows = ordered.map((id, index): PinRow => {
    const area = byId.get(id) as PinArea
    const workspace = workspaceOf(area, byId)
    const group = groups[index]
    const isHead = group === id
    const isGhost = ghost?.id === id
    return {
      area,
      isHead,
      isMember: group !== null && !isHead,
      group,
      workspace,
      hue: colourful && workspace ? hueOf(workspace, state, areas) : null,
      isGhost,
      isCurrent: currentId === id,
      isFolded: isHead && state.folded.includes(id),
      hiddenCount: 0,
      hidesCurrent: false,
      isHidden: false,
    }
  })

  for (const head of rows) {
    if (!head.isFolded) continue
    for (const row of rows) {
      if (row.group !== head.area.id || row.isHead || row.isGhost) continue
      row.isHidden = true
      head.hiddenCount += 1
      if (row.isCurrent) head.hidesCurrent = true
    }
  }
  return rows
}

/** The fixed block under the directory entry: the home page. */
export const fixedAreas = (areas: readonly PinArea[]) => areas.filter((area) => area.isFixed)

/**
 * Open items in areas that are not in the bar. Unpinning must not hide that
 * something is waiting, so this is the number behind the signal on the
 * directory entry. Records are left out: a record's count is the record's.
 */
export function unpinnedOpenCount(state: PinboardState, areas: readonly PinArea[]): number {
  const pinned = new Set(state.entries)
  let total = 0
  for (const area of areas) {
    if (area.isFixed || area.kind === "record" || pinned.has(area.id)) continue
    total += area.count ?? 0
  }
  return total
}

const fold = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

/**
 * One flat list across every kind of area. Every word of the query has to
 * occur somewhere in the area's label, its workspace's name, its group or its
 * keywords; a label that starts with the query comes first, then a word in the
 * label that does, then the rest — in catalogue order within each, so the
 * first result for a few typed letters is stable enough to press Enter on.
 */
export function searchAreas(areas: readonly PinArea[], query: string): PinArea[] {
  const needle = fold(query).trim()
  if (!needle) return []
  const words = needle.split(/\s+/)
  const byId = indexAreas(areas)
  const scored: { area: PinArea; score: number; index: number }[] = []
  areas.forEach((area, index) => {
    const label = fold(area.label)
    const workspace = workspaceOf(area, byId)
    const haystack = [
      label,
      workspace && workspace.id !== area.id ? fold(workspace.label) : "",
      area.group ? fold(area.group) : "",
      ...(area.keywords ?? []).map(fold),
    ].join(" ")
    if (!words.every((word) => haystack.includes(word))) return
    const score = label.startsWith(needle)
      ? 0
      : label.split(/\s+/).some((word) => word.startsWith(words[0]))
        ? 1
        : 2
    scored.push({ area, score, index })
  })
  return scored.sort((a, b) => a.score - b.score || a.index - b.index).map((entry) => entry.area)
}

/** Areas under their `group` heading, headings in first-seen order. Ungrouped areas come first. */
export function groupAreas(areas: readonly PinArea[]): { heading: string | null; areas: PinArea[] }[] {
  const groups = new Map<string | null, PinArea[]>()
  for (const area of areas) {
    const key = area.group ?? null
    groups.set(key, [...(groups.get(key) ?? []), area])
  }
  const entries = [...groups.entries()].map(([heading, list]) => ({ heading, areas: list }))
  return entries.sort((a, b) => Number(a.heading !== null) - Number(b.heading !== null))
}
