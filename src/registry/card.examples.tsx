import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/card"
import { Button } from "@/components/button"
import { ChoiceBox, ChoiceBoxItem } from "@/components/choice-box"
import {
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
} from "@/components/description-list"
import { FormattedDate } from "@/components/formatted-date"
import { FormattedNumber } from "@/components/formatted-number"
import { Heading } from "@/components/heading"
import { Item, ItemContent, ItemGroup, ItemMeta, ItemTitle } from "@/components/item"
import { Note } from "@/components/note"
import { Separator } from "@/components/separator"
import { Sparkline } from "@/components/sparkline"
import { Stat, StatDelta, StatGroup } from "@/components/stat"
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/table"
import type { ComponentExample } from "./types"

/**
 * Money is formatted in `de-DE` on purpose. This site's provider is `en-DE` —
 * English words, German numbers — and CLDR spells currency in `en-DE` the
 * English way (`€1,280.00`), so a price that left the locale to the provider
 * would be the one figure on the page grouped differently from the rest.
 */
const MONEY_LOCALE = "de-DE"
const WHOLE_EUROS = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const

const MEMBERS = [
  { id: "av", name: "Aurelia Vance", role: "Owner", seen: "Today" },
  { id: "jk", name: "Jonas Keller", role: "Editor", seen: "Yesterday" },
  { id: "mr", name: "Mira Roth", role: "Viewer", seen: "Last week" },
]

const INVOICES = [
  { id: "0042", customer: "Nordlicht GmbH", status: "Paid", amount: 1280 },
  { id: "0043", customer: "Hafenbau AG", status: "Open", amount: 640 },
  { id: "0044", customer: "Kiosk Süd", status: "Overdue", amount: 215 },
]

const KPIS = [
  {
    label: "Signups",
    value: 1284,
    delta: 0.12,
    fallIsGood: false,
    series: [12, 18, 14, 22, 26, 30, 34, 41],
  },
  {
    label: "Active kiosks",
    value: 312,
    delta: 0.03,
    fallIsGood: false,
    series: [290, 294, 296, 301, 305, 309, 312],
  },
  {
    label: "Checkout errors",
    value: 17,
    delta: -0.4,
    fallIsGood: true,
    series: [41, 38, 30, 29, 22, 19, 17],
  },
]

