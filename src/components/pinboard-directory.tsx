"use client"

import { ArrowRight, Search } from "lucide-react"
import { type ComponentType, useEffect, useRef, useState } from "react"
import {
  Button as ButtonPrimitive,
  Dialog,
  Input,
  Modal,
  ModalOverlay,
  Radio,
  RadioGroup,
  TextField,
} from "react-aria-components"
import { Badge } from "@/components/badge"
import { useFormatNumber } from "@/components/formatted-number"
import { Kbd } from "@/components/keyboard"
import { Link } from "@/components/link"
import { PinAreaIcon, PinToggle, pinHueStyles, usePinboard } from "@/components/pinboard"
import { groupAreas, type PinArea, searchAreas, workspaceOf } from "@/lib/pinboard"
import { cn } from "@/lib/utils"

/**
 * Pinboard Directory — quebi design system
 *
 * The one window that contains everything, which is what lets the bar be
 * short. It opens from the bar's first entry and from ctrl/⌘ K, as a large
 * centred dialog with the search field already focused.
 *
 * With nothing typed it is the directory of the app: the user's own pages,
 * every workflow under its purpose, one workspace at a time behind a chip per
 * workspace, and the records she opened recently and often. Typing turns the
 * same field into search: one flat list across all of it, each row tagged
 * with its workspace or as a workflow, and `enter` opens the first — so a
 * workflow starts from a few letters. An app's parametrised quick actions
 * (`actions`, a function of the query) join the same list.
 *
 * Every row is two targets, and they are siblings rather than one inside the
 * other: the row opens the thing and closes the window, the pin at its right
 * adds it to the bar or takes it out. That is why this is a list of links and
 * not the Command Menu's menu — a menu item cannot hold a second control.
 * `arrow down` walks from the field into the rows and `arrow up` back.
 *
 * Counts are drawn here for every area, pinned or not, and an area nobody can
 * have pinned yet is tagged `new`. An area fixed in the bar shows no pin.
 */

export interface PinQuickAction {
  id: string
  label: string
  /** A second, quieter part: the parameter the action read out of the query. */
  description?: string
  icon?: ComponentType<{ className?: string }>
  href?: string
  onAction?: () => void
}

export interface PinboardDirectoryProps {
  /** Ids of the records opened most recently, newest first. */
  recent?: readonly string[]
  /** Ids of the records opened most often. */
  frequent?: readonly string[]
  /** Where the full list of records lives. */
  recordsHref?: string
  /** Quick actions for what is typed: "new appointment on friday". */
  actions?: (query: string) => PinQuickAction[]
  /** The key that opens the window with ctrl or ⌘. `null` binds nothing. */
  shortcut?: string | null
  className?: string
}

const ROW_LINK =
  "flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-(--q-radius-control) px-2.5 text-quebi-fg text-sm no-underline outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-0 focus-visible:ring-inset"
const ROW = "flex items-center gap-1 rounded-(--q-radius-control) hover:bg-quebi-raised"

const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-1 px-2.5 quebi-eyebrow">{children}</h3>
)

function DirectoryRow({
  area,
  showContext,
  isFirst,
  onOpen,
}: {
  area: PinArea
  /** In a flat result list a row has no section to say what it is, so it says it itself. */
  showContext?: boolean
  isFirst?: boolean
  onOpen: () => void
}) {
  const { byId, labels, nameOf, hueFor } = usePinboard()
  const workspace = workspaceOf(area, byId)
  const context =
    showContext && workspace && workspace.id !== area.id
      ? workspace.label
      : showContext && area.kind === "workflow"
        ? labels.workflow
        : null
  const hue = hueFor(area)
  return (
    <li data-slot="pinboard-directory-row" className={cn(ROW, isFirst && "bg-quebi-raised")}>
      <Link
        data-pin-link=""
        href={area.href}
        onPress={onOpen}
        aria-label={[nameOf(area), context === labels.workflow && context, area.isNew && labels.isNew]
          .filter(Boolean)
          .join(", ")}
        className={ROW_LINK}
      >
        <PinAreaIcon area={area} className="text-quebi-fg-muted" />
        <span className="truncate">{area.label}</span>
        {/* Spaces between label and badges: the row is flex, so they draw nothing, but the link's
            visible text must read as words for its name to contain it (WCAG 2.5.3). */}
        {context && " "}
        {context && (
          <Badge intent={context === labels.workflow ? "neutral" : (hue ?? "neutral")}>
            {context}
          </Badge>
        )}
        {area.isNew && " "}
        {area.isNew && <Badge intent="brand">{labels.isNew}</Badge>}
        <span className="flex-1" />
        {!!area.count && (
          <span aria-hidden="true" className="font-mono text-quebi-caption text-quebi-fg-subtle tabular-nums">
            {area.count}
          </span>
        )}
        {isFirst && <Kbd aria-hidden="true">↵</Kbd>}
      </Link>
      {area.isFixed ? <span className="size-8 shrink-0" /> : <PinToggle area={area.id} />}
    </li>
  )
}

