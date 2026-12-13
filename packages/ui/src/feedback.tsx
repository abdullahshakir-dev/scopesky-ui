"use client";

import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AlertTriangle, Check, CheckCircle2, CircleAlert, Info, Sparkles, X } from "./icons.js";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { useControllableState, useDismiss, useFocusTrap } from "./hooks.js";
import { useMessages } from "./locale.js";

/* ---------- notification ---------- */

export type Kind = "success" | "warning" | "error" | "info";

const kindStyle: Record<Kind, { bar: string; bg: string; icon: ReactNode; toast: string }> = {
  success: {
    bar: "border-[color-mix(in_srgb,var(--success)_35%,transparent)]",
    bg: "bg-success-bg",
    icon: <CheckCircle2 className="size-4 text-success" />,
    toast: "bg-[rgb(66_190_101/0.18)] text-[#6fdc8c]",
  },
  warning: {
    bar: "border-[color-mix(in_srgb,var(--warning-strong)_35%,transparent)]",
    bg: "bg-warning-bg",
    icon: <AlertTriangle className="size-4 text-warning-strong dark:text-warning" />,
    toast: "bg-[rgb(241_194_27/0.18)] text-[#f1c21b]",
  },
  error: {
    bar: "border-[color-mix(in_srgb,var(--danger)_35%,transparent)]",
    bg: "bg-danger-bg",
    icon: <CircleAlert className="size-4 text-danger" />,
    toast: "bg-[rgb(250_77_86/0.18)] text-[#ff8389]",
  },
  info: {
    bar: "border-[color-mix(in_srgb,var(--info)_30%,transparent)]",
    bg: "bg-info-bg",
    icon: <Info className="size-4 text-info" />,
    toast: "bg-[rgb(101_192_233/0.18)] text-[#65c0e9]",
  },
};

export interface NotificationProps {
  kind?: Kind;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Extra content under the subtitle. */
  children?: ReactNode;
  variant?: "inline" | "toast";
  /** Label of the action button. Shown together with onAction. */
  actionText?: ReactNode;
  onAction?: () => void;
  /** Shows a close button. */
  onClose?: () => void;
  /** Toasts: when it happened, for example "09:30". */
  timestamp?: ReactNode;
  lowContrast?: boolean;
  className?: string;
}

