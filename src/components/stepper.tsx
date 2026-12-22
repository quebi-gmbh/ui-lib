"use client"

import { useUiMessages } from "@/lib/messages"
import { cn } from "@/lib/utils"

/**
 * Stepper — quebi design system
 *
 * A horizontal progress indicator for multi-step flows. Progress is state, so
 * the step you are on and the way behind it are drawn in `signal`.
 *
 *   Admin (variant="admin", default):
 *     - row of 32px bullets + labels, joined by 1px rules
 *     - states: upcoming (hairline ring, subtle number), done (`fg-muted`
 *       ring, ink number), active (solid `signal` fill)
 *     - the rule following a done step is `signal`; the rest are hairlines
 *
 *   Kiosk (variant="kiosk"):
 *     - 28px bullets, no labels, short connector rules
 *     - done shows a checkmark; active shows the step number
 *
 * Exactly one bullet is filled — the one the reader is on — so the eye finds it
 * without a halo; its `signal` means "here", nothing decorative. Done and upcoming differ by the weight of their ring
 * and their ink, the way the rest of the system tells strong from quiet.
 */

export type StepStatus = "done" | "active" | "upcoming"

export interface StepItem {
  id: string
  /** Required for admin; ignored by the kiosk variant. */
  label?: string
  status: StepStatus
}

export interface StepperProps {
  steps: StepItem[]
  /** Admin (32px + label) or kiosk (28px bullet-only). Defaults to admin. */
  variant?: "admin" | "kiosk"
  /** @deprecated Draws nothing: the design has no shadows in the page flow.
   * Still accepted so existing callers compile. */
  glow?: boolean
  className?: string
  "aria-label"?: string
}

export function Stepper({
  steps,
  variant = "admin",
  className,
  "aria-label": ariaLabelProp,
}: StepperProps) {
  const messages = useUiMessages("stepper")
  const ariaLabel = ariaLabelProp ?? messages.label
  return variant === "kiosk" ? (
    <KioskStepper steps={steps} className={className} ariaLabel={ariaLabel} />
  ) : (
    <AdminStepper steps={steps} className={className} ariaLabel={ariaLabel} />
  )
}

/** Shared by both bullet sizes so the two variants cannot drift. */
const BULLET_STATE: Record<StepStatus, string> = {
  done: "border-quebi-fg-muted bg-transparent text-quebi-fg",
  active: "border-quebi-signal bg-quebi-signal text-quebi-on-signal",
  upcoming: "border-quebi-hairline bg-transparent text-quebi-fg-subtle",
}

/** The rule after a step: `signal` once the step is done, a hairline before. */
function connectorFor(status: StepStatus) {
  return status === "done" ? "bg-quebi-signal" : "bg-quebi-hairline"
}

/* ----------------------------------------------------------------------------
 * Admin stepper
 * ---------------------------------------------------------------------------- */

function AdminStepper({
  steps,
  className,
  ariaLabel,
}: {
  steps: StepItem[]
  className?: string
  ariaLabel: string
}) {
  // The row is its own size container: below 28rem — a phone, a narrow panel —
  // each label moves under its bullet and the rules tighten, so four labelled
  // steps fit 320px instead of running off both edges. A container query rather
  // than a breakpoint, because what matters is the width the row was given.
  // (So the row needs a width from its parent — it is `w-full`, as a stepper is.)
  return (
    <ol
      aria-label={ariaLabel}
      className={cn("@container flex w-full list-none items-center gap-0 p-0 m-0", className)}
    >
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1
        return (
          <li
            key={step.id}
            className="flex min-w-0 flex-1 items-center last:flex-none @max-md:items-start"
          >
            <div className="flex items-center gap-2.5 @max-md:min-w-0 @max-md:flex-col @max-md:gap-1.5">
              <AdminBullet index={i + 1} status={step.status} />
              {step.label ? (
                <span
                  className={cn(
                    "text-quebi-body-s transition-colors duration-150 @max-md:max-w-full @max-md:text-center @max-md:text-quebi-caption @max-md:wrap-break-word",
                    step.status === "active" && "font-medium",
                    step.status === "active"
                      ? "text-quebi-fg"
                      : step.status === "done"
                        ? "text-quebi-fg-muted"
                        : "text-quebi-fg-subtle",
                  )}
                >
                  {step.label}
                </span>
              ) : null}
            </div>
            {isLast ? null : (
              <span
                aria-hidden="true"
                className={cn(
                  // Under the container break the rule runs level with the
                  // bullet's centre (half of its 32px), not the label's.
                  "mx-3.5 h-px flex-1 transition-colors duration-150 @max-md:mx-1.5 @max-md:mt-4 @max-md:min-w-2",
                  connectorFor(step.status),
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function AdminBullet({
  index,
  status,
}: {
  index: number
  status: StepStatus
}) {
  const base =
    "inline-flex size-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs tabular-nums transition-colors duration-150"
  return (
    <span
      aria-current={status === "active" ? "step" : undefined}
      className={cn(base, BULLET_STATE[status])}
    >
      {index}
    </span>
  )
}

/* ----------------------------------------------------------------------------
 * Kiosk stepper
 * ---------------------------------------------------------------------------- */

function KioskStepper({
  steps,
  className,
  ariaLabel,
}: {
  steps: StepItem[]
  className?: string
  ariaLabel: string
}) {
  return (
    <ol
      aria-label={ariaLabel}
      className={cn(
        "flex min-w-0 max-w-full list-none items-center gap-2.5 p-0 m-0",
        className,
      )}
    >
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1
        return (
          // The rules give way before the bullets do: a step shrinks by its rule
          // (28px down to 8px), so five steps fit a phone-width card.
          <li key={step.id} className="flex min-w-0 items-center gap-2.5">
            <KioskBullet index={i + 1} status={step.status} />
            {isLast ? null : (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px w-7 min-w-2 shrink transition-colors duration-150",
                  connectorFor(step.status),
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function KioskBullet({
  index,
  status,
}: {
  index: number
  status: StepStatus
}) {
  const base =
    "inline-flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs tabular-nums transition-colors duration-150"
  return (
    <span
      aria-current={status === "active" ? "step" : undefined}
      className={cn(base, BULLET_STATE[status])}
    >
      {status === "done" ? "✓" : index}
    </span>
  )
}
