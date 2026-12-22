import { useState } from "react"
import type { Selection } from "react-aria-components"
import { Tag, TagGroup, TagList } from "@/components/tag-group"
import type { ComponentExample } from "./types"

export const tagGroupExamples: ComponentExample[] = [
  {
    title: "Default",
    description: "A simple set of static tags.",
    render: () => (
      <TagGroup aria-label="Technologies">
        <TagList>
          <Tag>React</Tag>
          <Tag>TypeScript</Tag>
          <Tag>Tailwind</Tag>
          <Tag>react-aria</Tag>
        </TagList>
      </TagGroup>
    ),
  },
  {
    title: "Colour",
    description:
      "color tints a tag with a data hue, for tags that name a category. A selected tag still takes the selected ground — selection is state, and state wins.",
    render: () => (
      <TagGroup aria-label="Teams" selectionMode="multiple" defaultSelectedKeys={["finance"]}>
        <TagList>
          <Tag id="design" color="blue">
            design
          </Tag>
          <Tag id="sales" color="orange">
            sales
          </Tag>
          <Tag id="finance" color="emerald">
            finance
          </Tag>
          <Tag id="support" color="amber">
            support
          </Tag>
          <Tag id="marketing" color="pink">
            marketing
          </Tag>
          <Tag id="research" color="violet">
            research
          </Tag>
          <Tag id="legal" color="rose">
            legal
          </Tag>
        </TagList>
      </TagGroup>
    ),
  },
  {
    title: "Selection",
    description: "Single-select tags; the active tag takes the selected tint.",
    render: () => (
      <TagGroup aria-label="Filter" selectionMode="single" defaultSelectedKeys={["all"]}>
        <TagList>
          <Tag id="all">all</Tag>
          <Tag id="active">active</Tag>
          <Tag id="archived">archived</Tag>
        </TagList>
      </TagGroup>
    ),
  },
  {
    title: "Removable",
    description: "Tags with a remove button, driven by controlled state.",
    render: () => {
      const RemovableExample = () => {
        const [items, setItems] = useState([
          { id: "design", name: "design" },
          { id: "eng", name: "engineering" },
          { id: "product", name: "product" },
        ])
        return (
          <TagGroup
            aria-label="Teams"
            onRemove={(keys) => setItems((prev) => prev.filter((i) => !keys.has(i.id)))}
          >
            <TagList items={items}>{(item) => <Tag>{item.name}</Tag>}</TagList>
          </TagGroup>
        )
      }
      return <RemovableExample />
    },
  },
  {
    title: "Multiple selection",
    description: "selectionMode=\"multiple\" with selectedKeys and onSelectionChange; any number of tags can be on.",
    render: () => {
      const MultiExample = () => {
        const [selected, setSelected] = useState<Selection>(new Set(["js"]))
        return (
          <TagGroup
            aria-label="Languages"
            selectionMode="multiple"
            selectedKeys={selected}
            onSelectionChange={setSelected}
          >
            <TagList>
              <Tag id="js">JavaScript</Tag>
              <Tag id="py">Python</Tag>
              <Tag id="go">Go</Tag>
              <Tag id="rs">Rust</Tag>
            </TagList>
          </TagGroup>
        )
      }
      return <MultiExample />
    },
  },
  {
    title: "Disabled",
    description: "disabledKeys fades a tag and takes it out of selection and focus.",
    render: () => (
      <TagGroup aria-label="Statuses" selectionMode="single" disabledKeys={["pending"]}>
        <TagList>
          <Tag id="ready">ready</Tag>
          <Tag id="pending">pending</Tag>
          <Tag id="done">done</Tag>
        </TagList>
      </TagGroup>
    ),
  },
]
