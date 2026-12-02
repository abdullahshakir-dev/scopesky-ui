"use client";

import { forwardRef, isValidElement, useEffect, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Check, Copy } from "./icons.js";
import { cn, copyText, normalizeOptions, type SelectOption } from "./utils.js";
import { useControllableState } from "./hooks.js";
import { useMessages } from "./locale.js";

export type ButtonKind =
  | "primary"
  | "secondary"
  | "tertiary"
  | "ghost"
  | "danger"
  | "danger--tertiary"
  | "danger--ghost";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

const kinds: Record<ButtonKind, string> = {
  primary: "border-transparent bg-primary text-on-color hover:bg-primary-hover active:bg-primary-active",
  secondary: "border-transparent bg-secondary text-white hover:bg-secondary-hover active:bg-secondary-active",
  tertiary:
    "border-tertiary-border text-tertiary-text bg-transparent hover:border-primary hover:bg-primary hover:text-white active:border-primary-hover active:bg-primary-hover active:text-white dark:hover:border-ss-blue-300 dark:hover:bg-ss-blue-300 dark:hover:text-[#04202e]",
  ghost: "border-transparent text-link bg-transparent hover:bg-hover active:bg-press",
  danger: "border-transparent bg-danger-strong text-white hover:bg-[#991b1b] active:bg-[#7f1d1d]",
  "danger--tertiary":
    "border-danger text-danger bg-transparent hover:border-danger-strong hover:bg-danger-strong hover:text-white active:bg-[#7f1d1d]",
  "danger--ghost": "border-transparent text-danger bg-transparent hover:bg-danger-bg active:bg-danger-bg",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 text-[13px]",
  md: "h-10 text-sm",
  lg: "h-12 text-sm",
  xl: "h-16 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: ButtonKind;
  size?: ButtonSize;
  icon?: ReactNode;
  iconOnly?: boolean;
  full?: boolean;
  /** Count shown in a red badge on the corner (icon buttons). Hidden at 0. */
  badge?: number;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { kind = "primary", size = "lg", icon, iconOnly, full, badge, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "relative isolate inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-box border font-normal leading-none",
        "transition-[background-color,border-color,color,box-shadow,transform] duration-[110ms] ease-standard active:scale-[.97] active:duration-[70ms]",
        "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]",
        "disabled:pointer-events-none disabled:border-transparent disabled:bg-layer-hover disabled:text-ink-3 disabled:opacity-100",
        kinds[kind],
        sizes[size],
        iconOnly ? (size === "sm" ? "w-8" : size === "md" ? "w-10" : size === "lg" ? "w-12" : "w-16") : cn("gap-2.5", size === "sm" ? "px-3" : size === "xl" ? "px-5" : size === "lg" ? "px-[18px]" : "px-4"),
        full && "w-full",
        className,
      )}
      aria-label={iconOnly && typeof children === "string" ? (badge ? `${children} (${badge})` : children) : rest["aria-label"]}
      title={iconOnly && typeof children === "string" ? children : rest.title}
      {...rest}
    >
      {iconOnly ? icon : (
        <>
          {/* A single element child (an icon + text group, say) is centered; text keeps inline flow so its spaces survive. */}
          <span className={isValidElement(children) ? "inline-flex items-center" : undefined}>{children}</span>
          {icon && <span className="inline-flex size-4 items-center justify-center [&>svg]:size-4">{icon}</span>}
        </>
      )}
      {!!badge && badge > 0 && (
        <span
          aria-hidden
          className="absolute -end-1.5 -top-1.5 box-content grid h-4 min-w-4 place-items-center rounded-[10px] border-2 border-layer bg-danger-strong px-[3px] text-[10.5px] font-semibold leading-none tabular-nums text-white animate-[pop_240ms_var(--ss-ease-spring)]"
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </button>
  );
});

export interface ButtonGroupProps {
  options: readonly SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** A row of joined buttons where one is selected: the selected one is primary, the rest tertiary. */
export function ButtonGroup({ options, value, defaultValue, onValueChange, label, size = "md", className }: ButtonGroupProps) {
  const opts = normalizeOptions(options);
  const [v, setV] = useControllableState(value, defaultValue ?? opts[0]?.value ?? "", onValueChange);
  return (
    <div role="group" aria-label={label} className={cn("inline-flex overflow-hidden rounded-box border border-tertiary-border", className)}>
      {opts.map((o, i) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={v === o.value}
          disabled={o.disabled}
          onClick={() => setV(o.value)}
          className={cn(
            "px-4 text-sm transition-[background-color,color] duration-[110ms] ease-standard focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed disabled:text-placeholder",
            size === "sm" ? "h-8 text-[13px]" : size === "lg" ? "h-12" : "h-10",
            i > 0 && "border-s border-tertiary-border",
            v === o.value ? "bg-primary text-white" : "bg-transparent text-tertiary-text hover:bg-hover",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface ToggleButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Accessible name and tooltip; the button usually shows only an icon. */
  label: string;
  children: ReactNode;
}

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { pressed, defaultPressed = false, onPressedChange, label, children, className, ...rest },
  ref,
) {
  const [p, setP] = useControllableState(pressed, defaultPressed, onPressedChange);
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={p}
      aria-label={label}
      title={label}
      onClick={() => setP(!p)}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-box border transition-[background-color,border-color,color,transform] duration-[110ms] ease-standard active:scale-[.94] [&>svg]:transition-transform [&>svg]:duration-150 [&>svg]:ease-spring disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:size-4",
        p ? "border-ss-blue-100 bg-ss-blue-100 text-ss-blue-800 dark:border-info-bg dark:bg-info-bg dark:text-info-text [&>svg]:scale-110" : "border-transparent bg-transparent text-link hover:bg-hover active:bg-press",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});

export function CopyButton({ value, label, onCopy, className }: { value: string; label?: string; onCopy?: (ok: boolean) => void; className?: string }) {
  const m = useMessages();
  const [done, setDone] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const name = done ? m.copied : (label ?? m.copy);
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(value);
        onCopy?.(ok);
        if (!ok) return;
        setDone(true);
        clearTimeout(t.current);
        t.current = setTimeout(() => setDone(false), 1600);
      }}
      aria-label={name}
      title={name}
      className={cn("relative inline-flex size-8 items-center justify-center rounded-lg text-ink-2 transition-[background-color,color,transform] duration-[110ms] hover:bg-hover hover:text-ink active:scale-90", className)}
    >
      <span key={done ? "ok" : "copy"} className={cn("inline-grid transition-transform duration-150 ease-spring", done && "scale-[1.15] text-success animate-[pop_240ms_var(--ss-ease-spring)]")}>
        {done ? <Check className="size-4" /> : <Copy className="size-4" />}
      </span>
      <span aria-live="polite" className="sr-only">
        {done ? m.copied : ""}
      </span>
    </button>
  );
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  inline?: boolean;
  icon?: ReactNode;
}

/** A styled <a>. Every anchor prop (href, target, onClick, ref …) passes through. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ inline, icon, className, children, ...rest }, ref) {
  return (
    <a
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1 bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-[position:0_100%] bg-no-repeat text-sm text-link transition-[background-size,color] duration-150 ease-standard hover:bg-[length:100%_1px] hover:text-link-hover rtl:bg-[position:100%_100%] [&_svg]:transition-transform hover:[&_svg]:translate-x-0.5 hover:[&_svg]:-translate-y-0.5",
        inline && "underline",
        className,
      )}
      {...rest}
    >
      {children}
      {icon && <span className="[&>svg]:size-4">{icon}</span>}
    </a>
  );
});
