import { useState } from "react"
import { Description, FieldError, Label } from "@/components/field"
import { NumberField, NumberInput } from "@/components/number-field"
import type { ComponentExample } from "./types"

export const numberFieldExamples: ComponentExample[] = [
  {
    title: "Default",
    description: "Label, control with steppers, and a hint.",
    render: () => (
      <NumberField defaultValue={4} minValue={0} className="max-w-xs">
        <Label>Quantity</Label>
        <NumberInput />
        <Description>How many seats to add.</Description>
      </NumberField>
    ),
  },
  {
    title: "Prefix & suffix",
    description: "Addons attached to the edges read as one unified control.",
    render: () => (
      <div className="flex max-w-xs flex-col gap-6">
        <NumberField
          defaultValue={29.99}
          minValue={0}
          formatOptions={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
        >
          <Label>Monthly price</Label>
          <NumberInput prefix="£" />
          <Description>VAT inclusive.</Description>
        </NumberField>

        <NumberField defaultValue={50} minValue={0}>
          <Label>Data allowance</Label>
          <NumberInput suffix="GB" />
          <Description>Enter 0 for unlimited.</Description>
        </NumberField>
      </div>
    ),
  },
  {
    title: "Sizes",
    description:
      "xs, sm, and the default md — the same scale Input publishes, so xs (30px) and sm (38px) match Button's xs and sm. Narrow fields want hideStepper: the pair costs ~74px before a digit is drawn.",
    render: () => (
      <div className="flex max-w-xs flex-col gap-3">
        <NumberField defaultValue={1} minValue={0} aria-label="Extra small">
          <NumberInput size="xs" hideStepper />
        </NumberField>
        <NumberField defaultValue={2} minValue={0} aria-label="Small">
          <NumberInput size="sm" hideStepper />
        </NumberField>
        <NumberField defaultValue={3} minValue={0} aria-label="Medium">
          <NumberInput hideStepper />
        </NumberField>
      </div>
    ),
  },
  {
    title: "Stepper icons",
    description:
      "plus-minus is the default and reads as an amount; chevron and arrow draw the up / down pair a spinner conventionally uses, for a number that is a position on a scale. Icons only — all three are the same row, so the control is the same size either way.",
    render: () => (
      <div className="flex max-w-xs flex-col gap-6">
        <NumberField defaultValue={4} minValue={0}>
          <Label>Quantity</Label>
          <NumberInput />
          <Description>plus-minus — the default.</Description>
        </NumberField>

        <NumberField defaultValue={2} minValue={1}>
          <Label>Page</Label>
          <NumberInput stepper="chevron" />
          <Description>chevron.</Description>
        </NumberField>

        <NumberField defaultValue={3} minValue={1}>
          <Label>Priority</Label>
          <NumberInput stepper="arrow" />
          <Description>arrow.</Description>
        </NumberField>
      </div>
    ),
  },
  {
    title: "Without steppers",
    description: "Hide the increment / decrement buttons for free-form entry.",
    render: () => (
      <NumberField defaultValue={1024} minValue={0} className="max-w-xs">
        <Label>Port</Label>
        <NumberInput hideStepper />
      </NumberField>
    ),
  },
  {
    title: "Invalid",
    description:
      "Validation styling with an error message. A rule the field cannot enforce itself is isInvalid plus a FieldError — a minValue or maxValue is not one: the field clamps to it, so the value could never be out of range to complain about.",
    render: () => (
      <NumberField defaultValue={60} minValue={0} maxValue={100} isInvalid className="max-w-xs">
        <Label>Discount</Label>
        <NumberInput suffix="%" />
        <FieldError>A discount above 50% needs approval.</FieldError>
      </NumberField>
    ),
  },
  {
    title: "Disabled",
    description: "The label, control and steppers dim together and take no input.",
    render: () => (
      <NumberField defaultValue={3} isDisabled className="max-w-xs">
        <Label>Quantity</Label>
        <NumberInput />
      </NumberField>
    ),
  },
  {
    title: "Controlled",
    description: "value and onChange; the label reads the value back as you type or step.",
    render: () => {
      const ControlledExample = () => {
        const [value, setValue] = useState(8)
        return (
          <NumberField value={value} onChange={setValue} minValue={0} className="max-w-xs">
            <Label>Value is {Number.isNaN(value) ? "—" : value}</Label>
            <NumberInput />
          </NumberField>
        )
      }
      return <ControlledExample />
    },
  },
]
