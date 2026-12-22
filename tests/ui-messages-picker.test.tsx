/**
 * The pickers, the colour family, the form-side Conform variants and the commit
 * graph say nothing an app cannot replace.
 *
 * The same pseudo-locale check as `ui-messages.test.tsx` — every message is its
 * own key in guillemets, the fixtures are Greek, and any Latin letter left on
 * screen is English the app could not reach. Each scenario draws the text it is
 * about first: a list is opened, a load is held in flight, a required field is
 * left empty.
 */
import { afterEach, describe, expect, test } from "bun:test"
import { useForm } from "@conform-to/react"
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AsyncMultipleSelect } from "../src/components/async-multiple-select"
import { AsyncSelect, type AsyncSelectLoadParams } from "../src/components/async-select"
import { ColorField } from "../src/components/color-field"
import { ColorPicker, EyeDropper } from "../src/components/color-picker"
import { CommitGraph } from "../src/components/commit-graph"
import { ConformColorField } from "../src/components/conform-color-field"
import { ConformColorPicker } from "../src/components/conform-color-picker"
import { ConformColorSwatchPicker } from "../src/components/conform-color-swatch-picker"
import { ConformFileTrigger } from "../src/components/conform-file-trigger"
import { ConformStoragePicker } from "../src/components/conform-storage-picker"
import {
  MultipleSelect,
  MultipleSelectContent,
  MultipleSelectItem,
} from "../src/components/multiple-select"
import { TagField } from "../src/components/tag-field"
import { byKey, englishOnScreen, expectNoEnglish, Localized } from "./ui-messages-harness"

afterEach(() => {
  cleanup()
  window.EyeDropper = undefined
})

const ΠΟΛΕΙΣ = [
  { id: "αθ", name: "Αθήνα" },
  { id: "θεσ", name: "Θεσσαλονίκη" },
  { id: "πατ", name: "Πάτρα" },
]

/** A source whose every answer waits until the test lets it through. */
function heldSource(items: typeof ΠΟΛΕΙΣ) {
  const pending: (() => void)[] = []
  return {
    release: async () => {
      await act(async () => {
        for (const resolve of pending.splice(0)) resolve()
      })
    },
    load: (params: AsyncSelectLoadParams) =>
      new Promise<{ items: typeof ΠΟΛΕΙΣ }>((resolve) => {
        pending.push(() =>
          resolve({ items: items.filter((item) => item.name.includes(params.search)) }),
        )
      }),
  }
}

/** The Conform colour, storage and file variants in one form, none given a label. */
function UnlabelledConformVariantsForm() {
  const [form, fields] = useForm<{
    χρώμα: string
    επιλογή: string
    παλέτα: string[]
    χώρος: string[]
    αρχεία: File[]
  }>({ defaultValue: { χώρος: ["128GB", "1TB"] } })
  return (
    <form id={form.id} onSubmit={form.onSubmit} noValidate>
      <ConformColorField field={fields.χρώμα} />
      <ConformColorPicker field={fields.επιλογή} />
      <ConformColorSwatchPicker
        field={fields.παλέτα}
        colors={[
          { key: "μαύρο", hex: "#1a1a1a" },
          { key: "κόκκινο", hex: "#ef4444" },
        ]}
      />
      <ConformStoragePicker field={fields.χώρος} />
      <ConformFileTrigger field={fields.αρχεία} hasDropZone />
    </form>
  )
}