export function Notification({ kind = "info", title, subtitle, children, variant = "inline", actionText, onAction, onClose, timestamp, lowContrast = true, className }: NotificationProps) {
  const m = useMessages();
  const k = kindStyle[kind];
  return (
    <div
      role={kind === "error" || kind === "warning" ? "alert" : "status"}
      className={cn(
        "relative flex w-full items-start gap-3 overflow-hidden rounded-box border text-sm",
        variant === "toast"
          ? "max-w-[460px] flex-col border-white/10 bg-[rgb(17_17_17/0.9)] py-2.5 ps-3 pe-12 text-[#f4f4f4] shadow-[0_18px_40px_rgb(0_0_0/0.28),0_2px_6px_rgb(0_0_0/0.18)] backdrop-blur-[14px] backdrop-saturate-[1.4] animate-toast dark:bg-[rgb(38_38_38/0.92)]"
          : cn("min-h-12 py-3 ps-3.5 pe-3 animate-msg-in", lowContrast ? cn(k.bg, k.bar, "text-ink") : "border-transparent bg-inverse text-inverse-ink"),
        className,
      )}
    >
      {variant === "toast" ? (
        <span className={cn("absolute start-3 top-2.5 inline-flex size-7 items-center justify-center rounded-full [&>svg]:size-4 [&>svg]:text-current [&>svg]:[stroke-width:2.2]", k.toast)}>{k.icon}</span>
      ) : (
        <span className="mt-0.5 shrink-0">{k.icon}</span>
      )}
      <div className={cn("flex flex-1 flex-wrap items-baseline gap-x-1.5 gap-y-1", variant === "toast" && "min-h-7 flex-col justify-center ps-10")}>
        <p className={cn("font-semibold", variant === "toast" && "text-white")}>{title}</p>
        {subtitle && <p className={cn(variant === "toast" && "text-[13px] text-[#c6c6c6]")}>{subtitle}</p>}
        {children}
        {variant === "toast" && timestamp && <p className="mt-1 text-xs text-[#a8a8a8]">{timestamp}</p>}
      </div>
      {actionText && onAction && (
        <Button kind="ghost" size="sm" onClick={onAction} className={cn("shrink-0", variant === "toast" ? "ms-10 mt-1 h-[30px] self-start bg-white/10 font-semibold text-[#9dd8f3] hover:bg-white/15 active:bg-white/15" : "self-center")}>
          {actionText}
        </Button>
      )}
      {onClose && (
        <button
          type="button"
          aria-label={m.closeNotification}
          onClick={onClose}
          className={cn(
            "inline-flex shrink-0 items-center justify-center transition-[background-color,color,transform] duration-[110ms] active:scale-90",
            variant === "toast" ? "absolute end-2.5 top-2.5 size-7 rounded-full text-[#a8a8a8] hover:bg-white/10 hover:text-white" : "size-8 rounded-lg text-ink-2 hover:bg-black/5 hover:text-ink dark:hover:bg-white/10",
          )}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

/* ---------- modal ---------- */

export type ModalButtonKind = "primary" | "secondary" | "danger" | "ghost";

export interface ModalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: the main action. danger: a destructive main action. secondary: outlined. ghost: quiet, for Cancel and Not now. */
  kind?: ModalButtonKind;
  /** md: 36px, the modal default. sm: 32px, for tight footers and toolbars. */
  size?: "sm" | "md";
  /** Shows a spinner and disables the button. */
  loading?: boolean;
}

const modalKinds: Record<ModalButtonKind, string> = {
  primary: "border-transparent bg-primary text-on-color shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] hover:bg-primary-hover active:bg-primary-active",
  secondary:
    "border-glass-border bg-glass-strong text-heading shadow-[0_1px_2px_rgb(15_23_42/0.05)] hover:border-line-2 hover:bg-bg active:bg-press dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10 dark:active:bg-white/15",
  danger: "border-transparent bg-[#da1e28] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] hover:bg-[#b91c1c] active:bg-[#991b1b]",
  ghost: "border-transparent bg-transparent text-ink-2 hover:bg-hover hover:text-ink active:bg-press",
};

/** The smaller, quieter button used in modal and prompt footers: 36px high with 14px labels. */
export const ModalButton = forwardRef<HTMLButtonElement, ModalButtonProps>(function ModalButton({ kind = "secondary", size = "md", loading, disabled, className, children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-box border font-medium leading-none",
        "transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-[110ms] ease-standard active:scale-[.97] active:duration-[70ms]",
        "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]",
        "disabled:pointer-events-none disabled:opacity-45",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-9 px-3.5 text-sm",
        modalKinds[kind],
        className,
      )}
      {...rest}
    >
      {loading && <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" />}
      {children}
    </button>
  );
});

export type ModalTone = "default" | "danger" | "success";

const badgeTone: Record<ModalTone, string> = {
  default: "border-line-2 bg-layer text-ink-2",
  danger: "border-danger-border bg-danger-bg text-danger",
  success: "border-[color-mix(in_srgb,var(--info)_25%,transparent)] bg-info-bg text-info",
};

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A small line above the heading. */
  label?: ReactNode;
  heading: ReactNode;
  children: ReactNode;
  primaryText?: ReactNode;
  secondaryText?: ReactNode;
  /** The primary button. Close the modal yourself when the work is done. Without it, the button just closes. */
  onPrimaryClick?: () => void;
  /** The secondary button. The modal closes afterwards. */
  onSecondaryClick?: () => void;
  primaryDisabled?: boolean;
  /** Shows a spinner on the primary button and disables both buttons. */
  primaryLoading?: boolean;
  /** Makes the primary button submit this form (the id of a <form> inside or outside the modal). */
  formId?: string;
  /** Same as tone="danger": a red action and a red icon badge. */
  danger?: boolean;
  /** Colours the icon badge (and the action, for danger). */
  tone?: ModalTone;
  /** The icon in the badge above the heading. Danger and success modals get one by default; pass false for none. */
  icon?: ReactNode | false;
  /** Width: 400 / 480 / 680px. */
  size?: "xs" | "sm" | "md";
  /** Replace the footer, or pass null for none. Build custom footers from ModalButton. */
  footer?: ReactNode | null;
  /** Renders the card in place, without the overlay: for previews and docs. */
  inline?: boolean;
  className?: string;
}

export function Modal({
  open,
  onOpenChange,
  label,
  heading,
  children,
  primaryText,
  secondaryText,
  onPrimaryClick,
  onSecondaryClick,
  primaryDisabled,
  primaryLoading,
  formId,
  danger,
  tone: toneProp,
  icon,
  size = "sm",
  footer,
  inline,
  className,
}: ModalProps) {
  const m = useMessages();
  const tone: ModalTone = toneProp ?? (danger ? "danger" : "default");
  const isDanger = tone === "danger";
  const ref = useFocusTrap<HTMLDivElement>(open && !inline, "[data-autofocus]");
  const id = useId();
  const close = () => !primaryLoading && onOpenChange(false);
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  useEffect(() => {
    if (!open || inline) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, inline]);
  if (!open) return null;
  const badge = icon === false ? null : (icon ?? (tone === "danger" ? <AlertTriangle /> : tone === "success" ? <Check /> : null));
  const card = (
    <div
      ref={inline ? undefined : ref}
      role={isDanger ? "alertdialog" : "dialog"}
      aria-modal={inline ? undefined : "true"}
      aria-labelledby={`${id}-h`}
      aria-busy={primaryLoading || undefined}
      className={cn(
        "relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-glass-strong text-start text-ink backdrop-blur-2xl backdrop-saturate-150",
        "shadow-[0_28px_70px_-20px_rgb(15_23_42/0.35),0_2px_8px_rgb(15_23_42/0.06)] dark:shadow-[0_28px_70px_-16px_rgb(0_0_0/0.7)]",
        !inline && "animate-dialog",
        size === "xs" ? "max-w-[400px]" : size === "sm" ? "max-w-[480px]" : "max-w-[680px]",
        className,
      )}
    >
      <div className="px-5 pt-5 pe-12">
        {badge && (
          <span aria-hidden className={cn("mb-3.5 inline-flex size-9 items-center justify-center rounded-[10px] border [&>svg]:size-[18px]", badgeTone[tone])}>
            {badge}
          </span>
        )}
        {label && <p className="mb-0.5 text-xs text-ink-3">{label}</p>}
        <h2 id={`${id}-h`} className="text-base font-semibold leading-snug tracking-[-0.01em] text-heading">
          {heading}
        </h2>
      </div>
      <button
        type="button"
        aria-label={m.close}
        onClick={close}
        className="absolute end-3 top-3 inline-flex size-7 items-center justify-center rounded-lg text-ink-3 transition-[background-color,color,transform] duration-[110ms] hover:bg-hover hover:text-ink active:scale-90"
      >
        <X className="size-4" />
      </button>
      <div className="overflow-auto px-5 pt-1.5 pb-5 text-sm leading-6 text-ink-2">{children}</div>
      {footer !== undefined ? (
        footer && <div className="flex flex-wrap justify-end gap-2 px-5 pb-5">{footer}</div>
      ) : (
        <div className="flex flex-wrap justify-end gap-2 px-5 pb-5">
          <ModalButton
            kind="ghost"
            disabled={primaryLoading}
            onClick={() => {
              onSecondaryClick?.();
              onOpenChange(false);
            }}
            data-autofocus={isDanger ? "" : undefined}
          >
            {secondaryText ?? m.cancel}
          </ModalButton>
          <ModalButton
            kind={isDanger ? "danger" : "primary"}
            type={formId ? "submit" : "button"}
            form={formId}
            disabled={primaryDisabled}
            loading={primaryLoading}
            onClick={formId ? undefined : () => (onPrimaryClick ? onPrimaryClick() : onOpenChange(false))}
            data-autofocus={isDanger ? undefined : ""}
          >
            {primaryText ?? m.save}
          </ModalButton>
        </div>
      )}
    </div>
  );
  if (inline) return card;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-glass-scrim p-4 backdrop-blur-[6px] animate-fade" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      {card}
    </div>
  );
}

