"use client"

import type { ReactNode } from "react"
import { useCallback } from "react"
import { useLocale } from "react-aria-components"
import { getNumberFormat } from "@/lib/intl"

/**
 * FormattedNumber — quebi design system
 *
 * Locale-aware number formatting built on `Intl.NumberFormat`. Reads the active
 * locale from the nearest react-aria `I18nProvider` (override with the `locale`
 * prop). This is a headless formatter: it renders a bare `<span>` so it inherits
 * surrounding quebi typography — apply tokens via `className` or the `children`
 * render prop.
 *
 * Mount an `I18nProvider` at the root of your app, or pass `locale`. With
 * neither, `useLocale()` falls back to whatever the runtime says — the SSR
 * default on the server and the browser's setting in the client — which is the
 * locale mismatch this component exists to prevent, reintroduced one level up.
 */

export interface FormattedNumberProps {
  /**
   * The number value to format.
   */
  value: number | string
  /**
   * Locale for formatting. Defaults to the locale from the nearest
   * I18nProvider — and, with no provider mounted, to the runtime's own default,
   * which differs between a prerender and the browser. Pass it explicitly
   * wherever the answer has to be the same in both.
   */
  locale?: string
  /**
   * Intl.NumberFormat options.
   */
  options?: Intl.NumberFormatOptions
  /**
   * Optional className applied to the default `<span>`.
   */
  className?: string
  /**
   * Custom children function for advanced formatting.
   */
  children?: (formattedValue: string) => ReactNode
}

/**
 * Format a plain number using locale-specific grouping (e.g. 1,024 in EN, 1.024 in DE).
 * Useful in string contexts (e.g. callback functions) where a React component cannot be used.
 */
export function formatNumber(value: number, locale: string): string {
  return getNumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(value)
}

/**
 * Hook that returns a locale-aware number formatting function.
 * Reads locale from the nearest I18nProvider automatically.
 */
export function useFormatNumber() {
  const { locale } = useLocale()
  return useCallback((value: number) => formatNumber(value, locale), [locale])
}

/**
 * Format a number as EUR currency string with always 2 decimal places.
 * Useful in string contexts (e.g. callback functions) where a React component cannot be used.
 */
export function formatCurrency(value: number, locale: string): string {
  return getNumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/**
 * Format a fraction as a percentage string (0.964 → "96,4 %" in DE, "96.4%" in
 * EN), with at most one decimal. The string-context twin of
 * `FormattedPercentage`, so a chart label and a stat beside it agree on where
 * the sign goes.
 */
export function formatPercentage(value: number, locale: string): string {
  return getNumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value)
}

/**
 * A component for formatting numbers using Intl.NumberFormat.
 * Reads locale from the nearest I18nProvider (react-aria-components) when no locale prop is given.
 *
 * @example
 * // Format as currency
 * <FormattedNumber value={123.45} options={{ style: 'currency', currency: 'EUR' }} />
 *
 * @example
 * // Format as percentage
 * <FormattedNumber value={0.1234} options={{ style: 'percent', minimumFractionDigits: 2 }} />
 *
 * @example
 * // Custom formatting with children
 * <FormattedNumber value={123.45} options={{ style: 'currency', currency: 'EUR' }}>
 *   {(formatted) => <span className="font-display font-extralight text-quebi-fg">{formatted}</span>}
 * </FormattedNumber>
 */
export function FormattedNumber({
  value,
  locale,
  options = {},
  className,
  children,
}: FormattedNumberProps) {
  const { locale: racLocale } = useLocale()
  const resolvedLocale = locale ?? racLocale

  const numericValue = typeof value === "string" ? parseFloat(value) : value

  if (Number.isNaN(numericValue)) {
    // An em dash, the placeholder every empty cell in the library uses: a
    // hyphen-minus beside a column of numbers reads as a sign.
    return <span className={className}>—</span>
  }

  const formatter = getNumberFormat(resolvedLocale, options)
  const formattedValue = formatter.format(numericValue)

  if (children) {
    return <>{children(formattedValue)}</>
  }

  return <span className={className}>{formattedValue}</span>
}

/**
 * Format a number as currency (EUR by default), always with 2 decimal places.
 * Reads locale from the nearest I18nProvider automatically.
 */
export function FormattedCurrency({
  value,
  currency = "EUR",
  locale,
  ...props
}: Omit<FormattedNumberProps, "options"> & { currency?: string }) {
  const { locale: racLocale } = useLocale()
  const resolvedLocale = locale ?? racLocale

  return (
    <FormattedNumber
      value={value}
      locale={resolvedLocale}
      options={{
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }}
      {...props}
    />
  )
}

/**
 * Format a number as a percentage. Reads locale from the nearest I18nProvider automatically.
 */
export function FormattedPercentage({
  value,
  minimumFractionDigits = 2,
  locale,
  ...props
}: Omit<FormattedNumberProps, "options"> & { minimumFractionDigits?: number }) {
  const { locale: racLocale } = useLocale()
  const resolvedLocale = locale ?? racLocale

  return (
    <FormattedNumber
      value={value}
      locale={resolvedLocale}
      options={{ style: "percent", minimumFractionDigits }}
      {...props}
    />
  )
}
