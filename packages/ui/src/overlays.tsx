"use client";

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AlertTriangle, ChevronDown, Info, X } from "./icons.js";
import { cn } from "./utils.js";
import { useControllableState, useFocusTrap } from "./hooks.js";
import { useMessages } from "./locale.js";

/* Overlays: rounded, soft shadow, sentence-case footers */

function useEsc(open: boolean, onClose: () => void) {
  const cb = useRef(onClose);
  useEffect(() => {
    cb.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && cb.current();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);
}

const base = "inline-flex h-9 items-center justify-center gap-2 rounded-box px-4 text-sm transition-[background-color,border-color,color,transform] duration-[110ms] ease-standard active:scale-[.97] disabled:opacity-60";
const btn = {
  primary: `${base} bg-primary text-on-color hover:bg-primary-hover active:bg-primary-active`,
  outline: `${base} border border-line-2 bg-bg text-heading shadow-[0_1px_2px_rgb(16_24_40/0.05)] hover:bg-hover active:bg-press`,
  danger: `${base} bg-danger-strong text-white hover:bg-[#991b1b] active:bg-[#7f1d1d]`,
  ghost: `${base} px-3 text-link hover:bg-hover active:bg-press`,
};

export interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  /**
   * Runs when the action button is pressed. The dialog closes afterwards. If it
   * returns a promise, the buttons wait for it, and the dialog stays open if it rejects.
   */
  onAction: () => void | Promise<unknown>;
  /** Runs when the user cancels (button, Escape). The dialog closes either way. */
  onCancel?: () => void;
  cancelText?: ReactNode;
  actionText?: ReactNode;
  /** "danger" (default) for destructive actions. */
  tone?: "danger" | "primary";
  /** default: 512px, text beside the icon. sm: 320px, centred, two equal buttons. */
  size?: "default" | "sm";
  /** The icon tile. Pass false to hide it. Defaults to a warning or info icon. */
  media?: ReactNode | false;
  /** Shows a close (×) button in the corner. */
  closeButton?: boolean;
  /** Extra content under the text, such as a "type the name to confirm" field. */
  children?: ReactNode;
  /** Disables the action button, e.g. until the confirmation text matches. */
  actionDisabled?: boolean;
  /** Renders the card in place, without the overlay: for previews and docs. */
  inline?: boolean;
  className?: string;
}

export function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  onAction,
  onCancel,
  cancelText,
  actionText,
  tone = "danger",
  size = "default",
  media,
  closeButton,
  children,
  actionDisabled,
  inline,
  className,
}: AlertDialogProps) {
  const m = useMessages();
  const [busy, setBusy] = useState(false);
  const cancel = () => {
    if (busy) return;
    onCancel?.();
    onOpenChange(false);
  };
  const act = async () => {
    try {
      const r = onAction();
      if (r && typeof (r as Promise<unknown>).then === "function") {
        setBusy(true);
        await r;
      }
      onOpenChange(false);
    } catch {
      /* keep the dialog open so the user can retry; show the error yourself */
    } finally {
      setBusy(false);
    }
  };
  useEsc(open && !inline, cancel);
  const ref = useFocusTrap<HTMLDivElement>(open && !inline, "[data-cancel]");
  const id = useId();
  if (!open) return null;
  const sm = size === "sm";
  const icon = media === false ? null : (media ?? (tone === "danger" ? <AlertTriangle /> : <Info />));
  const card = (
    <div
      ref={inline ? undefined : ref}
      role="alertdialog"
      aria-modal={inline ? undefined : "true"}
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      aria-busy={busy || undefined}
      className={cn(
        "relative grid w-full gap-4 rounded-box border border-line bg-bg text-start text-sm shadow-[0_25px_50px_-12px_rgb(0_0_0/0.25)] dark:shadow-[0_25px_50px_-12px_rgb(0_0_0/0.6)]",
        sm ? "max-w-[320px] p-4" : "max-w-[512px] p-6",
        !inline && "animate-dialog",
        className,
      )}
    >
      {closeButton && (
        <button type="button" aria-label={m.close} onClick={cancel} className="absolute end-4 top-4 inline-grid size-7 place-items-center rounded-md text-ink-3 opacity-70 transition-[opacity,background-color,transform] hover:bg-layer hover:opacity-100 active:scale-95">
          <X className="size-4" />
        </button>
      )}
      <div className={cn("grid gap-1.5", sm || !icon ? "justify-items-center text-center" : "grid-cols-[auto_1fr] gap-x-4", !sm && !icon && "justify-items-start text-start")}>
        {icon && (
          <span
            aria-hidden
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-lg [&>svg]:size-6",
              sm ? "mb-2" : "row-span-2",
              tone === "danger" ? "bg-danger-bg text-danger" : "bg-info-bg text-info",
            )}
          >
            {icon}
          </span>
        )}
        <h2 id={`${id}-t`} className={cn("text-base font-semibold leading-snug tracking-[-0.01em] text-heading", closeButton && !sm && "pe-8")}>
          {title}
        </h2>
        <div id={`${id}-d`} className={cn("text-ink-2 [text-wrap:balance]", !sm && icon && "col-start-2")}>
          {description}
        </div>
      </div>
      {children}
      <div
        className={cn(
          "mt-2 gap-2 rounded-b-box border-t border-line bg-[color-mix(in_srgb,var(--layer)_60%,var(--background))] p-4",
          sm ? "-mx-4 -mb-4 grid grid-cols-2" : "-mx-6 -mb-6 flex flex-col-reverse sm:flex-row sm:justify-end",
        )}
      >
        <button type="button" data-cancel disabled={busy} onClick={cancel} className={btn.outline}>
          {cancelText ?? m.cancel}
        </button>
        <button type="button" disabled={busy || actionDisabled} onClick={act} className={cn(tone === "danger" ? btn.danger : btn.primary, "disabled:cursor-not-allowed")}>
          {busy && <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {actionText ?? m.delete}
        </button>
      </div>
    </div>
  );
  if (inline) return card;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[4px] animate-fade dark:bg-black/70">
      {card}
    </div>
  );
}

