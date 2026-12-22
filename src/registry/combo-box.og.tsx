import { ComboBox, ComboBoxContent, ComboBoxInput, ComboBoxItem } from "@/components/combo-box"
import { Label } from "@/components/field"
import { useFocusOnMount } from "./og-scene"
import type { OgScene } from "./types"

const FRUITS = [
  { id: "apple", name: "Apple" },
  { id: "apricot", name: "Apricot" },
  { id: "avocado", name: "Avocado" },
  { id: "banana", name: "Banana" },
  { id: "cherry", name: "Cherry" },
]

const QUERY = "Ap"

/**
 * Focused, filtered, open. A ComboBox that is none of those things is an Input
 * with a chevron, which is the one thing it should not be mistaken for.
 *
 * The list is filtered here rather than by the component because the scene
 * opens on focus, and a ComboBox opened on focus deliberately shows every item
 * — the reader has not typed yet. A photograph of the moment after typing "Ap"
 * shows what typing does, so the scene hands the list the items that query
 * leaves, the way an app that owns `items` would.
 */
const OpenFruitPicker = () => {
  const ref = useFocusOnMount<HTMLDivElement>()
  const matches = FRUITS.filter((fruit) => fruit.name.toLowerCase().startsWith(QUERY.toLowerCase()))

  return (
    <div ref={ref} className="w-72">
      <ComboBox aria-label="Fruit" defaultInputValue={QUERY}>
        <Label>Favorite fruit</Label>
        <ComboBoxInput placeholder="Search fruit…" />
        <ComboBoxContent items={matches}>
          {(item) => <ComboBoxItem id={item.id}>{item.name}</ComboBoxItem>}
        </ComboBoxContent>
      </ComboBox>
    </div>
  )
}

export const comboBoxOgScene: OgScene = {
  scale: 1.4,
  align: "top",
  render: () => <OpenFruitPicker />,
}