/* ---------- progress ---------- */

export function ProgressBar({
  label,
  value,
  max = 100,
  helper,
  status = "active",
  size = "md",
  showValue = true,
  className,
}: {
  label: string;
  /** Leave out for an indeterminate bar. */
  value?: number;
  max?: number;
  helper?: ReactNode;
  status?: "active" | "finished" | "error";
  /** Bar height: 4 / 8 / 12px. "big" and "small" are kept as aliases of md and sm. */
  size?: "sm" | "md" | "lg" | "big" | "small";
  /** Shows the percentage beside the label. */
  showValue?: boolean;
  className?: string;
}) {
  const m = useMessages();
  const indeterminate = value === undefined;
  const pct = indeterminate ? 0 : Math.min(100, (value / max) * 100);
  return (
    <div className={cn("flex w-full max-w-[440px] flex-col", className)}>
      <div className="mb-2 flex items-center justify-between gap-3 text-[13px] text-ink">
        <span className="font-medium">{label}</span>
        {status === "active" && showValue && !indeterminate && <span className="tabular-nums text-ink-2">{Math.round(pct)}%</span>}
        {status === "finished" && <CheckCircle2 aria-label={m.finished} role="img" className="size-4 fill-success text-bg" />}
        {status === "error" && <CircleAlert aria-label={m.error} role="img" className="size-4 fill-danger text-bg" />}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={cn("relative w-full overflow-hidden rounded-full bg-layer-hover", size === "sm" || size === "small" ? "h-1" : size === "lg" ? "h-3" : "h-2")}
      >
        {indeterminate ? (
          <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent_0%,var(--accent)_40%,var(--primary)_60%,transparent_100%)] bg-[length:200%_100%]" />
        ) : (
          <div
            className={cn("h-full rounded-full transition-[width,background-color] duration-300 ease-standard", status === "error" ? "bg-danger" : status === "finished" ? "bg-success" : "bg-accent")}
            style={{ width: `${status === "error" ? 100 : pct}%` }}
          />
        )}
      </div>
      {helper && <p aria-live="polite" className={cn("mt-1.5 text-xs", status === "error" ? "text-danger-text" : status === "finished" ? "text-success-text" : "text-ink-3")}>{helper}</p>}
    </div>
  );
}