interface PanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** A small line above the title. */
  eyebrow?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Card width: 380 / 480 / 640px. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * The card that rises from the bottom of the screen and settles in the middle,
 * over a blurred page. Drag the handle down (or press Escape) to close it.
 */
function RisePanel({ open, onOpenChange, title, description, eyebrow, children, footer, size = "md", className }: PanelProps) {
  const m = useMessages();
  const close = () => onOpenChange(false);
  useEsc(open, close);
  const ref = useFocusTrap<HTMLDivElement>(open);
  const id = useId();
  const [dy, setDy] = useState(0);
  if (!open) return null;
  const grab = (e: ReactPointerEvent) => {
    const y0 = e.clientY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => setDy(Math.max(0, ev.clientY - y0));
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDy(0);
      if (ev.clientY - y0 > 110) close();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const item = (i: number) => ({ className: "animate-rise-item", style: { animationDelay: `${140 + i * 55}ms` } });
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgb(15_23_42/0.34)] p-4 backdrop-blur-[6px] animate-rise-scrim dark:bg-black/50"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        style={dy ? { transform: `translateY(${dy}px)`, transition: "none" } : undefined}
        className={cn(
          "relative flex max-h-[calc(100vh-48px)] flex-col rounded-box border border-line bg-bg text-sm text-ink shadow-[0_30px_80px_rgb(15_23_42/0.28),0_6px_18px_rgb(15_23_42/0.12)] transition-transform duration-200 animate-rise-up",
          size === "sm" ? "w-[min(380px,100%)]" : size === "lg" ? "w-[min(640px,100%)]" : "w-[min(480px,100%)]",
          className,
        )}
      >
        <div aria-hidden onPointerDown={grab} className="mx-auto mt-2.5 h-[5px] w-11 shrink-0 cursor-grab touch-none rounded-full bg-line-2" />
        <header {...item(0)} className={cn(item(0).className, "flex items-start gap-3 pb-1 pe-4 ps-[22px] pt-3")}>
          <div className="flex-1">
            {eyebrow && <small className="block text-xs text-ink-3">{eyebrow}</small>}
            <h2 id={`${id}-t`} className="text-[19px] font-semibold text-heading">
              {title}
            </h2>
            {description && <p className="mt-1 text-[13.5px] text-ink-2">{description}</p>}
          </div>
          <button type="button" aria-label={m.close} onClick={close} className="inline-grid size-8 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-hover hover:text-ink">
            <X className="size-4" />
          </button>
        </header>
        <div {...item(1)} className={cn(item(1).className, "grid gap-3.5 overflow-auto px-[22px] pb-[18px] pt-3")}>
          {children}
        </div>
        {footer && (
          <footer {...item(2)} className={cn(item(2).className, "flex justify-end gap-2 px-4 pb-4 pt-3")}>
            {footer}
          </footer>
        )}
      </section>
    </div>
  );
}

/**
 * A panel for a short task, such as editing a record. By default it is the
 * centred card that rises from the bottom; pass side "right" or "left" for a
 * full-height panel on that edge.
 */