describe("UiMessages: no English left in the pickers and form variants", () => {
  test("AsyncSelect — placeholder, its own name, loading, no results, clear", async () => {
    const user = userEvent.setup()
    const source = heldSource([])
    const { unmount } = render(
      <Localized>
        <AsyncSelect load={source.load} searchDelay={0} />
      </Localized>,
    )
    const input = screen.getByRole("combobox", { name: byKey("select.selectAnItem") })
    expect(input.getAttribute("placeholder")).toMatch(byKey("select.placeholder"))
    await user.click(input)
    expect(screen.getByText(byKey("select.loading"))).toBeTruthy()
    expectNoEnglish("loading")
    await source.release()
    expect(screen.getByText(byKey("select.noResults"))).toBeTruthy()
    expectNoEnglish("no results")
    unmount()

    render(
      <Localized>
        <AsyncSelect load={async () => ({ items: ΠΟΛΕΙΣ })} defaultValue={ΠΟΛΕΙΣ[0]} />
      </Localized>,
    )
    expect(screen.getByRole("button", { name: byKey("select.clearSelection") })).toBeTruthy()
    expectNoEnglish("selection with its clear button")
  })

  test("AsyncMultipleSelect — chips, loading, options list", async () => {
    const user = userEvent.setup()
    const source = heldSource(ΠΟΛΕΙΣ)
    render(
      <Localized>
        <AsyncMultipleSelect aria-label="Πόλεις" load={source.load} defaultValue={[ΠΟΛΕΙΣ[0]]} />
      </Localized>,
    )
    expect(screen.getByRole("button", { name: byKey("select.removeItem") })).toBeTruthy()
    expectNoEnglish("chips")
    await user.click(screen.getByRole("combobox"))
    expect(screen.getByText(byKey("select.loading"))).toBeTruthy()
    expectNoEnglish("loading")
    await source.release()
    await waitFor(() => expect(screen.getAllByRole("option").length).toBe(3))
    expectNoEnglish("options")
  })

  test("MultipleSelect — placeholder, the list's own name, no results", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <MultipleSelect>
          <MultipleSelectContent items={ΠΟΛΕΙΣ}>
            {(item) => <MultipleSelectItem>{item.name}</MultipleSelectItem>}
          </MultipleSelectContent>
        </MultipleSelect>
      </Localized>,
    )
    const input = screen.getByRole("combobox")
    expect(input.getAttribute("placeholder")).toMatch(byKey("select.placeholder"))
    await user.click(input)
    expect(screen.getByRole("listbox", { name: byKey("select.options") })).toBeTruthy()
    expectNoEnglish("open list")
    await user.type(input, "Ωμέγα")
    expect(screen.getByText(byKey("select.noResults"))).toBeTruthy()
    expectNoEnglish("no results")
  })

  test("TagField — the tag group, a tag's remove button, the required error", () => {
    const { unmount } = render(
      <Localized>
        <TagField label="Ετικέτες" defaultValue={["άλφα", "βήτα"]} />
      </Localized>,
    )
    expect(screen.getByRole("grid", { name: byKey("tagField.selectedTags") })).toBeTruthy()
    expect(screen.getAllByRole("button", { name: byKey("tagField.removeTag") }).length).toBe(2)
    expectNoEnglish("tags")
    unmount()

    render(
      <Localized>
        <TagField label="Ετικέτες" isRequired />
      </Localized>,
    )
    act(() => {
      fireEvent.blur(screen.getByRole("textbox"))
    })
    expect(screen.getByText(byKey("tagField.required"))).toBeTruthy()
    expectNoEnglish("required error")
  })

  test("ColorPicker and ColorField — the eyedropper, with and without the API, and the field's name", () => {
    const { unmount } = render(
      <Localized>
        <ColorPicker defaultValue="#14B8A6">
          <EyeDropper />
        </ColorPicker>
        <ColorField defaultValue="#14B8A6" />
      </Localized>,
    )
    expect(screen.getByText(byKey("colorPicker.eyeDropperUnsupported"))).toBeTruthy()
    expect(screen.getByRole("textbox", { name: byKey("colorPicker.colorField") })).toBeTruthy()
    expectNoEnglish("no EyeDropper API")
    unmount()

    window.EyeDropper = class {
      open() {
        return Promise.resolve({ sRGBHex: "#000000" })
      }
    }
    render(
      <Localized>
        <ColorPicker defaultValue="#14B8A6">
          <EyeDropper />
        </ColorPicker>
      </Localized>,
    )
    expect(screen.getByRole("button", { name: byKey("colorPicker.eyeDropper") })).toBeTruthy()
    expectNoEnglish("EyeDropper button")
  })

  test("the Conform colour, storage and file variants, with no label of their own", async () => {
    const user = userEvent.setup()
    render(
      <Localized>
        <UnlabelledConformVariantsForm />
      </Localized>,
    )
    expect(screen.getByText(byKey("colorPicker.selectColor"))).toBeTruthy()
    expect(screen.getByRole("listbox", { name: byKey("colorPicker.colors") })).toBeTruthy()
    expect(document.querySelector("fieldset")?.getAttribute("aria-label")).toMatch(byKey("storagePicker.label"))
    expect(screen.getAllByText(byKey("storagePicker.gigabytes")).length).toBeGreaterThan(0)
    expect(screen.getAllByText(byKey("storagePicker.terabytes")).length).toBeGreaterThan(0)
    expect(screen.getByText(byKey("fileTrigger.dropFilesHere"))).toBeTruthy()
    expectNoEnglish("closed")

    await user.click(screen.getByRole("button", { name: byKey("colorPicker.selectColor") }))
    expect(screen.getByRole("textbox", { name: byKey("colorPicker.hexColor") })).toBeTruthy()
    // The one Latin letter left is react-aria's own Greek: `ColorArea`'s role
    // description is "Ρυθμιστικό 2D", a two-dimensional slider. It is the
    // translation, not English that slipped through, so it is named here
    // rather than excused by loosening the check.
    expect({ step: "colour picker popover", english: englishOnScreen() }).toEqual({
      step: "colour picker popover",
      english: ["Ρυθμιστικό 2D"],
    })
  })

  test("CommitGraph — its name, the empty state, load more and loading", () => {
    const { rerender } = render(
      <Localized>
        <CommitGraph commits={[]} onLoadMore={() => {}} />
      </Localized>,
    )
    expect(screen.getByRole("grid", { name: byKey("commitGraph.label") })).toBeTruthy()
    expect(screen.getByText(byKey("commitGraph.empty"))).toBeTruthy()
    expect(screen.getByText(byKey("commitGraph.loadOlder"))).toBeTruthy()
    expectNoEnglish("empty, with load more")
    rerender(
      <Localized>
        <CommitGraph commits={[]} onLoadMore={() => {}} isLoadingMore />
      </Localized>,
    )
    expect(screen.getByText(byKey("commitGraph.loading"))).toBeTruthy()
    expectNoEnglish("loading more")
  })
})