export function ProgressIndicator({
  steps,
  current,
  vertical,
  size = "sm",
  onStepClick,
  className,
}: {
  steps: readonly { label: ReactNode; note?: ReactNode; invalid?: boolean; disabled?: boolean }[];
  /** Index of the current step. steps.length means every step is done. */
  current: number;
  vertical?: boolean;
  /** 24px or 32px circles. */
  size?: "sm" | "lg";
  /** Lets people jump back to a finished step. */
  onStepClick?: (index: number) => void;
  className?: string;
}) {
  const m = useMessages();
  const stateText = { complete: m.stepComplete, current: m.stepCurrent, incomplete: m.stepIncomplete, invalid: m.stepInvalid };
  const lg = size === "lg";
  return (
    <ol className={cn("m-0 flex w-full list-none p-0", vertical ? "max-w-[340px] flex-col" : "max-w-[720px]", className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const state = s.invalid && i <= current ? "invalid" : done ? "complete" : i === current ? "current" : "incomplete";
        const last = i === steps.length - 1;
        const Txt = onStepClick && done ? "button" : "span";
        return (
          <li
            key={i}
            aria-current={state === "current" ? "step" : undefined}
            className={cn("relative min-w-0", vertical ? cn("grid gap-x-3.5", lg ? "grid-cols-[32px_1fr]" : "grid-cols-[24px_1fr]") : last ? "flex-none" : "flex-[1_1_0]")}
          >
            <div className={cn("flex items-center", vertical && "row-span-2 flex-col")}>
              <span
                key={state}
                aria-hidden
                className={cn(
                  "grid shrink-0 place-items-center rounded-full font-medium transition-[background-color,color,box-shadow] duration-300 ease-standard",
                  lg ? "size-8 text-sm [&>svg]:size-[18px]" : "size-6 text-xs [&>svg]:size-3.5",
                  "leading-none", // after the text size, which tailwind-merge would let override it
                  state === "invalid" ? "bg-[#b91c1c] text-white" : state === "incomplete" ? "bg-layer-hover text-ink-2" : "bg-primary text-on-color",
                  state === "current" && "animate-step-pop shadow-[0_0_0_4px_color-mix(in_srgb,var(--primary)_18%,transparent)]",
                  s.disabled && state === "incomplete" && "opacity-45",
                )}
              >
                {state === "invalid" ? <b className="font-bold">!</b> : done ? <Check strokeWidth={2.6} /> : i + 1}
              </span>
              {!last && (
                <span className={cn("relative overflow-hidden rounded-[1px] bg-line", vertical ? "my-1 min-h-[30px] w-0.5 flex-1" : "mx-1 h-0.5 flex-1")}>
                  <i className={cn("absolute inset-0 bg-primary transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)]", vertical ? "origin-top" : "origin-left rtl:origin-right", done ? "scale-100" : vertical ? "scale-y-0" : "scale-x-0")} />
                </span>
              )}
            </div>
            <Txt
              {...(Txt === "button" ? { type: "button" as const, onClick: () => onStepClick?.(i) } : {})}
              className={cn("block min-w-0 pe-3 text-start", vertical ? "mb-[18px] pt-0.5" : "mt-2.5", Txt === "button" && "cursor-pointer rounded-sm hover:[&>b]:text-link")}
            >
              <b className={cn("block transition-colors", lg ? "text-base" : "text-sm", "leading-[1.43]", state === "incomplete" ? "font-normal text-ink-2" : "font-medium text-ink")}>{s.label}</b>
              {s.note && <small className={cn("block text-xs leading-4", state === "invalid" ? "text-danger-text" : "text-ink-3")}>{s.note}</small>}
              <span className="sr-only">{stateText[state]}</span>
            </Txt>
          </li>
        );
      })}
    </ol>
  );
}

