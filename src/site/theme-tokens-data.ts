/**
 * The data half of the theme contract in `theme-tokens.ts`: the seven data
 * hues (a mark and an ink each), how much of a mark an event block takes, and
 * the ten-slot chart ring. Split out only to keep either file readable;
 * `TOKENS` lists these after the state colours, in this order.
 *
 * **How a missing one is derived.** Hues are identity, not brand: a design
 * system that names none of them still wants a calendar whose slots are told
 * apart, and quebi's seven were chosen as a set (every adjacent pair apart
 * under protanopia and deuteranopia), so a missing hue is never invented from
 * the file's own colours. It is quebi's own value for a ground as light as the
 * imported one — Daylight's on a light page, Cinematic's on a dark one, so a
 * design system whose only theme is dark still gets the hues drawn for dark —
 * and then, if the imported ground breaks the promise
 * `tests/data-hues.test.ts` makes about it, moved towards `fg` until it holds:
 * a mark clears 3:1 on `bg`, an ink clears 4.5:1 on `bg`, `raised`,
 * `elevated` and its mark's 10% tint over each of them.
 *
 * The chart ring is derived the same way, minus the nudge: it is a fixed ring
 * with its own separation and its own legend, and Daylight's three light hues
 * sit under 3:1 on purpose — moving them would make two slots the same brown.
 */
import {
  contrast,
  formatColor,
  type Lookup,
  luminance,
  mix,
  over,
  parseColor,
  type RGBA,
  type TokenSpec,
  withAlpha,
} from "@/site/theme-color"

/** The hues in the theme's order — `calendarColorNames`' order, ink aside. */
export const DATA_HUES = ["blue", "orange", "emerald", "amber", "pink", "violet", "rose"] as const
type Hue = (typeof DATA_HUES)[number]

type Pair = { light: string; dark: string }

const MARK: Record<Hue, Pair> = {
  blue: { light: "#2a78d6", dark: "#3987e5" },
  orange: { light: "#d95926", dark: "#d95926" },
  emerald: { light: "#199e70", dark: "#199e70" },
  amber: { light: "#b87a00", dark: "#c98500" },
  pink: { light: "#d55181", dark: "#d55181" },
  violet: { light: "#6250d6", dark: "#9085e9" },
  rose: { light: "#d03b3b", dark: "#e66767" },
}

const INK: Record<Hue, Pair> = {
  blue: { light: "#1d4ed8", dark: "#93c5fd" },
  orange: { light: "#b93a0a", dark: "#fdba74" },
  emerald: { light: "#046c4e", dark: "#6ee7b7" },
  amber: { light: "#854d0e", dark: "#fcd34d" },
  pink: { light: "#be185d", dark: "#f9a8d4" },
  violet: { light: "#6d28d9", dark: "#c4b5fd" },
  rose: { light: "#be123c", dark: "#fda4af" },
}

/** Names a design system is likely to give each hue, besides its own. */
const ALIASES: Record<Hue, string[]> = {
  blue: [],
  orange: [],
  emerald: ["green"],
  amber: ["yellow"],
  pink: ["magenta"],
  violet: ["purple"],
  rose: ["red"],
}

const CHART: Pair[] = [
  { light: "#2a78d6", dark: "#3987e5" },
  { light: "#eb6834", dark: "#d95926" },
  { light: "#1baf7a", dark: "#199e70" },
  { light: "#eda100", dark: "#c98500" },
  { light: "#e87ba4", dark: "#d55181" },
  { light: "#008300", dark: "#0ca30c" },
  { light: "#6250d6", dark: "#9085e9" },
  { light: "#e34948", dark: "#e66767" },
  { light: "#6b7280", dark: "#9ca3af" },
  { light: "#374151", dark: "#6b7280" },
]

/** The tint a Badge, a Tag or an Avatar paints behind an ink. */
export const INK_TINT = 0.1

const isDark = (get: Lookup) => luminance(get("bg")) < 0.2

/** quebi's value for a ground as light as this one. */
function forGround(pair: Pair, get: Lookup): RGBA {
  return parseColor(isDark(get) ? pair.dark : pair.light) as RGBA
}

