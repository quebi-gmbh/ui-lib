import {
  DateTime,
  FormattedDate,
  RelativeTime,
  ShortDate,
} from "@/components/formatted-date"
import type { ComponentExample } from "./types"

const testDate = new Date("2024-03-15T14:30:00.000Z")

// Relative output is measured from `now`. Passing it (rather than letting the
// component read the clock) keeps the example identical in the prerendered HTML
// and in the browser that hydrates it — and makes the gallery reproducible.
const now = testDate
const minutesBefore = (n: number) => new Date(now.getTime() - n * 60 * 1000)
const hoursAfter = (n: number) => new Date(now.getTime() + n * 60 * 60 * 1000)
const hoursBefore = (n: number) => new Date(now.getTime() - n * 60 * 60 * 1000)
const daysBefore = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000)

const Stack = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col gap-2 text-quebi-fg">{children}</div>
)

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="text-quebi-fg-muted">{children}</span>
)

export const formattedDateExamples: ComponentExample[] = [
  {
    title: "Formats",
    description: "Absolute formatting via the fallback format style. With no `locale` prop the locale is the nearest I18nProvider's — this site mounts `en-DE`, so the words are English and the order is day, month, year.",
    render: () => (
      <Stack>
        <div>
          <Label>Short: </Label>
          <FormattedDate date={testDate} format="short" />
        </div>
        <div>
          <Label>Medium: </Label>
          <FormattedDate date={testDate} format="medium" />
        </div>
        <div>
          <Label>Long: </Label>
          <FormattedDate date={testDate} format="long" />
        </div>
        <div>
          <Label>Full: </Label>
          <FormattedDate date={testDate} format="full" />
        </div>
      </Stack>
    ),
  },
  {
    title: "With time",
    description: "Combine dateStyle and timeStyle for a date plus a time.",
    render: () => (
      <Stack>
        <div>
          <Label>Date + short time: </Label>
          <FormattedDate date={testDate} dateStyle="medium" timeStyle="short" />
        </div>
        <div>
          <Label>Date + long time: </Label>
          <FormattedDate date={testDate} dateStyle="long" timeStyle="long" />
        </div>
      </Stack>
    ),
  },
  {
    title: "Relative time",
    description:
      "Human-friendly relative output via Intl.RelativeTimeFormat, in the locale of the nearest I18nProvider (on this site, English); pass `locale` to pin one, as the Locales example below does. The reference point is a fixed `now` here so the prerendered page and the hydrated one agree.",
    render: () => (
      <Stack>
        <div>
          <Label>5 minutes ago: </Label>
          <RelativeTime date={minutesBefore(5)} now={now} />
        </div>
        <div>
          <Label>2 hours from now: </Label>
          <RelativeTime date={hoursAfter(2)} now={now} />
        </div>
        <div>
          <Label>3 days ago: </Label>
          <RelativeTime date={daysBefore(3)} now={now} />
        </div>
      </Stack>
    ),
  },
  {
    title: "Locales",
    description: "The same date rendered across several locales. `locale` overrides the provider for one value — the only place on this page that passes it.",
    render: () => (
      <Stack>
        <div>
          <Label>German: </Label>
          <FormattedDate date={testDate} dateStyle="long" locale="de" />
        </div>
        <div>
          <Label>English: </Label>
          <FormattedDate date={testDate} dateStyle="long" locale="en" />
        </div>
        <div>
          <Label>French: </Label>
          <FormattedDate date={testDate} dateStyle="long" locale="fr" />
        </div>
        <div>
          <Label>Spanish: </Label>
          <FormattedDate date={testDate} dateStyle="long" locale="es" />
        </div>
        <div>
          <Label>Italian: </Label>
          <FormattedDate date={testDate} dateStyle="long" locale="it" />
        </div>
      </Stack>
    ),
  },
  {
    title: "Convenience components",
    description: "ShortDate, DateTime and RelativeTime wrap the common patterns.",
    render: () => (
      <Stack>
        <div>
          <Label>ShortDate: </Label>
          <ShortDate date={testDate} />
        </div>
        <div>
          <Label>DateTime: </Label>
          <DateTime date={testDate} />
        </div>
        <div>
          <Label>RelativeTime: </Label>
          <RelativeTime date={hoursBefore(2)} now={now} />
        </div>
      </Stack>
    ),
  },
]