/** Spinner. "luma" is the ScopeSky brand loader (two blocks chasing round a square); "dots" suits chat replies. */
export function Loading({
  size = "large",
  variant = "spinner",
  label,
  showLabel,
  className,
}: {
  /** spinner: large 80px / small 16px. luma: sm 40 / md 65 / lg 96px ("large" = md, "small" = sm). */
  size?: "large" | "small" | "sm" | "md" | "lg";
  variant?: "spinner" | "luma" | "dots";
  label?: string;
  /** Shows the label under the loader instead of only to screen readers. */
  showLabel?: boolean;
  className?: string;
}) {
  const m = useMessages();
  const text = label ?? m.loading;
  if (variant === "luma") {
    const px = size === "sm" || size === "small" ? 40 : size === "lg" ? 96 : 65;
    return (
      <span role="status" className={cn("inline-flex flex-col items-center gap-3", className)}>
        <span data-luma aria-hidden className="relative aspect-square shrink-0" style={{ width: px }}>
          {[0, 1].map((k) => (
            <i
              key={k}
              className="absolute animate-luma rounded-[50px]"
              style={{ boxShadow: `inset 0 0 0 ${px >= 90 ? 4 : 3}px var(--luma-ink)`, animationDelay: k ? "-1.25s" : undefined }}
            />
          ))}
        </span>
        {label !== "" && <span className={showLabel ? "text-[13px] text-ink-2" : "sr-only"}>{text}</span>}
      </span>
    );
  }
  if (variant === "dots")
    return (
      <span role="status" className={cn("inline-flex items-center gap-2 text-sm text-ink-2", className)}>
        <span aria-hidden className="inline-flex gap-[5px]">
          {[0, 150, 300].map((d) => (
            <i key={d} className="size-2 animate-dots rounded-full bg-accent" style={{ animationDelay: `${d}ms` }} />
          ))}
        </span>
        {label !== "" && <span className={showLabel ? undefined : "sr-only"}>{text}</span>}
      </span>
    );
  const big = size === "large" || size === "lg" || size === "md";
  return (
    <span role="status" className={cn("inline-flex flex-col items-center gap-3", className)}>
      <svg aria-hidden viewBox="0 0 100 100" className={cn("animate-spin text-accent [animation-duration:690ms]", big ? "size-20" : "size-4")}>
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-subtle)" strokeWidth={big ? 10 : 14} />
        <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth={big ? 10 : 14} strokeDasharray="264" strokeDashoffset="190" strokeLinecap="butt" />
      </svg>
      {label !== "" && <span className={showLabel ? "text-[13px] text-ink-2" : "sr-only"}>{text}</span>}
    </span>
  );
}

export function InlineLoading({ state, text, className }: { state: "active" | "finished" | "error"; text: ReactNode; className?: string }) {
  return (
    <span role="status" aria-live="polite" className={cn("inline-flex items-center gap-2 text-sm text-ink-2", className)}>
      {state === "active" && <Loading size="small" label="" />}
      {state === "finished" && <Check aria-hidden className="size-4 text-success" />}
      {state === "error" && <CircleAlert aria-hidden className="size-4 fill-danger text-bg" />}
      {text}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block rounded-md bg-[linear-gradient(90deg,var(--skeleton)_0%,var(--skeleton-hi)_40%,var(--skeleton)_80%)] bg-[length:300%_100%] animate-shimmer",
        className,
      )}
    />
  );
}