/** The ratio of `color` on the worst of `grounds`. */
const worst = (color: RGBA, grounds: RGBA[]) => Math.min(...grounds.map((g) => contrast(color, g)))

/**
 * `color`, moved towards `fg` in 5% steps until it clears `min` on every one
 * of `grounds`. Each step is judged as the hex it will be written as, so the
 * rounding cannot take a value that passed back under the line. Gives up at
 * `fg` itself, which is the best any ink can do.
 */
function legible(color: RGBA, fg: RGBA, min: number, grounds: RGBA[]): RGBA {
  for (let step = 0; step <= 20; step++) {
    const candidate = parseColor(formatColor(mix(fg, color, step / 20))) as RGBA
    if (worst(candidate, grounds) >= min) return candidate
  }
  return fg
}

/** The grounds an ink is read on: the three page grounds, and its mark's tint over each. */
export function inkGrounds(mark: RGBA, grounds: RGBA[]): RGBA[] {
  return [...grounds, ...grounds.map((g) => over(withAlpha(mark, INK_TINT), g))]
}

const hueTokens = (hue: Hue): TokenSpec[] => {
  const names = [hue, ...ALIASES[hue]]
  return [
    {
      key: hue,
      target: `--q-${hue}`,
      kind: "color",
      group: "data",
      names: names.flatMap((n) => [n, `color-${n}`, `hue-${n}`, `data-${n}`]),
      role: `The ${hue} mark: a calendar slot's dot and edge, a commit lane, a category badge's tint.`,
      perTheme: true,
      default: MARK[hue],
      fallback: {
        note: "quebi's, for a ground this light; towards fg until 3:1 on bg",
        derive: (get) => legible(forGround(MARK[hue], get), get("fg"), 3, [get("bg")]),
      },
    },
    {
      key: `${hue}-ink`,
      target: `--q-${hue}-ink`,
      kind: "color",
      group: "data",
      names: names.flatMap((n) => [`${n}-ink`, `${n}-text`, `color-${n}-ink`, `color-${n}-text`]),
      role: `Text in ${hue}: the label on a ${hue}-tinted badge, tag or avatar.`,
      perTheme: true,
      default: INK[hue],
      fallback: {
        note: `quebi's, for a ground this light; towards fg until 4.5:1 on bg, raised, elevated and ${hue}'s tint`,
        derive: (get) =>
          legible(forGround(INK[hue], get), get("fg"), 4.5, inkGrounds(get(hue), [get("bg"), get("raised"), get("elevated")])),
      },
    },
  ]
}

export const DATA_TOKENS: TokenSpec[] = [
  // ---- data hues ----------------------------------------------------------------
  ...DATA_HUES.flatMap(hueTokens),
  {
    key: "hue-tint",
    target: "--q-hue-tint",
    kind: "percentage",
    group: "data",
    names: ["hue-tint"],
    role: "How much of its mark an event block's ground takes over the page.",
    perTheme: true,
    default: { light: "14%", dark: "22%" },
  },
  {
    key: "hue-tint-hover",
    target: "--q-hue-tint-hover",
    kind: "percentage",
    group: "data",
    names: ["hue-tint-hover"],
    role: "The same, under the pointer.",
    perTheme: true,
    default: { light: "24%", dark: "32%" },
  },
  // ---- chart ring ---------------------------------------------------------------
  ...CHART.map(
    (pair, i): TokenSpec => ({
      key: `chart-${i + 1}`,
      target: `--q-chart-${i + 1}`,
      kind: "color",
      group: "chart",
      names: [`chart-${i + 1}`, `color-chart-${i + 1}`, `chart${i + 1}`, `series-${i + 1}`, `categorical-${i + 1}`],
      role:
        i < 8
          ? `Chart series ${i + 1}${i === 0 ? ": the ring is assigned in order, never cycled" : ""}.`
          : `Chart series ${i + 1}: ${i === 8 ? "a neutral the long tail of a hierarchical chart folds into" : "the second neutral"}.`,
      perTheme: true,
      default: pair,
      fallback: { note: "quebi's, for a ground this light", derive: (get) => forGround(pair, get) },
    }),
  ),
]