export const cardExamples: ComponentExample[] = [
  {
    title: "Default",
    frame: "none",
    description: "Paper with a hairline round it at the surface radius: flat, no shadow. Square corners come from the editorial theme, not from the card.",
    render: () => (
      <Card className="max-w-sm">
        <CardHeader
          title="storage upgrade"
          description="Expand your workspace with another 500 GB of fast object storage."
        />
        <CardContent className="text-quebi-body-s text-quebi-fg-muted">
          Billed monthly. Cancel anytime — no long-term contract required.
        </CardContent>
        <CardFooter>
          <span className="font-display font-extralight text-4xl text-quebi-fg tabular-nums">
            <FormattedNumber value={9} locale={MONEY_LOCALE} options={WHOLE_EUROS} />
            <span className="font-sans text-quebi-body-s text-quebi-fg-subtle">/mo</span>
          </span>
        </CardFooter>
      </Card>
    ),
  },
  {
    title: "Feature",
    frame: "none",
    description: "The raised ground behind a stronger rule. Reserve it for the one card that carries the point.",
    render: () => (
      <Card variant="feature" className="max-w-sm">
        <CardHeader
          title="unlimited pro"
          description="Every feature, every seat. Priority support included."
        />
        <CardContent className="text-quebi-body-s text-quebi-fg-muted">
          The complete quebi platform with no usage caps.
        </CardContent>
        <CardFooter>
          <span className="font-display font-extralight text-4xl text-quebi-fg tabular-nums">
            <FormattedNumber value={49} locale={MONEY_LOCALE} options={WHOLE_EUROS} />
            <span className="font-sans text-quebi-body-s text-quebi-fg-subtle">/mo</span>
          </span>
        </CardFooter>
      </Card>
    ),
  },
  {
    title: "Interactive",
    frame: "none",
    description: "Opt in to the hover ground for link- or button-like cards. It never lifts.",
    render: () => (
      <Card interactive className="max-w-sm cursor-pointer">
        <CardHeader
          title="open dashboard →"
          description="Jump back into your projects and recent activity."
        />
      </Card>
    ),
  },
  {
    title: "With action",
    frame: "none",
    description: "CardAction pins a control to the top-right of the header.",
    render: () => (
      <Card className="max-w-sm">
        <CardHeader title="team members" description="3 people have access to this project.">
          <CardAction>
            <Button intent="outline" size="sm">
              invite
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    ),
  },
  {
    title: "Composed manually",
    frame: "none",
    description: "Use CardTitle and CardDescription directly for full control.",
    render: () => (
      <Card className="max-w-sm">
        <CardHeader>
          <CardTitle>custom layout</CardTitle>
          <CardDescription>Compose the pieces yourself when props aren't enough.</CardDescription>
        </CardHeader>
        <CardContent className="text-quebi-body-s text-quebi-fg-muted">
          Every sub-component accepts a className and forwards native div props.
        </CardContent>
      </Card>
    ),
  },

  // What to use instead. Each of these renders the alternative, and draws the
  // card-shaped version it replaces in `insteadOf`; the page lifts them out of
  // the gallery into their own section, side by side.
  {
    title: "A card inside a card → sections",
    description:
      "The inner card was separating one part of the outer one from the rest. A heading does that, and a separator draws the line if one is needed.",
    insteadOf: () => (
      <Card className="max-w-sm">
        <CardHeader title="project settings" />
        <CardContent className="flex flex-col gap-3">
          <Card>
            <CardHeader title="general" description="Name and visibility." />
          </Card>
          <Card>
            <CardHeader title="danger zone" description="Archive or delete the project." />
          </Card>
        </CardContent>
      </Card>
    ),
    render: () => (
      <div className="flex max-w-sm flex-col gap-4">
        <Heading level={3}>project settings</Heading>
        <div>
          <Heading level={4}>general</Heading>
          <p className="mt-1 text-quebi-body-s text-quebi-fg-muted">Name and visibility.</p>
        </div>
        <Separator />
        <div>
          <Heading level={4}>danger zone</Heading>
          <p className="mt-1 text-quebi-body-s text-quebi-fg-muted">Archive or delete the project.</p>
        </div>
      </div>
    ),
  },
  {
    title: "A card per list item → divided rows",
    description:
      "Three boxes of the same shape are a list. Item rows in an ItemGroup, separated by a hairline, read faster, and they stay readable at thirty. Reach for GridList when the rows are actionable.",
    insteadOf: () => (
      <div className="flex max-w-sm flex-col gap-3">
        {MEMBERS.map((m) => (
          <Card key={m.id}>
            <CardHeader title={m.name} description={m.role} />
          </Card>
        ))}
      </div>
    ),
    render: () => (
      <ItemGroup className="max-w-sm">
        {MEMBERS.map((m) => (
          <Item key={m.id}>
            <ItemContent>
              <ItemTitle>{m.name}</ItemTitle>
            </ItemContent>
            <ItemMeta>{m.role}</ItemMeta>
          </Item>
        ))}
      </ItemGroup>
    ),
  },
  {
    title: "A card grid of records → a table",
    description:
      "When every card has the same fields, the fields are columns. A table lines them up so they can be compared, and sorts them when that matters (DataTable, ServerTable).",
    insteadOf: () => (
      <div className="grid max-w-md grid-cols-3 gap-3">
        {INVOICES.map((i) => (
          <Card key={i.id} className="p-3">
            <CardTitle className="text-sm">#{i.id}</CardTitle>
            <CardDescription className="text-xs">{i.customer}</CardDescription>
            <CardDescription className="mt-2 text-xs">{i.status}</CardDescription>
          </Card>
        ))}
      </div>
    ),
    render: () => (
      <Table aria-label="Invoices" className="max-w-md">
        <TableHeader>
          <TableColumn isRowHeader>Invoice</TableColumn>
          <TableColumn>Customer</TableColumn>
          <TableColumn>Status</TableColumn>
          <TableColumn>Amount</TableColumn>
        </TableHeader>
        <TableBody items={INVOICES}>
          {(i) => (
            <TableRow>
              <TableCell>#{i.id}</TableCell>
              <TableCell>{i.customer}</TableCell>
              <TableCell>{i.status}</TableCell>
              <TableCell>
                <FormattedNumber
                  value={i.amount}
                  locale={MONEY_LOCALE}
                  options={{ style: "currency", currency: "EUR" }}
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    ),
  },
  {
    title: "KPI cards → a stat row",
    description:
      "A number does not need a box to be read. A StatGroup of Stats — label, value, delta and sparkline, with a hairline between them — carries the same data in a third of the ink.",
    insteadOf: () => (
      <div className="grid max-w-md grid-cols-3 gap-3">
        {KPIS.map((k) => (
          <Card key={k.label} className="p-3">
            <CardDescription className="text-xs">{k.label}</CardDescription>
            <CardTitle>
              <FormattedNumber value={k.value} />
            </CardTitle>
          </Card>
        ))}
      </div>
    ),
    render: () => (
      <StatGroup>
        {KPIS.map((k) => (
          <Stat
            key={k.label}
            label={k.label}
            value={k.value}
            delta={<StatDelta value={k.delta} invert={k.fallIsGood} />}
            trend={<Sparkline data={k.series} className="text-quebi-fg" />}
          />
        ))}
      </StatGroup>
    ),
  },
  {
    title: "A key/value card → DescriptionList",
    description:
      "Terms and values in a card are a description list with a border drawn round it. The list already divides its rows.",
    insteadOf: () => (
      <Card className="max-w-sm">
        <CardHeader title="invoice #0042" />
        <CardContent className="flex flex-col gap-1 text-quebi-body-s text-quebi-fg-muted">
          <span>Customer: Nordlicht GmbH</span>
          <span>Status: Paid</span>
          <span>
            Issued: <FormattedDate date="2026-06-30" format="long" />
          </span>
        </CardContent>
      </Card>
    ),
    render: () => (
      <DescriptionList className="max-w-sm">
        <DescriptionTerm>Customer</DescriptionTerm>
        <DescriptionDetails>Nordlicht GmbH</DescriptionDetails>
        <DescriptionTerm>Status</DescriptionTerm>
        <DescriptionDetails>Paid</DescriptionDetails>
        <DescriptionTerm>Issued</DescriptionTerm>
        <DescriptionDetails>
          <FormattedDate date="2026-06-30" format="long" />
        </DescriptionDetails>
      </DescriptionList>
    ),
  },
  {
    title: "A callout card → Note",
    description:
      "A card with a warning in it says nothing about how urgent the warning is. A Note carries an intent, an icon and the right role.",
    insteadOf: () => (
      <Card className="max-w-sm">
        <CardHeader
          title="heads up"
          description="Two devices in this bundle are out of stock."
        />
      </Card>
    ),
    render: () => (
      <Note intent="warning" className="max-w-sm">
        Two devices in this bundle are out of stock.
      </Note>
    ),
  },
  {
    title: "Clickable option cards → ChoiceBox",
    description:
      "A row of interactive cards that pick one plan is a radio group drawn as cards. ChoiceBox is that, with the selection state, keyboard and form value included.",
    insteadOf: () => (
      <div className="flex max-w-sm flex-col gap-3">
        <Card interactive>
          <CardHeader title="starter" description="For solo projects." />
        </Card>
        <Card interactive>
          <CardHeader title="pro" description="For growing teams." />
        </Card>
      </div>
    ),
    render: () => (
      <ChoiceBox aria-label="Plan" defaultSelectedKeys={["pro"]} className="w-full max-w-sm">
        <ChoiceBoxItem id="starter" label="starter" description="For solo projects." />
        <ChoiceBoxItem id="pro" label="pro" description="For growing teams." />
      </ChoiceBox>
    ),
  },
]
