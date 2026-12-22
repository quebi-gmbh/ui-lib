import { useState } from "react"
import { Description, FieldError, Label } from "@/components/field"
import { Radio, RadioGroup, RadioLabel } from "@/components/radio"
import type { ComponentExample } from "./types"

const controlledOptions = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B" },
]

export const radioExamples: ComponentExample[] = [
  {
    title: "Default",
    description: "A basic radio group with several options.",
    render: () => (
      <RadioGroup defaultValue="standard" aria-label="Shipping">
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
        <Radio value="overnight">Overnight</Radio>
      </RadioGroup>
    ),
  },
  {
    title: "With descriptions",
    description:
      "Each option pairs a RadioLabel with a muted Description; the label turns medium so the two read as a title and its gloss.",
    render: () => (
      <RadioGroup defaultValue="pro" aria-label="Plan">
        <Radio value="free">
          <RadioLabel>Free</RadioLabel>
          <Description>For individuals getting started.</Description>
        </Radio>
        <Radio value="pro">
          <RadioLabel>Pro</RadioLabel>
          <Description>For teams that need more power.</Description>
        </Radio>
        <Radio value="enterprise">
          <RadioLabel>Enterprise</RadioLabel>
          <Description>Advanced controls and support.</Description>
        </Radio>
      </RadioGroup>
    ),
  },
  {
    title: "Invalid",
    description:
      "An invalid group edges every circle in red and shows its FieldError under the options.",
    render: () => (
      <RadioGroup isInvalid>
        <Label>Agreement</Label>
        <Radio value="yes">Yes</Radio>
        <Radio value="no">No</Radio>
        <FieldError>Choose one to continue.</FieldError>
      </RadioGroup>
    ),
  },
  {
    title: "Disabled",
    description: "Disable a single option, or the whole group.",
    render: () => (
      <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
        <RadioGroup defaultValue="standard">
          <Label>One option</Label>
          <Radio value="standard">Standard</Radio>
          <Radio value="express" isDisabled>
            Express (sold out)
          </Radio>
          <Radio value="overnight">Overnight</Radio>
        </RadioGroup>
        <RadioGroup defaultValue="standard" isDisabled>
          <Label>The whole group</Label>
          <Radio value="standard">Standard</Radio>
          <Radio value="express">Express</Radio>
          <Radio value="overnight">Overnight</Radio>
        </RadioGroup>
      </div>
    ),
  },
  {
    title: "Controlled",
    description:
      "value and onChange hand you the selected option's value; show the person its label, not the key.",
    render: () => {
      const ControlledExample = () => {
        const [value, setValue] = useState<string | null>("a")
        const selected = controlledOptions.find((option) => option.value === value)
        return (
          <div className="flex flex-col items-start gap-3">
            <RadioGroup value={value} onChange={setValue} aria-label="Controlled">
              {controlledOptions.map((option) => (
                <Radio key={option.value} value={option.value}>
                  {option.label}
                </Radio>
              ))}
            </RadioGroup>
            <p className="text-sm text-quebi-fg-muted">Selected: {selected?.label ?? "none"}</p>
          </div>
        )
      }
      return <ControlledExample />
    },
  },
]
