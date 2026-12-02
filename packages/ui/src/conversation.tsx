"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, Check, CheckCircle2, ChevronDown, Circle, CircleX, Copy, Sparkles, ThumbsDown, ThumbsUp, User } from "./icons.js";
import { cn, copyText } from "./utils.js";
import { useControllableState } from "./hooks.js";
import { useMessages } from "./locale.js";

/* ---------- bubble ---------- */

export interface BubbleProps {
  from?: "me" | "them";
  children: ReactNode;
  /** Small line under the text, usually the time. */
  meta?: ReactNode;
  /** Delivery state for your own messages: one clock, one tick, or two blue ticks. */
  status?: "sending" | "sent" | "read";
  /** A reaction chip on the corner, such as "👍". */
  reaction?: ReactNode;
  tone?: "default" | "error";
  className?: string;
}

export function Bubble({ from = "them", children, meta, status, reaction, tone, className }: BubbleProps) {
  const m = useMessages();
  return (
    <div
      className={cn(
        "relative w-fit max-w-[min(78%,420px)] animate-bub-in break-words rounded-2xl px-3.5 py-2.5 text-sm leading-normal",
        from === "me" ? "self-end rounded-ee-[4px] bg-primary text-white" : "self-start rounded-es-[4px] bg-layer-hover text-ink",
        tone === "error" && "border border-danger bg-danger-bg text-danger-text",
        reaction && "mb-3",
        className,
      )}
    >
      {children}
      {(meta || status) && (
        <div className="mt-1 flex items-center justify-end gap-1 text-[11px] opacity-75">
          {meta}
          {status === "sending" && <span className="inline-block size-3 rounded-full border-[1.5px] border-current border-t-transparent" aria-label={m.sending} />}
          {status === "sent" && <Check aria-label={m.sent} className="size-3.5" />}
          {status === "read" && (
            <span aria-label={m.read} className="inline-flex text-ss-blue-200">
              <Check className="size-3.5" />
              <Check className="-ms-[9px] size-3.5" />
            </span>
          )}
        </div>
      )}
      {reaction && <span className="absolute -bottom-3 end-2 inline-flex h-[22px] animate-pop items-center rounded-full border border-line bg-bg px-1.5 text-xs">{reaction}</span>}
    </div>
  );
}

/** Three bouncing dots: the other person is typing. */
export function Typing({ className }: { className?: string }) {
  const m = useMessages();
  return (
    <div role="status" aria-label={m.typing} className={cn("inline-flex gap-1 self-start rounded-2xl bg-layer-hover px-3.5 py-3", className)}>
      {[0, 150, 300].map((d) => (
        <i key={d} className="size-[7px] animate-dots rounded-full bg-ink-3" style={{ animationDelay: `${d}ms` }} />
      ))}
    </div>
  );
}

/* ---------- marker ---------- */

export function Marker({ variant = "divider", icon, children, className }: { variant?: "divider" | "unread" | "event" | "status" | "system"; icon?: ReactNode; children: ReactNode; className?: string }) {
  if (variant === "divider" || variant === "unread" || variant === "event")
    return (
      <div
        role={variant === "unread" ? "status" : "separator"}
        className={cn("flex w-full items-center gap-3 text-xs", variant === "unread" ? "animate-msg-in font-semibold text-danger-text" : "text-ink-3", className)}
      >
        <span className={cn("h-px flex-1", variant === "unread" ? "bg-danger" : "bg-line")} />
        {variant === "event" ? <span className="inline-flex items-center gap-1.5 rounded-xl bg-layer-hover px-2.5 py-1 text-ink-2 [&>svg]:size-3.5">{icon}{children}</span> : children}
        <span className={cn("h-px flex-1", variant === "unread" ? "bg-danger" : "bg-line")} />
      </div>
    );
  if (variant === "status")
    return (
      <p className={cn("mx-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-success-bg px-3 py-1 text-xs text-success-text", className)}>
        <Check className="size-3" />
        {children}
      </p>
    );
  return <p className={cn("text-center text-xs text-ink-2", className)}>{children}</p>;
}

/* ---------- message ---------- */

