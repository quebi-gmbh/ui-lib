/**
 * Every text the library draws comes from `UiMessages`, and an app can replace
 * all of it from one provider.
 *
 * The check is a pseudo-locale rather than a translation: every message is
 * replaced by its own key in guillemets — `«table.showing»` — and the fixtures
 * speak Greek, under a Greek `I18nProvider` so react-aria's own strings (the
 * dismiss buttons, the select-all checkbox) are Greek too. After the markers
 * are stripped, any Latin letter still on screen is English the app could not
 * reach: a text node, an `aria-label`, a placeholder. The assertion prints the
 * offending strings, which is what makes a regression a one-line fix.
 *
 * A component is not covered by being mounted; the text has to be *drawn*. So
 * each scenario opens what hides text — menus, popovers, the filter sheet, a
 * pager's error — and the page is read after each step.
 *
 * The second half pins the documentation to the code: a component that reads
 * a namespace has to declare it in its meta, or the page that lists its keys
 * would leave some out.
 */
import { afterEach, describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactNode } from "react"
import { I18nProvider } from "react-aria-components"
import { DataTable } from "../src/components/data-table"
import { FileTrigger } from "../src/components/file-trigger"
import { FilterBar } from "../src/components/filter-bar"
import { FilterBuilder } from "../src/components/filter-builder"
import { FilterRail, FilterRailSummary } from "../src/components/filter-rail"
import { NumberField, NumberInput } from "../src/components/number-field"
import {
  Pagination,
  PaginationFirst,
  PaginationJump,
  PaginationLast,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "../src/components/pagination"
import { SearchField, SearchInput } from "../src/components/search-field"
import { ServerTable } from "../src/components/server-table"
import { TableUnsavedBar } from "../src/components/table-controls"
import type { DataTableColumn, FilterCondition, FilterField } from "../src/lib/data-table"
import { emptyQuery } from "../src/lib/data-table"
import {
  defaultUiMessages,
  type UiMessages,
  type UiMessagesInput,
  UiMessagesProvider,
  resolveUiMessages,
} from "../src/lib/messages"
import { metaRegistry } from "../src/registry/meta"
import { messageDocs } from "../src/registry/messages-docs"

afterEach(cleanup)

/** Every message as its own key, and every function as its key plus its string arguments. */
function pseudoLocale(): UiMessagesInput {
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

const PSEUDO = pseudoLocale()

function Localized({ children }: { children: ReactNode }) {
  return (
    <I18nProvider locale="el-GR">
      <UiMessagesProvider messages={PSEUDO}>{children}</UiMessagesProvider>
    </I18nProvider>
  )
}

const LABELLED = ["aria-label", "placeholder", "title", "alt", "aria-roledescription"]

/** Every string a reader can see or hear, with the markers taken out, that still has English in it. */
function englishOnScreen(): string[] {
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

const expectNoEnglish = (step: string) => expect({ step, english: englishOnScreen() }).toEqual({ step, english: [] })

/** By the marker a message was replaced with — which is also how the test finds the control. */
const byKey = (key: string) => new RegExp(`«${key.replaceAll(".", "\\.")}»`)

interface Πωληση {
  id: string
  αριθμός: string
  κατάσταση: string
  ποσό: number
}

const ROWS: Πωληση[] = Array.from({ length: 6 }, (_, i) => ({
  id: String(i + 1),
  αριθμός: `ΠΑΡ-${100 + i}`,
  κατάσταση: ["Πληρωμένη", "Εκκρεμής"][i % 2],
  ποσό: 10 * (i + 1),
}))

const COLUMNS: DataTableColumn<Πωληση>[] = [
  { id: "αριθμός", header: "Αριθμός", accessorKey: "αριθμός", filterVariant: "text" },
  { id: "κατάσταση", header: "Κατάσταση", accessorKey: "κατάσταση", filterVariant: "enum" },
  { id: "ποσό", header: "Ποσό", accessorKey: "ποσό", filterVariant: "number", align: "end" },
]

const FIELDS: FilterField[] = [
  {
    id: "κατάσταση",
    label: "Κατάσταση",
    variant: "enum",
    options: [
      { value: "Πληρωμένη", count: 3 },
      { value: "Εκκρεμής", count: 3 },
      { value: "Ακυρωμένη", count: 0 },
    ],
  },
  { id: "ποσό", label: "Ποσό", variant: "number", bounds: [0, 100] },
  { id: "ημερομηνία", label: "Ημερομηνία", variant: "date" },
  { id: "ενεργή", label: "Ενεργή", variant: "boolean" },
  { id: "όνομα", label: "Όνομα", variant: "text" },
]

describe("UiMessages: no English left when every message is replaced", () => {
  test("DataTable — toolbar, header menus, filter popover, chips, pager, bulk bar", async () => {
    const user = userEvent.setup()
    const filters: FilterCondition[] = [
      { id: "f1", fieldId: "κατάσταση", operator: "isNot", value: ["Εκκρεμής"] },
    ]
    render(
      <Localized>
        <DataTable<Πωληση>
          aria-label="Πωλήσεις"
          columns={COLUMNS}
          data={ROWS}
          getRowId={(row) => row.id}
          defaultPageSize={2}
          enableGlobalSearch
          exportFilename="πωλησεις"
          onRefresh={() => {}}
          isRefreshing
          columnFilters={filters}
          onColumnFiltersChange={() => {}}
          enableFilterOperators
          filterPresets={[{ id: "π", label: "Πρόσφατες" }]}
          onApplyPreset={() => {}}
          onSavePreset={() => {}}
          selectionMode="multiple"
          renderDetail={(row) => row.αριθμός}
          rowActions={() => null}
        />
      </Localized>,
    )
    expectNoEnglish("first paint")

    await user.click(screen.getByRole("button", { name: byKey("table.densityValue") }))
    expect(screen.getByText(byKey("table.densityCompact"))).toBeTruthy()
    expectNoEnglish("density menu")
    await user.keyboard("{Escape}")

    await user.click(screen.getByRole("button", { name: byKey("table.chooseColumns") }))
    expect(screen.getByText(byKey("table.resetColumns"))).toBeTruthy()
    expectNoEnglish("column chooser")
    await user.keyboard("{Escape}")

    await user.click(screen.getByRole("button", { name: byKey("table.export") }))
    expect(screen.getByText(byKey("table.copySelection"))).toBeTruthy()
    expectNoEnglish("export menu")
    await user.keyboard("{Escape}")

    await user.click(screen.getAllByRole("button", { name: byKey("table.columnOptions") })[0])
    expect(screen.getByText(byKey("table.hideColumn"))).toBeTruthy()
    expectNoEnglish("column menu")
    await user.keyboard("{Escape}")

    await user.click(screen.getAllByRole("button", { name: byKey("table.filterColumn") })[1])
    expect(screen.getByText(byKey("filter.apply"))).toBeTruthy()
    expectNoEnglish("enum filter popover, with operators")
    await user.keyboard("{Escape}")

    await user.click(screen.getAllByRole("button", { name: byKey("table.filterColumn") })[2])
    expectNoEnglish("number filter popover")
    await user.keyboard("{Escape}")

    // The whole page selected is when the bar offers "all matching".
    const grid = screen.getByRole("grid")
    await user.click(within(grid).getAllByRole("checkbox")[0])
    expect(screen.getByText(byKey("table.clearSelection"))).toBeTruthy()
    expectNoEnglish("bulk bar")

    // A page number past the end is a field error, and the error is a message.
    const jump = screen.getByRole("textbox", { name: byKey("pagination.goToPage") })
    await user.clear(jump)
    await user.type(jump, "99")
    await user.click(screen.getByRole("button", { name: byKey("pagination.go") }))
    expect(screen.getByText(byKey("pagination.enterPageBetween"))).toBeTruthy()
    expectNoEnglish("page jump error")
  })

  test("DataTable — empty, no results, error", () => {
    const { rerender } = render(
      <Localized>
        <DataTable<Πωληση> aria-label="Πωλήσεις" columns={COLUMNS} data={[]} getRowId={(row) => row.id} />
      </Localized>,
    )
    expectNoEnglish("empty")
    rerender(
      <Localized>
        <DataTable<Πωληση>
          aria-label="Πωλήσεις"
          columns={COLUMNS}
          data={[]}
          getRowId={(row) => row.id}
          error="Σφάλμα"
          onRetry={() => {}}
        />
      </Localized>,
    )
    expect(screen.getByText(byKey("table.tryAgain"))).toBeTruthy()
    expectNoEnglish("error")
  })

  test("ServerTable — cursor pager, export, refresh", () => {
    render(
      <Localized>
        <ServerTable<Πωληση>
          aria-label="Πωλήσεις"
          columns={COLUMNS}
          rows={ROWS.slice(0, 2)}
          getRowId={(row) => row.id}
          query={{ ...emptyQuery, pageSize: 2 }}
          onQueryChange={() => {}}
          hasMore
          onRefresh={() => {}}
          onExport={() => {}}
        />
      </Localized>,
    )
    expectNoEnglish("server table")
  })

  test("TableUnsavedBar", () => {
    render(
      <Localized>
        <TableUnsavedBar count={3} onSave={() => {}} onDiscard={() => {}} />
      </Localized>,
    )
    expectNoEnglish("unsaved bar")
  })

  test("FilterBar — pills, every variant's panel, the add menu", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <FilterBar
          layout="bar"
          inlineLimit={4}
          fields={FIELDS}
          values={{ κατάσταση: ["Πληρωμένη"], ποσό: [10, 50] }}
          onChange={() => {}}
          onSearchOptions={() => {}}
        />
      </Localized>,
    )
    expectNoEnglish("bar")
    for (const label of ["Κατάσταση", "Ποσό", "Ημερομηνία", "Ενεργή"]) {
      await user.click(screen.getByRole("button", { name: new RegExp(`^${label}`) }))
      expectNoEnglish(`${label} panel`)
      await user.keyboard("{Escape}")
    }
    await user.click(screen.getByRole("button", { name: byKey("filter.addFilterLabel") }))
    expect(screen.getByRole("menu")).toBeTruthy()
    expectNoEnglish("add menu")
  })

  test("FilterBar — the sheet, its live panels and an inverted range", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <FilterBar
          layout="sheet"
          fields={FIELDS}
          values={{ κατάσταση: ["Πληρωμένη", "Εκκρεμής"], όνομα: "Α" }}
          onChange={() => {}}
          resultCount={4}
        />
      </Localized>,
    )
    expectNoEnglish("sheet trigger and chips")
    await user.click(screen.getByRole("button", { name: byKey("filter.filtersCount") }))
    expect(screen.getByText(byKey("filter.resetAll"))).toBeTruthy()
    expectNoEnglish("open sheet")
    const [from, to] = screen.getAllByRole("textbox", { name: /«filter\.(from|to)»/ })
    await user.type(from, "50")
    await user.type(to, "10")
    act(() => {
      fireEvent.blur(to)
    })
    expect(screen.getByText(byKey("filter.invertedNumberRange"))).toBeTruthy()
    expectNoEnglish("inverted range")
  })

  test("FilterRail and its summary", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <FilterRail
          fields={FIELDS.map((field) => (field.id === "ποσό" ? { ...field, bounds: undefined } : field))}
          values={{ ενεργή: "true", ημερομηνία: ["2026-05-01", "2026-04-01"] }}
          onChange={() => {}}
          optionLimit={1}
        />
        <FilterRailSummary fields={FIELDS} values={{ ενεργή: "true" }} onChange={() => {}} resultCount={4} totalCount={6} />
      </Localized>,
    )
    expectNoEnglish("rail")
    await user.click(screen.getByRole("button", { name: byKey("filter.showMore") }))
    expect(screen.getByText(byKey("filter.showFewer"))).toBeTruthy()
    expectNoEnglish("rail, expanded")
  })

  test("FilterBuilder", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <FilterBuilder
          fields={FIELDS}
          conditions={[
            { id: "a", fieldId: "κατάσταση", operator: "is", value: ["Πληρωμένη"] },
            { id: "b", fieldId: "όνομα", operator: "contains", value: "" },
          ]}
          onChange={() => {}}
          resultCount={1}
        />
      </Localized>,
    )
    expectNoEnglish("builder")
    await user.click(screen.getAllByRole("button", { name: byKey("filter.field") })[0])
    await user.keyboard("{Escape}")
    await user.click(screen.getAllByRole("button", { name: byKey("filter.operator") })[1])
    expect(screen.getAllByText(byKey("filter.operators.doesNotContain")).length).toBeGreaterThan(0)
    expectNoEnglish("operator list")
  })

  test("Pagination, FileTrigger, NumberField, SearchField", () => {
    render(
      <Localized>
        <Pagination>
          <PaginationList>
            <PaginationFirst />
            <PaginationPrevious />
            <PaginationNext />
            <PaginationLast />
          </PaginationList>
          <PaginationJump pageCount={5} onJump={() => {}} />
        </Pagination>
        <FileTrigger />
        <FileTrigger allowsMultiple />
        <FileTrigger acceptDirectory />
        <NumberField aria-label="Ποσότητα">
          <NumberInput />
        </NumberField>
        <SearchField>
          <SearchInput />
        </SearchField>
      </Localized>,
    )
    expectNoEnglish("small components")
  })
})