export function Sheet({ side = "center", ...props }: PanelProps & { side?: "center" | "right" | "left" }) {
  const { open, onOpenChange, title, description, children, footer, className } = props;
  const m = useMessages();
  const close = () => onOpenChange(false);
  useEsc(open && side !== "center", close);
  const ref = useFocusTrap<HTMLDivElement>(open && side !== "center");
  const id = useId();
  if (side === "center") return <RisePanel {...props} />;
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-overlay animate-fade" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        className={cn(
          "absolute inset-y-0 flex w-[min(420px,92vw)] flex-col bg-bg shadow-ui-3 animate-slide-in",
          side === "right" ? "end-0" : "start-0 [animation-direction:reverse]",
          className,
        )}
      >
        <div className="relative border-b border-line px-5 pt-[18px] pb-3.5 pe-14">
          <h2 id={`${id}-t`} className="text-lg font-normal text-heading">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-ink-2">{description}</p>}
          <button type="button" aria-label={m.close} onClick={close} className="absolute end-4 top-4 inline-flex size-8 items-center justify-center rounded-lg text-ink-3 transition-[background-color,color,transform] duration-[110ms] hover:bg-hover hover:text-ink active:scale-95">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-auto px-5 py-[18px]">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-4 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}

/** A card that rises from the bottom for a quick choice or setting. Drag its handle down to close it. */
export function Drawer({ size = "sm", ...props }: PanelProps) {
  return <RisePanel size={size} {...props} />;
}

export function HoverCard({ trigger, children, openDelay = 300, closeDelay = 150, className }: { trigger: ReactNode; children: ReactNode; openDelay?: number; closeDelay?: number; className?: string }) {
  const [open, setOpen] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const show = () => {
    clearTimeout(t.current);
    t.current = setTimeout(() => setOpen(true), openDelay);
  };
  const hide = () => {
    clearTimeout(t.current);
    t.current = setTimeout(() => setOpen(false), closeDelay);
  };
  return (
    <span className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide} onFocus={() => setOpen(true)} onBlur={hide}>
      {trigger}
      {open && (
        <div onMouseEnter={() => clearTimeout(t.current)} onMouseLeave={hide} className={cn("absolute start-0 top-full z-40 mt-2 w-[290px] rounded-box border border-line bg-bg p-4 text-sm shadow-ui-3 animate-pop", className)}>
          {children}
        </div>
      )}
    </span>
  );
}

/* ---------- layout primitives ---------- */

export function AspectRatio({ ratio, children, className }: { ratio: number; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative w-full overflow-hidden rounded-box", className)} style={{ aspectRatio: ratio }}>
      {children}
    </div>
  );
}

export interface CollapsibleProps {
  title: ReactNode;
  /** Always visible, above the part that opens. */
  preview?: ReactNode;
  /** The part that opens and closes. */
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  showText?: ReactNode;
  hideText?: ReactNode;
  /** text: a "Show" button under the title. icon: a chevron button beside it. */
  trigger?: "text" | "icon";
  className?: string;
}

export function Collapsible({ title, preview, children, open, defaultOpen = false, onOpenChange, showText, hideText, trigger = "text", className }: CollapsibleProps) {
  const m = useMessages();
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const id = useId();
  const label = isOpen ? (hideText ?? m.hide) : (showText ?? m.showMore);
  const chev = <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-[240ms] ease-expressive", isOpen && "rotate-180")} />;
  return (
    <div className={cn("grid w-full max-w-[420px] gap-1.5 rounded-box border border-line bg-bg px-4 py-3.5 text-sm text-ink", className)}>
      {trigger === "icon" ? (
        <div className="flex items-center justify-between gap-4">
          <b className="font-semibold text-heading">{title}</b>
          <button type="button" aria-expanded={isOpen} aria-controls={id} aria-label={typeof label === "string" ? label : undefined} onClick={() => setOpen(!isOpen)} className="inline-grid size-8 place-items-center rounded-lg text-ink-2 hover:bg-hover hover:text-ink">
            {chev}
          </button>
        </div>
      ) : (
        <>
          <b className="font-semibold text-heading">{title}</b>
          <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)} className={cn(btn.ghost, "h-8 justify-self-start px-2 text-[13px]")}>
            {label}
            {chev}
          </button>
        </>
      )}
      {preview}
      <div id={id} inert={!isOpen} className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <div className="grid gap-2 pt-2">{children}</div>
        </div>
      </div>
    </div>
  );
}

export interface ResizableProps {
  start: ReactNode;
  end: ReactNode;
  /** Size of the first panel, in percent. */
  size?: number;
  defaultSize?: number;
  onSizeChange?: (size: number) => void;
  min?: number;
  max?: number;
  /** horizontal: side by side. vertical: stacked. */
  direction?: "horizontal" | "vertical";
  label?: string;
  className?: string;
}

