import {
  Description,
  FieldError,
  FieldGroup,
  FieldRow,
  Fieldset,
  Label,
  Legend,
} from "@/components/field"
import { Input } from "@/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/select"
import { Textarea } from "@/components/textarea"
import { TextField } from "@/components/text-field"
import type { ComponentExample } from "./types"

const countries = [
  { id: "de", name: "Germany" },
  { id: "fr", name: "France" },
  { id: "nl", name: "Netherlands" },
]

export const fieldExamples: ComponentExample[] = [
  {
    title: "Label and description",
    description:
      "The label → control → hint stack. Field spaces the parts by what they are, so a field with no description and a field with no error still agree: 6px from the label to the control, 6px from the control to the hint, 4px where a description sits directly under the label. A react-aria field — TextField, Select, NumberField — already wears this stack, so its parts go straight inside it; wrap a control in Field only when it is not one.",
    render: () => (
      <TextField className="w-full max-w-72">
        <Label>Workspace name</Label>
        <Description>This is how your team will see it.</Description>
        <Input placeholder="Acme Inc." />
      </TextField>
    ),
  },
  {
    title: "Validation error",
    description: "FieldError renders the message in red when the field is invalid.",
    render: () => (
      <TextField className="w-full max-w-72" isInvalid defaultValue="not-an-email">
        <Label>Email</Label>
        <Input type="email" />
        <FieldError>Please enter a valid email address.</FieldError>
      </TextField>
    ),
  },
  {
    title: "Two fields on one row",
    description:
      "FieldRow puts fields side by side on one three-row grid — label, control, hint — so a textarea and a select share a label baseline and a hint baseline despite the difference in height. Below sm it is a plain stack; where subgrid is unsupported it falls back to an ordinary two-column grid.",
    render: () => (
      <FieldRow className="w-full max-w-2xl">
        <TextField>
          <Label>Notes</Label>
          <Textarea placeholder="Anything we should know?" />
          <Description>Markdown is fine.</Description>
        </TextField>
        <Select aria-label="Country" defaultSelectedKey="de">
          <Label>Country</Label>
          <SelectTrigger />
          <SelectContent items={countries}>
            {(item) => <SelectItem id={item.id}>{item.name}</SelectItem>}
          </SelectContent>
          <Description>Where the workspace is billed.</Description>
        </Select>
      </FieldRow>
    ),
  },
  {
    title: "The hint row is reserved",
    description:
      "The row's third track keeps the height of one line of hint text whether or not anything is in it, so the invalid field below fills space that was already there instead of pushing the rest of the form down. Reserving it is only affordable under the subgrid, where the row is already as tall as its tallest hint.",
    render: () => (
      <FieldRow className="w-full max-w-2xl">
        <TextField>
          <Label>First name</Label>
          <Input placeholder="Jane" />
        </TextField>
        <TextField isInvalid>
          <Label>Last name</Label>
          <Input />
          <FieldError>Required.</FieldError>
        </TextField>
      </FieldRow>
    ),
  },
  {
    title: "Selects, hints and errors in one row",
    description:
      "Two selects stand in the row's two columns — react-aria's hidden collection template beside each takes no cell — and a field with both a hint and an error keeps its full width: the error goes under the hint, on a fourth row that is empty until a field needs it.",
    render: () => (
      <FieldRow className="w-full max-w-2xl">
        <Select defaultSelectedKey="de">
          <Label>Billing country</Label>
          <SelectTrigger />
          <SelectContent items={countries}>
            {(item) => <SelectItem id={item.id}>{item.name}</SelectItem>}
          </SelectContent>
          <Description>Where the invoice goes.</Description>
        </Select>
        <Select isInvalid>
          <Label>Shipping country</Label>
          <SelectTrigger />
          <SelectContent items={countries}>
            {(item) => <SelectItem id={item.id}>{item.name}</SelectItem>}
          </SelectContent>
          <Description>Where the parcel goes.</Description>
          <FieldError>Choose a country.</FieldError>
        </Select>
      </FieldRow>
    ),
  },
  {
    title: "Rows down a form",
    description:
      "FieldGroup is the vertical counterpart: 24px between fields and rows, which is the same 24px FieldRow leaves between two lines of its own.",
    render: () => (
      <FieldGroup className="w-full max-w-2xl">
        <FieldRow>
          <TextField>
            <Label>First name</Label>
            <Input placeholder="Jane" />
          </TextField>
          <TextField>
            <Label>Last name</Label>
            <Input placeholder="Doe" />
          </TextField>
        </FieldRow>
        <TextField>
          <Label>Email</Label>
          <Input type="email" placeholder="jane@example.com" />
          <Description>We only use this to reach you.</Description>
        </TextField>
      </FieldGroup>
    ),
  },
  {
    title: "Fieldset and legend",
    description: "Group related fields under a Legend with Fieldset.",
    render: () => (
      <Fieldset className="w-full max-w-72">
        <Legend>Contact details</Legend>
        <Description data-slot="text">We'll only use these to reach you.</Description>
        <FieldGroup>
          <TextField>
            <Label>First name</Label>
            <Input placeholder="Jane" />
          </TextField>
          <TextField>
            <Label>Last name</Label>
            <Input placeholder="Doe" />
          </TextField>
        </FieldGroup>
      </Fieldset>
    ),
  },
  {
    title: "Disabled",
    description: "The whole field dims when the control is disabled.",
    render: () => (
      <TextField className="w-full max-w-72" isDisabled defaultValue="acct_8f31a2">
        <Label>Account ID</Label>
        <Description>Assigned automatically and cannot be changed.</Description>
        <Input />
      </TextField>
    ),
  },
]