function RowList({
  areas,
  onOpen,
  className,
}: {
  areas: readonly PinArea[]
  onOpen: () => void
  className?: string
}) {
  return (
    <ul className={cn("grid gap-x-4 gap-y-0.5 sm:grid-cols-2", className)}>
      {areas.map((area) => (
        <DirectoryRow key={area.id} area={area} onOpen={onOpen} />
      ))}
    </ul>
  )
}

/** A list under each `group` heading; the ungrouped rows lead without one. */
function GroupedRows({ areas, onOpen }: { areas: readonly PinArea[]; onOpen: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      {groupAreas(areas).map((group) => (
        <div key={group.heading ?? ""}>
          {group.heading && (
            <p className="mb-0.5 px-2.5 text-quebi-caption text-quebi-fg-subtle">{group.heading}</p>
          )}
          <RowList areas={group.areas} onOpen={onOpen} />
        </div>
      ))}
    </div>
  )
}

function DirectoryBody({
  recent = [],
  frequent = [],
  recordsHref,
  actions,
}: Omit<PinboardDirectoryProps, "shortcut" | "className">) {
  const { areas, byId, labels, currentId, hueFor, setDirectoryOpen } = usePinboard()
  const formatNumber = useFormatNumber()
  const [query, setQuery] = useState("")
  const workspaces = areas.filter((area) => area.kind === "workspace")
  const current = currentId ? byId.get(currentId) : undefined
  const [workspaceId, setWorkspaceId] = useState(
    () => (current && workspaceOf(current, byId)?.id) || workspaces[0]?.id,
  )
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const close = () => setDirectoryOpen(false)

  const isSearching = query.trim() !== ""
  const results = isSearching ? searchAreas(areas, query) : []
  const quick = isSearching ? (actions?.(query.trim()) ?? []) : []
  const records = (ids: readonly string[]) =>
    ids.flatMap((id) => {
      const area = byId.get(id)
      return area ? [area] : []
    })
  const workspace = workspaces.find((area) => area.id === workspaceId) ?? workspaces[0]

  const targets = () =>
    Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-pin-link]") ?? [])

  const onListKey = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const all = targets()
    const index = all.indexOf(event.target as HTMLElement)
    if (index === -1) return
    event.preventDefault()
    const next = all[index + (event.key === "ArrowDown" ? 1 : -1)]
    if (next) next.focus()
    else if (event.key === "ArrowUp") inputRef.current?.focus()
  }

  return (
    <>
      <TextField
        aria-label={labels.search}
        value={query}
        onChange={setQuery}
        autoFocus
        className="flex shrink-0 items-center px-4 py-1.5"
      >
        <Search aria-hidden="true" className="size-5 shrink-0 text-quebi-fg-muted" />
        <Input
          ref={inputRef}
          type="search"
          placeholder={labels.search}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault()
              targets()[0]?.focus()
            } else if (event.key === "Enter" && isSearching) {
              event.preventDefault()
              targets()[0]?.click()
            }
          }}
          className="w-full min-w-0 bg-transparent px-2.5 py-2 text-base text-quebi-fg placeholder-quebi-fg-subtle outline-hidden sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        <Kbd>{labels.escape}</Kbd>
      </TextField>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: arrow keys bubble here from the row links to move focus between them; the element itself is not a control. */}
      <div
        ref={listRef}
        onKeyDown={onListKey}
        className="quebi-scrollbar relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden border-quebi-hairline border-t p-2"
      >
        {isSearching ? (
          <>
            <p role="status" className="sr-only">
              {results.length + quick.length === 0
                ? labels.noResults
                : labels.enterOpens({
                    count: results.length + quick.length,
                    countText: formatNumber(results.length + quick.length),
                  })}
            </p>
            {results.length + quick.length === 0 ? (
              <p className="p-4 text-center text-quebi-fg-muted text-sm">{labels.noResults}</p>
            ) : (
              <ul className="flex flex-col gap-0.5">
                {results.map((area, index) => (
                  <DirectoryRow
                    key={area.id}
                    area={area}
                    showContext
                    isFirst={index === 0}
                    onOpen={close}
                  />
                ))}
                {quick.map((action, index) => {
                  const Icon = action.icon
                  const isFirst = results.length === 0 && index === 0
                  const content = (
                    <>
                      {Icon && <Icon aria-hidden="true" className="size-4 shrink-0 text-quebi-fg-muted" />}
                      <span className="truncate">{action.label}</span>
                      {action.description && (
                        <span className="truncate text-quebi-fg-muted">{action.description}</span>
                      )}
                      <span className="flex-1" />
                      {isFirst && <Kbd aria-hidden="true">↵</Kbd>}
                    </>
                  )
                  const press = () => {
                    action.onAction?.()
                    close()
                  }
                  return (
                    <li
                      key={action.id}
                      data-slot="pinboard-directory-action"
                      className={cn(ROW, "pr-9", isFirst && "bg-quebi-raised")}
                    >
                      {action.href ? (
                        <Link data-pin-link="" href={action.href} onPress={press} className={ROW_LINK}>
                          {content}
                        </Link>
                      ) : (
                        <ButtonPrimitive
                          data-pin-link=""
                          onPress={press}
                          className={cn(ROW_LINK, "cursor-pointer text-start")}
                        >
                          {content}
                        </ButtonPrimitive>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-6 py-2">
            <section>
              <SectionHeading>{labels.yourPages}</SectionHeading>
              <RowList areas={areas.filter((area) => area.kind === "page")} onOpen={close} />
            </section>

            {areas.some((area) => area.kind === "workflow" || area.kind === "workflows") && (
              <section>
                <SectionHeading>{labels.workflows}</SectionHeading>
                <GroupedRows
                  areas={areas.filter((area) => area.kind === "workflows" || area.kind === "workflow")}
                  onOpen={close}
                />
              </section>
            )}

            {workspace && (
              <section>
                <SectionHeading>{labels.workspaces}</SectionHeading>
                {workspaces.length > 1 && (
                  <RadioGroup
                    aria-label={labels.workspaces}
                    orientation="horizontal"
                    value={workspace.id}
                    onChange={setWorkspaceId}
                    className="mb-2 flex flex-wrap gap-1.5 px-2.5"
                  >
                    {workspaces.map((area) => {
                      const hue = hueFor(area)
                      const styles = hue ? pinHueStyles[hue] : null
                      return (
                        <Radio
                          key={area.id}
                          value={area.id}
                          className={cn(
                            "cursor-pointer rounded-full px-3 py-1 font-medium text-quebi-caption transition-colors duration-150",
                            "focus-visible:ring-2 focus-visible:ring-quebi-focus focus-visible:ring-offset-2 focus-visible:ring-offset-quebi-elevated",
                            area.id === workspace.id
                              ? (styles?.head ?? "bg-quebi-action text-quebi-on-action")
                              : (styles?.entry ?? "bg-quebi-raised text-quebi-fg"),
                          )}
                        >
                          {area.label}
                        </Radio>
                      )
                    })}
                  </RadioGroup>
                )}
                <GroupedRows
                  areas={[
                    workspace,
                    ...areas.filter(
                      (area) => area.kind === "workspace-page" && area.workspace === workspace.id,
                    ),
                  ]}
                  onOpen={close}
                />
              </section>
            )}

            {(recent.length > 0 || frequent.length > 0 || recordsHref) && (
              <section>
                <SectionHeading>{labels.records}</SectionHeading>
                <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                  {(
                    [
                      [labels.recent, records(recent)],
                      [labels.frequent, records(frequent)],
                    ] as const
                  ).map(
                    ([heading, list]) =>
                      list.length > 0 && (
                        <div key={heading}>
                          <p className="mb-0.5 px-2.5 text-quebi-caption text-quebi-fg-subtle">
                            {heading}
                          </p>
                          <RowList areas={list} onOpen={close} className="sm:grid-cols-1" />
                        </div>
                      ),
                  )}
                </div>
                {recordsHref && (
                  <Link
                    data-pin-link=""
                    href={recordsHref}
                    onPress={close}
                    className="mt-2 ml-2.5 inline-flex items-center gap-1.5 text-sm"
                  >
                    {labels.allRecords}
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export function PinboardDirectory({ shortcut = "k", className, ...props }: PinboardDirectoryProps) {
  const { isDirectoryOpen, setDirectoryOpen, labels } = usePinboard()

  useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== shortcut.toLowerCase()) return
      if (!(event.metaKey || event.ctrlKey)) return
      // ctrl K is the browser's own "focus the address bar" in some browsers.
      event.preventDefault()
      setDirectoryOpen(true)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [shortcut, setDirectoryOpen])

  return (
    <ModalOverlay
      isOpen={isDirectoryOpen}
      onOpenChange={setDirectoryOpen}
      isDismissable
      className={cn(
        "fixed inset-0 z-50 h-(--visual-viewport-height,100vh) w-screen overflow-clip bg-black/60 backdrop-blur-sm",
        // Hung from the top rather than centred: the list under the field changes
        // height with every keystroke, and a centred window would move the field.
        "grid items-end justify-items-center sm:items-start sm:px-6 sm:pt-[10vh]",
        "entering:fade-in entering:animate-in entering:duration-300 entering:ease-out",
        "exiting:fade-out exiting:animate-out exiting:ease-in",
      )}
    >
      <Modal
        className={cn(
          "flex max-h-[min(44rem,calc(var(--visual-viewport-height,100vh)*0.85))] w-full flex-col overflow-clip border border-quebi-hairline bg-quebi-elevated text-start text-quebi-fg shadow-quebi-float outline-none sm:max-w-3xl",
          "sm:rounded-(--q-radius-surface)",
          "entering:slide-in-from-bottom sm:entering:zoom-in-95 sm:entering:slide-in-from-bottom-0 entering:animate-in entering:duration-300 entering:ease-out",
          "exiting:slide-out-to-bottom sm:exiting:zoom-out-95 sm:exiting:slide-out-to-bottom-0 exiting:animate-out exiting:ease-in",
          className,
        )}
      >
        <Dialog
          aria-label={labels.allAreas}
          className="flex min-h-0 flex-1 flex-col overflow-clip outline-hidden"
        >
          <DirectoryBody {...props} />
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