export interface MessageProps {
  name: ReactNode;
  time: ReactNode;
  children: ReactNode;
  /** Written by the assistant: gradient icon, an "AI" tag and helpful / not helpful buttons. */
  ai?: boolean;
  /** Icon in the 32px tile. Defaults to a person, or sparkles for AI. */
  icon?: ReactNode;
  /** Long text starts cut to two lines with a "Show more" button. */
  collapsible?: boolean;
  /** Text the copy button copies. Defaults to children when they are plain text. */
  text?: string;
  /** AI only: was it helpful? true = up, false = down, null = no answer. */
  feedback?: boolean | null;
  defaultFeedback?: boolean | null;
  onFeedbackChange?: (feedback: boolean | null) => void;
  /** Extra buttons in the footer, such as "Use this reply". */
  actions?: ReactNode;
  className?: string;
}

export function Message({ name, time, children, ai, icon, collapsible, text, feedback, defaultFeedback = null, onFeedbackChange, actions, className }: MessageProps) {
  const m = useMessages();
  const [fb, setFb] = useControllableState<boolean | null>(feedback, defaultFeedback, onFeedbackChange);
  const [cut, setCut] = useState(!!collapsible);
  const [copied, setCopied] = useState(false);
  const copySource = text ?? (typeof children === "string" ? children : undefined);
  const mini = "inline-grid size-7 place-items-center rounded-md text-ink-2 transition-colors hover:bg-layer-hover hover:text-ink";
  return (
    <article tabIndex={0} className={cn("group relative flex w-full max-w-[520px] gap-3 rounded-box p-3 text-sm outline-none transition-colors duration-[110ms] hover:bg-hover focus-within:bg-hover", className)}>
      <span aria-hidden className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] [&>svg]:size-4", ai ? "bg-[linear-gradient(135deg,var(--ss-blue-300),#8a3ffc)] text-white" : "bg-ss-blue-50 text-primary dark:bg-info-bg dark:text-info")}>
        {icon ?? (ai ? <Sparkles /> : <User />)}
      </span>
      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-2 text-[13px]">
          <b className="font-semibold text-heading">{name}</b>
          {ai && <span className="inline-flex h-5 items-center rounded-full bg-[linear-gradient(120deg,#e8daff,#cdebfa)] px-2 text-[11px] font-medium text-[#4a1d96]">AI</span>}
          <time className="text-ink-3">{time}</time>
        </header>
        <div className={cn("mt-1 overflow-hidden leading-[1.6] text-ink", cut && "max-h-[3.2em] [mask-image:linear-gradient(#000_40%,transparent)]")}>{children}</div>
        {collapsible && (
          <button type="button" aria-expanded={!cut} onClick={() => setCut(!cut)} className="mt-1 h-7 rounded-md px-0 text-[13px] text-link hover:underline">
            {cut ? m.showMore : m.showLess}
          </button>
        )}
        {(ai || actions) && (
          <div className="mt-1.5 flex items-center gap-0.5">
            {ai && (
              <>
                <button type="button" aria-label={m.helpful} aria-pressed={fb === true} onClick={() => setFb(fb === true ? null : true)} className={cn(mini, fb === true && "text-primary")}>
                  <ThumbsUp className="size-4" />
                </button>
                <button type="button" aria-label={m.notHelpful} aria-pressed={fb === false} onClick={() => setFb(fb === false ? null : false)} className={cn(mini, fb === false && "text-primary")}>
                  <ThumbsDown className="size-4" />
                </button>
              </>
            )}
            {actions && <span className="ms-2 flex items-center gap-2">{actions}</span>}
          </div>
        )}
      </div>
      {copySource !== undefined && (
        <div className="absolute -top-3.5 end-2.5 flex translate-y-1 gap-0.5 rounded-lg border border-line bg-bg p-0.5 opacity-0 shadow-ui-1 transition-[opacity,transform] duration-[110ms] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <button
            type="button"
            aria-label={copied ? m.copied : m.copyMessage}
            title={copied ? m.copied : m.copyMessage}
            onClick={async () => {
              if (await copyText(copySource)) {
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }
            }}
            className={mini}
          >
            {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
          </button>
        </div>
      )}
    </article>
  );
}

/* ---------- message scroller ---------- */

/** A scrolling message list that starts at the bottom and follows new messages while the reader is there. */
export function MessageScroller({ children, label, height = 280, className }: { children: ReactNode; label?: string; /** Height of the thread in px. */ height?: number; className?: string }) {
  const m = useMessages();
  const ref = useRef<HTMLDivElement>(null);
  const [unseen, setUnseen] = useState(false);
  const stick = useRef(true);
  const count = Children.count(children);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (stick.current) el.scrollTop = el.scrollHeight;
    // A message arrived while the reader was scrolled up.
    else setUnseen(true);
  }, [count]);
  return (
    <div className={cn("relative w-full max-w-[480px] overflow-hidden rounded-box border border-line bg-bg", className)}>
      <div
        ref={ref}
        role="log"
        aria-live="polite"
        aria-label={label ?? m.conversation}
        tabIndex={0}
        style={{ height }}
        onScroll={(e) => {
          const el = e.currentTarget;
          const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
          stick.current = bottom;
          if (bottom) setUnseen(false);
        }}
        className="scroll-slim flex flex-col gap-2.5 overflow-y-auto scroll-smooth p-3.5"
      >
        {children}
      </div>
      <button
        type="button"
        tabIndex={unseen ? 0 : -1}
        aria-hidden={!unseen}
        onClick={() => {
          const el = ref.current;
          if (el) el.scrollTop = el.scrollHeight;
          setUnseen(false);
        }}
        className={cn(
          "absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full bg-primary px-3 text-[13px] text-white shadow-ui-2 transition-[opacity,transform] duration-150 ease-entrance hover:bg-primary-hover",
          unseen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <ArrowDown className="size-4" />
        {m.newMessages}
      </button>
    </div>
  );
}

/* ---------- trace ---------- */

export interface TraceStep {
  label: ReactNode;
  detail?: ReactNode;
  state: "done" | "running" | "pending" | "failed";
}

export function Trace({
  steps,
  summary,
  icon = <Sparkles className="text-[#8a3ffc]" />,
  open,
  defaultOpen = true,
  onOpenChange,
  className,
}: {
  steps: readonly TraceStep[];
  /** The header text. Defaults to "Checked 2 of 4 steps". */
  summary?: ReactNode;
  /** Shown before the summary. Pass null for none. */
  icon?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  const m = useMessages();
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  return (
    <div className={cn("w-full max-w-[480px] overflow-hidden rounded-box border border-line bg-bg text-sm", className)}>
      <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className="flex w-full items-center gap-2.5 px-3.5 py-3 text-start text-ink [&>svg]:size-4">
        {icon}
        <span aria-live="polite">{summary ?? m.stepsDone(steps.filter((s) => s.state === "done").length, steps.length)}</span>
        <ChevronDown aria-hidden className={cn("ms-auto size-4 transition-transform duration-[240ms]", !isOpen && "-rotate-90 rtl:rotate-90")} />
      </button>
      <div inert={!isOpen} className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <ol className="m-0 list-none px-3.5 pb-3">
            {steps.map((s, i) => (
              <li
                key={i}
                className={cn(
                  "relative grid grid-cols-[20px_1fr] gap-x-2.5 gap-y-1 py-1.5",
                  i < steps.length - 1 && "before:absolute before:-bottom-1.5 before:start-[9px] before:top-7 before:w-0.5 before:bg-line",
                  s.state === "pending" && "opacity-45",
                )}
              >
                <span className="grid size-5 place-items-center">
                  {s.state === "done" && <CheckCircle2 key="d" className="size-4 animate-pop text-success" />}
                  {s.state === "failed" && <CircleX key="f" className="size-4 animate-pop text-danger" />}
                  {s.state === "running" && <span className="size-3.5 animate-spin rounded-full border-2 border-accent border-t-transparent" />}
                  {s.state === "pending" && <Circle className="size-4 text-ink-3" />}
                </span>
                <span className="text-ink">{s.label}</span>
                {s.detail && <small className="col-start-2 text-xs text-ink-3">{s.detail}</small>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