/* ---------- tooltips & popovers ---------- */

type Side = "top" | "bottom";

export function Tooltip({ label, children, side = "top", className }: { label: ReactNode; children: ReactNode; side?: Side; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      aria-describedby={id}
    >
      {children}
      <span
        id={id}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute start-1/2 z-40 w-max max-w-[260px] -translate-x-1/2 rounded-lg bg-inverse px-2.5 py-1.5 text-[12.5px] leading-[1.4] text-inverse-ink shadow-ui-2 transition-[opacity,translate] duration-[110ms] ease-entrance rtl:translate-x-1/2",
          side === "top" ? "bottom-full mb-2" : "top-full mt-2",
          open ? "translate-y-0 opacity-100" : cn("opacity-0", side === "top" ? "translate-y-[3px]" : "-translate-y-[3px]"),
          className,
        )}
      >
        {label}
      </span>
    </span>
  );
}

export function DefinitionTooltip({ term, definition }: { term: ReactNode; definition: ReactNode }) {
  return (
    <Tooltip label={definition} side="bottom">
      <button type="button" className="cursor-help border-b border-dotted border-ink-2 text-inherit">
        {term}
      </button>
    </Tooltip>
  );
}

export interface PopoverProps {
  trigger: (props: { onClick: () => void; "aria-expanded": boolean; "aria-controls": string }) => ReactNode;
  children: ReactNode;
  label: string;
  align?: "start" | "end";
  caret?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function Popover({ trigger, children, label, align = "start", caret = true, open, defaultOpen = false, onOpenChange, className }: PopoverProps) {
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const id = useId();
  const ref = useDismiss<HTMLSpanElement>(isOpen, () => setOpen(false));
  return (
    <span ref={ref} className="relative inline-flex">
      {trigger({ onClick: () => setOpen(!isOpen), "aria-expanded": isOpen, "aria-controls": id })}
      {isOpen && (
        <div
          id={id}
          role="dialog"
          aria-label={label}
          className={cn(
            "absolute top-full z-40 mt-2 w-72 rounded-box border border-line bg-layer-2 p-4 text-sm text-ink shadow-ui-3 animate-pop",
            align === "start" ? "start-0" : "end-0",
            className,
          )}
        >
          {caret && <span aria-hidden className={cn("absolute -top-[5px] size-2.5 rotate-45 border-s border-t border-line bg-layer-2", align === "start" ? "start-4" : "end-4")} />}
          {children}
        </div>
      )}
    </span>
  );
}

export function Toggletip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Popover
      label={label}
      trigger={(p) => (
        <button type="button" aria-label={label} {...p} className="inline-flex size-6 items-center justify-center rounded-full text-ink-2 hover:text-ink">
          <Info className="size-4" />
        </button>
      )}
    >
      <div className="-m-4 rounded-box bg-inverse p-4 text-inverse-ink">{children}</div>
    </Popover>
  );
}

export function AILabel({
  size = "md",
  inline,
  title,
  label,
  children,
}: {
  /** 20 / 26 / 32px tall. "xs" is kept as an alias of sm. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Plain violet text instead of the gradient pill. */
  inline?: boolean;
  title?: ReactNode;
  label?: string;
  children: ReactNode;
}) {
  const m = useMessages();
  return (
    <Popover
      label={typeof title === "string" ? title : m.aiExplained}
      trigger={(p) => (
        <button
          type="button"
          aria-label={label ?? m.aiShowExplanation}
          {...p}
          className={cn(
            "relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-full font-semibold leading-none transition-[box-shadow,transform] duration-[110ms] [&>svg]:text-[#8a3ffc]",
            inline
              ? "border-0 bg-transparent p-0 text-[#8a3ffc]"
              : cn(
                  "border border-transparent text-ink [background:linear-gradient(var(--background),var(--background))_padding-box,linear-gradient(120deg,var(--ss-blue-300),#8a3ffc,var(--ss-blue-500))_border-box] hover:shadow-[0_0_0_3px_color-mix(in_srgb,#8a3ffc_15%,transparent)]",
                  "after:absolute after:inset-0 after:animate-ai-shine after:bg-[linear-gradient(100deg,transparent_30%,rgb(255_255_255/.65)_50%,transparent_70%)] after:content-['']",
                  size === "xs" || size === "sm" ? "h-5 px-2 text-[11px]" : size === "lg" ? "h-8 px-2.5 text-[13px]" : "h-[26px] px-2.5 text-xs",
                ),
          )}
        >
          <Sparkles aria-hidden className={size === "xs" || size === "sm" ? "size-3" : "size-3.5"} />
          AI
        </button>
      )}
    >
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-xs text-ink-2">
          <Sparkles className="size-3.5 text-[#8a3ffc]" /> {title ?? m.aiExplained}
        </p>
        {children}
      </div>
    </Popover>
  );
}