describe("UiMessagesProvider", () => {
  test("a partial catalogue leaves the rest English, and nested providers layer", () => {
    render(
      <UiMessagesProvider messages={{ pagination: { next: "Weiter" } }}>
        <UiMessagesProvider messages={{ pagination: { previous: "Zurück" } }}>
          <Pagination>
            <PaginationList>
              <PaginationPrevious />
              <PaginationNext />
              <PaginationLast />
            </PaginationList>
          </Pagination>
        </UiMessagesProvider>
      </UiMessagesProvider>,
    )
    expect(screen.getByLabelText("Weiter")).toBeTruthy()
    expect(screen.getByLabelText("Zurück")).toBeTruthy()
    expect(screen.getByLabelText("Last page")).toBeTruthy()
  })

  test("resolveUiMessages merges at every depth and ignores undefined", () => {
    const resolved = resolveUiMessages({
      filter: { operators: { isNot: "ist nicht" }, apply: undefined },
    })
    expect(resolved.filter.operators.isNot).toBe("ist nicht")
    expect(resolved.filter.operators.is).toBe("is")
    expect(resolved.filter.apply).toBe("Apply")
  })
})

describe("the documented namespaces are the ones read", () => {
  const namespaces = Object.keys(defaultUiMessages) as (keyof UiMessages)[]

  test("a component that reads a namespace declares it in its meta", () => {
    const missing: string[] = []
    for (const meta of metaRegistry) {
      const source = readFileSync(join(import.meta.dir, "../src/components", `${meta.slug}.tsx`), "utf8")
      for (const namespace of namespaces) {
        if (source.includes(`useUiMessages("${namespace}")`) && !meta.messages?.includes(namespace)) {
          missing.push(`${meta.slug} reads ${namespace}`)
        }
      }
    }
    expect(missing).toEqual([])
  })

  test("every message has a row, and a function's row shows its arguments", () => {
    const rows = messageDocs(namespaces)
    expect(rows.find((row) => row.key === "table.showing")).toEqual({
      key: "table.showing",
      args: ["from", "to", "total"],
      english: "Showing {from}–{to} of {total}",
    })
    expect(rows.find((row) => row.key === "filter.operators.isNot")?.english).toBe("is not")
    // Nothing in the catalogue is skipped by the walk.
    const leaves = (value: unknown): number =>
      typeof value === "object" && value !== null
        ? Object.values(value).reduce<number>((sum, inner) => sum + leaves(inner), 0)
        : 1
    expect(rows.length).toBe(leaves(defaultUiMessages))
  })
})