export function Resizable({ start, end, size, defaultSize = 40, onSizeChange, min = 15, max = 85, direction = "horizontal", label, className }: ResizableProps) {
  const m = useMessages();
  const [pct, setPct] = useControllableState(size, defaultSize, onSizeChange);
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const v = direction === "vertical";
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const isRtl = () => !!box.current && getComputedStyle(box.current).direction === "rtl";
  const drag = (e: ReactPointerEvent) => {
    const el = box.current;
    if (!el) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
    const rtl = isRtl();
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const k = v ? (ev.clientY - r.top) / r.height : (rtl ? r.right - ev.clientX : ev.clientX - r.left) / r.width;
      setPct(clamp(k * 100));
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  return (
    <div ref={box} className={cn("flex h-[260px] w-full overflow-hidden rounded-box border border-line bg-bg text-sm text-ink", v && "flex-col", className)}>
      <div style={{ flex: `0 0 ${pct}%` }} className="min-h-0 min-w-0 overflow-auto p-3.5">
        {start}
      </div>
      <div
        role="separator"
        aria-orientation={v ? "horizontal" : "vertical"}
        aria-valuenow={Math.round(pct)}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label={label ?? m.resizePanels}
        tabIndex={0}
        data-drag={dragging || undefined}
        onPointerDown={drag}
        onDoubleClick={() => setPct(defaultSize)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 2;
          const d = v ? { ArrowDown: 1, ArrowUp: -1 }[e.key] : { ArrowRight: isRtl() ? -1 : 1, ArrowLeft: isRtl() ? 1 : -1 }[e.key];
          if (d) {
            e.preventDefault();
            setPct((p) => clamp(p + d * step));
          }
          if (e.key === "Home") setPct(min);
          if (e.key === "End") setPct(max);
        }}
        className={cn(
          "group relative flex-none touch-none outline-none",
          v ? "h-[9px] cursor-row-resize" : "w-[9px] cursor-col-resize",
        )}
      >
        <span aria-hidden className={cn("absolute bg-line transition-[background-color,inset] duration-[110ms] group-hover:bg-focus group-focus-visible:bg-focus group-data-[drag]:bg-focus", v ? "inset-x-0 inset-y-1 group-hover:inset-y-[3px]" : "inset-x-1 inset-y-0 group-hover:inset-x-[3px]")} />
        <span aria-hidden className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-line-2 transition-colors group-hover:bg-focus group-focus-visible:bg-focus group-data-[drag]:bg-focus", v ? "h-1 w-6" : "h-6 w-1")} />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto p-3.5">{end}</div>
    </div>
  );
}

export function ScrollArea({ children, className, label, maxHeight, fades = true }: { children: ReactNode; className?: string; label?: string; /** Height before it scrolls, e.g. 220. */ maxHeight?: number | string; /** Soft fades at the edges that still have content. Defaults to true. */ fades?: boolean }) {
  const m = useMessages();
  const vp = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ top: false, bottom: false });
  const check = () => {
    const el = vp.current;
    if (!el) return;
    setEdge({ top: el.scrollTop > 4, bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4 });
  };
  useEffect(check, []);
  return (
    <div className={cn("relative overflow-hidden rounded-box border border-line bg-bg", className)}>
      <div ref={vp} tabIndex={0} role="region" aria-label={label ?? m.scrollableRegion} onScroll={fades ? check : undefined} style={{ maxHeight }} className="scroll-slim h-full overflow-auto">
        {children}
      </div>
      {fades && (
        <>
          <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-[var(--background)] to-transparent transition-opacity duration-150", edge.top ? "opacity-100" : "opacity-0")} />
          <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-[var(--background)] to-transparent transition-opacity duration-150", edge.bottom ? "opacity-100" : "opacity-0")} />
        </>
      )}
    </div>
  );
}

export function Separator({ orientation = "horizontal", decorative = true, label, className }: { orientation?: "horizontal" | "vertical"; decorative?: boolean; /** Text in the middle of a horizontal line, such as "or". */ label?: ReactNode; className?: string }) {
  if (label && orientation === "horizontal")
    return (
      <div role={decorative ? "none" : "separator"} className={cn("flex items-center gap-3 text-xs text-ink-3", className)}>
        <span className="h-px flex-1 bg-line" />
        <span>{label}</span>
        <span className="h-px flex-1 bg-line" />
      </div>
    );
  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      className={cn("shrink-0 bg-line", orientation === "horizontal" ? "h-px w-full" : "h-full w-px", className)}
    />
  );
}
