/**
 * Input: a hidden input is a value, not a control.
 *
 * Every visible Input sits in a `<span data-slot="control">` that is
 * `display: block` — the frame the field stack and `FieldRow` place. A hidden
 * input wrapped in one was an empty block of its own, so in a `grid gap-*`
 * form each hidden value added a row and the gap above it (task #256).
 */
import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { Input } from "../../src/components/input"

test('type="hidden" renders the bare input, with no wrapper', () => {
  const { container } = render(<Input type="hidden" name="id" value="42" readOnly />)
  expect(container.children).toHaveLength(1)
  const input = container.firstElementChild
  expect(input?.tagName).toBe("INPUT")
  expect(input?.getAttribute("type")).toBe("hidden")
  expect(input?.getAttribute("name")).toBe("id")
  expect(container.querySelector("[data-slot=control]")).toBeNull()
})

test("every other type keeps its control frame", () => {
  const { container } = render(<Input name="q" />)
  const wrapper = container.firstElementChild
  expect(wrapper?.getAttribute("data-slot")).toBe("control")
  expect(wrapper?.querySelector("input")).not.toBeNull()
})
