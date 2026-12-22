import { useState } from "react"
import {
  AsyncMultipleSelect,
  type AsyncMultipleSelectLoadParams,
  type AsyncMultipleSelectOption,
} from "@/components/async-multiple-select"
import { Description, Label } from "@/components/field"
import type { ComponentExample } from "./types"

interface User extends AsyncMultipleSelectOption {
  id: string
  name: string
}

// A stand-in for a database of 200 users. In a real app this lives on the
// server and `load` hits an endpoint; here we filter + paginate in-memory
// behind an artificial delay to mimic network latency.
const ALL_USERS: User[] = Array.from({ length: 200 }, (_, i) => ({
  id: `user-${i + 1}`,
  name: `${["Ada", "Alan", "Grace", "Linus", "Margaret", "Dennis", "Barbara", "Ken"][i % 8]} ${
    ["Lovelace", "Turing", "Hopper", "Torvalds", "Hamilton", "Ritchie", "Liskov", "Thompson"][
      Math.floor(i / 8) % 8
    ]
  } #${i + 1}`,
}))

const PAGE_SIZE = 20

async function loadUsers({ search, cursor, signal }: AsyncMultipleSelectLoadParams) {
  // Simulate network latency; abort if a newer request supersedes this one.
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(t)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })

  const q = search.trim().toLowerCase()
  const matches = q ? ALL_USERS.filter((u) => u.name.toLowerCase().includes(q)) : ALL_USERS

  const start = cursor ? Number(cursor) : 0
  const page = matches.slice(start, start + PAGE_SIZE)
  const nextStart = start + PAGE_SIZE

  return {
    items: page,
    cursor: nextStart < matches.length ? String(nextStart) : undefined,
  }
}

export const asyncMultipleSelectExamples: ComponentExample[] = [
  {
    title: "Default",
    description:
      "Focus the control — or click anywhere in the box — to open the list; the first page loads from the source. Type to re-query live and scroll to load more. This is the same control Multiple Select draws; only the source of the options differs.",
    render: () => (
      <div className="w-full max-w-80">
        <AsyncMultipleSelect<User>
          aria-label="Users"
          placeholder="Select users"
          load={loadUsers}
        />
      </div>
    ),
  },
  {
    title: "With label & description",
    description:
      "Pair the control with field primitives and seed an initial selection. This is a hand-built combobox rather than a react-aria field, so the ids are yours: point the label at the input with `htmlFor` and the input at the hint with `aria-describedby`.",
    render: () => (
      <div className="w-full max-w-md space-y-1.5">
        <Label htmlFor="assignees">Assignees</Label>
        <AsyncMultipleSelect<User>
          id="assignees"
          aria-describedby="assignees-hint"
          placeholder="Select users"
          load={loadUsers}
          defaultValue={[ALL_USERS[0], ALL_USERS[3]]}
        />
        <Description id="assignees-hint">Options are fetched on demand as you search.</Description>
      </div>
    ),
  },
  {
    title: "Controlled",
    description: "Drive selection from state; the live selection is shown below.",
    render: () => {
      function Demo() {
        const [selected, setSelected] = useState<User[]>([ALL_USERS[1]])
        return (
          <div className="w-full max-w-80 space-y-3">
            <AsyncMultipleSelect<User>
              aria-label="Users"
              placeholder="Select users"
              load={loadUsers}
              value={selected}
              onChange={setSelected}
            />
            <p className="text-quebi-fg-muted text-sm">
              Selected: {selected.length ? selected.map((u) => u.name).join(", ") : "none"}
            </p>
          </div>
        )
      }
      return <Demo />
    },
  },
  {
    title: "Disabled",
    description: "The whole control can be disabled.",
    render: () => (
      <div className="w-full max-w-80">
        <AsyncMultipleSelect<User>
          aria-label="Users"
          placeholder="Select users"
          load={loadUsers}
          defaultValue={[ALL_USERS[2]]}
          isDisabled
        />
      </div>
    ),
  },
]