export function Empty({
  icon,
  title,
  body,
  action,
  tone = "default",
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
  /** "error" tints the picture red. */
  tone?: "default" | "error";
  className?: string;
}) {
  return (
    <div className={cn("mx-auto flex w-full max-w-[380px] flex-col items-center gap-2 p-6 text-center", className)}>
      {icon && (
        <span
          aria-hidden
          className={cn(
            "mb-2 grid size-24 animate-float place-items-center rounded-3xl [&>svg]:size-11",
            tone === "error" ? "bg-danger-bg text-danger" : "bg-ss-blue-50 text-accent dark:bg-info-bg",
          )}
        >
          {icon}
        </span>
      )}
      <h3 className="text-xl font-normal text-heading">{title}</h3>
      {body && <p className="mb-2.5 text-sm text-ink-2">{body}</p>}
      {action}
    </div>
  );
}

/* ---------- tag ---------- */

export type TagType = "gray" | "blue" | "green" | "red" | "warm" | "cyan" | "outline";

const tagStyles: Record<TagType, string> = {
  gray: "bg-neutral-bg text-neutral-text",
  blue: "bg-info-bg text-info-text",
  green: "bg-success-bg text-success-text",
  red: "bg-danger-bg text-danger-text",
  warm: "bg-warning-bg text-warning-text",
  cyan: "bg-ss-blue-100 text-ss-blue-800 dark:bg-tint-2 dark:text-info-text",
  outline: "bg-transparent text-ink border border-line-2",
};

const tagSolid: Record<TagType, string> = {
  gray: "bg-neutral-strong text-white",
  blue: "bg-primary text-white",
  green: "bg-success-strong text-white",
  red: "bg-danger-strong text-white",
  warm: "bg-warning-strong text-white",
  cyan: "bg-ss-blue-700 text-white",
  outline: "bg-transparent text-ink border border-line-2",
};

export interface TagProps {
  type?: TagType;
  children: ReactNode;
  /** Shows a dismiss button. */
  onDismiss?: () => void;
  /** Name for the dismiss button when children isn't plain text. */
  dismissLabel?: string;
  size?: "sm" | "md" | "lg";
  /** Solid badge: white text on the strong colour. */
  solid?: boolean;
  /** A small leading status dot. */
  dot?: boolean;
  /** Makes the tag a toggle button (filter chip). */
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  className?: string;
}

export function Tag({ type = "gray", children, onDismiss, dismissLabel, size = "md", solid, dot, selected = false, onSelectedChange, className }: TagProps) {
  const m = useMessages();
  const cls = cn(
    "inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-[110ms]",
    size === "sm" ? "h-5 px-2 text-[11px]" : size === "md" ? "h-6 px-2.5 text-xs" : "h-8 px-3 text-[13px]",
    onSelectedChange
      ? cn("border", selected ? "border-primary bg-primary text-white" : "border-line-2 bg-transparent text-ink hover:bg-hover")
      : solid
        ? tagSolid[type]
        : tagStyles[type],
    className,
  );
  if (onSelectedChange)
    return (
      <button type="button" aria-pressed={selected} onClick={() => onSelectedChange(!selected)} className={cls}>
        {children}
      </button>
    );
  return (
    <span className={cn(cls, onDismiss && "pe-0.5", onDismiss && "animate-pop")}>
      {dot && !solid && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
      {onDismiss && (
        <button
          type="button"
          aria-label={m.dismiss(dismissLabel ?? (typeof children === "string" ? children : "tag"))}
          onClick={onDismiss}
          className="-me-1 inline-flex size-[18px] items-center justify-center rounded-full transition-[background-color,transform] duration-[110ms] hover:bg-[color-mix(in_srgb,currentColor_16%,transparent)] active:scale-[.88]"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}
