import type { ComponentMeta } from "./types"

export const formattedDateMeta: ComponentMeta = {
  slug: "formatted-date",
  name: "Formatted Date",
  description:
    "Locale-aware date and time formatter that renders a semantic <time> element, with absolute and relative styles powered by the Intl APIs. The locale is read from the nearest I18nProvider (or the `locale` prop), as FormattedNumber reads it; the time zone is pinned; and relative output takes an explicit `now`, so the same date renders the same string on the server and in the browser.",
  category: "Display",
  tags: ["date", "time", "intl", "formatter", "locale", "relative"],
}
