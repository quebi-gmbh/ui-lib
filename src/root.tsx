import { useEffect } from "react"
import { I18nProvider } from "react-aria-components"
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router"
import { Header } from "@/site/site-header"
import { Footer } from "@/site/site-footer"
import { NavigationStatus } from "@/site/navigation-status"
import { restoreCustomTheme } from "@/site/custom-theme"
import { MAIN_ID, SkipLink } from "@/site/skip-link"
import "./main.css"

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // The page scroller is the platform's, painted by `quebi-scrollbar` — the
    // same 6px edge-hugging pill `.os-theme-quebi` draws on the inner surfaces,
    // so the two still read as one system. Not `quebi-scrollbar-corners`: the
    // page has no rounded corner to follow, and a `clip-path` on `<html>` would
    // make it the containing block for every fixed descendant on the site.
    //
    // It used to be an OverlayScrollbars instance on `document.body`, and that
    // is what put every overlay that flips *above* its trigger off the bottom
    // of the page (tasks #180, #181): initialising there gives `<html>`
    // `position: relative`, and react-aria's `calculatePosition` special-cases
    // `HTML`/`BODY` by tag name — it measures the *visual viewport* even once
    // it has detected the container is positioned. The `bottom:` it emits is
    // therefore viewport-relative, the browser resolves it against the full
    // document box, and the overlay lands `documentHeight − viewportHeight`
    // too low. `top:`-anchored placements resolve against the same origin
    // either way, which is why only the flipped ones were ever reported.
    //
    // `scrollbar-gutter: stable` holds the bar's width whether or not the page
    // overflows, so content does not shift between a long page and a short one
    // — the one thing an overlay bar gave us for free. The body instance was
    // also the most expensive OverlayScrollbars on the site and the only one
    // every page paid for, which task #174 had already recommended removing.
    <html
      lang="en"
      className="quebi-scrollbar bg-quebi-bg light [scrollbar-gutter:stable]"
      suppressHydrationWarning
    >
      <head>
        {/* No-flash theme init: runs before paint so the saved theme is applied
            before first render. Daylight (light) is the default theme. */}
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: the only way to run a script before first paint, and the payload is this string literal — no interpolation, so there is no input for an injection to arrive through.
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('quebi-theme');" +
              "if(t!=='light'&&t!=='dark')t='light';" +
              "var e=document.documentElement;e.classList.remove('light','dark');" +
              "e.classList.add(t);e.style.colorScheme=t;}catch(e){}})();",
          }}
        />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {/* The two faces first paint needs, discoverable by the preload scanner
            at the first byte of the document instead of after the root
            stylesheet has been parsed: Inter sets every line of running text
            and Outfit every headline. JetBrains Mono (labels, code) and the
            latin-ext Outfit face load on demand. `crossOrigin` is required even
            same-origin — fonts are fetched in CORS mode, and a preload without
            it is a second, separate fetch. */}
        <link
          rel="preload"
          href="/fonts/inter-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/outfit-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

/**
 * The locale every react-aria component formats against.
 *
 * Without an I18nProvider, `useLocale()` answers with the runtime default — the
 * SSR fallback while the pages are prerendered in Node, the browser's setting
 * once they hydrate — so FormattedNumber and every date control would produce
 * two different strings for the same value and the second one would replace the
 * first at hydration. Declaring it fixes both halves to one answer.
 *
 * It is `en-DE` — English as spoken in Germany — because the provider answers
 * two questions at once and this site wants a different answer to each:
 *
 * - **Words.** react-aria's built-in strings ("Select", "Remove", "Clear
 *   search", "Today", the segment names a screen reader reads out, the
 *   placeholder of an empty date field) are looked up by language and fall
 *   back from `en-DE` to English. The prose on every page is English and
 *   `<html lang="en">` says so; a provider of `de-DE` put "Auswählen" and
 *   "tt.mm.jjjj" beside it, on every page, in every component.
 * - **Formats.** `Intl` reads the region: under `en-DE` a number groups as
 *   `8.420,5`, a percentage is `12 %`, a date is `30 Jun 2026` or `30/06/2026`,
 *   the clock is 24-hour and a week starts on Monday. That is the shape the
 *   library's own defaults were written for (Europe/Berlin, Monday weeks), so
 *   the gallery shows components behaving the way they will in a quebi app.
 *
 * One thing CLDR does not regionalise: currency. `en-DE` writes money the
 * English way, `€1,280.00`, which beside `8.420` is two conventions on one
 * page. So money is pinned instead — every currency on the site (examples,
 * scenes, routes) passes `locale="de-DE"` to `FormattedCurrency` /
 * `formatCurrency` and reads `1.280,00 €` like the numbers around it. A new
 * currency example that leaves the locale off is the one place this provider
 * gives a different answer from the rest of the page.
 */
const SITE_LOCALE = "en-DE"

export default function App() {
  // /og/<slug> is a screenshot canvas, not a page: it renders the 1200×630
  // share image and nothing else, so the chrome that frames every real route
  // would land inside the picture. It still sits under the I18nProvider — the
  // dates and numbers in a scene have to be formatted the way the gallery
  // formats them, or the share image shows a component the site does not.
  const isOgCanvas = useLocation().pathname.startsWith("/og/")

  // A theme imported on /theme follows the reader around the site. After
  // hydration, never during, and with no state: nothing above <Outlet /> may
  // re-render on its own (see tests/hydration-boundaries.test.tsx).
  useEffect(() => {
    if (!isOgCanvas) restoreCustomTheme()
  }, [isOgCanvas])

  if (isOgCanvas) {
    return (
      <I18nProvider locale={SITE_LOCALE}>
        <Outlet />
      </I18nProvider>
    )
  }

  return (
    <I18nProvider locale={SITE_LOCALE}>
      {/* How far down the window a sticky thing has to start to clear the
          header. `<Header>` below is `sticky top-0` around an `h-16` bar, so
          64px of chrome plus the 32px gap the route sidebars already leave
          (`lg:top-24` in components.tsx and rules.tsx). Declared here because
          this is the element that holds the header: any surface that pins
          itself to the viewport reads it instead of re-deriving the header's
          height, which is how `FilterRail` ended up stuck behind the bar. */}
      <div className="flex min-h-screen flex-col bg-quebi-bg bg-(image:--q-page-image) bg-size-(--q-page-image-size) text-quebi-fg [--quebi-rail-top:--spacing(24)]">
        {/* The one global part of the site's pending state. What a navigation
            looks like is local — the clicked NavLink carries it — but "looks"
            is the operative word, and a live region is by nature one place for
            the whole document. */}
        <NavigationStatus />
        {/* The first thing Tab reaches: past the header and a sidebar of ~180
            links, straight to the page. */}
        <SkipLink />
        <Header />
        {/* <main> is deliberately full-width: it is the flow slot, not the
            shell. A route decides where its own background stops — the home
            hero bleeds its grid and glows to the viewport edge, which a
            max-width here would cut off mid-screen — and puts `quebi-shell` on
            the container that holds its *content*. That one utility (see
            quebi-theme.css) is where the app's width is decided; the header and
            footer use the same one, so all three line up. */}
        {/* `tabIndex={-1}` so the skip link can hand it focus and the next Tab
            continues from the page. Focus here is a jump, not a control, so it
            draws no ring. */}
        <main id={MAIN_ID} tabIndex={-1} className="flex-1 outline-hidden">
          <Outlet />
        </main>
        <Footer />
      </div>
    </I18nProvider>
  )
}
