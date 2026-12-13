"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronLeft, ChevronRight, CornerDownLeft, Menu as MenuIcon, MoreHorizontal, MoreVertical, Search } from "./icons.js";
import { cn } from "./utils.js";
import { useControllableState, useDismiss } from "./hooks.js";
import { useMessages } from "./locale.js";
import { Kbd } from "./data.js";

/* ---------- tabs ---------- */

export interface TabItem {
  /** Defaults to the tab's index. */
  id?: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: readonly TabItem[];
  variant?: "line" | "contained";
  label: string;
  /** Id of the open tab. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}

export function Tabs({ tabs, variant = "line", label, value, defaultValue, onValueChange, className }: TabsProps) {
  const keyOf = (t: TabItem, n: number) => t.id ?? String(n);
  const firstEnabled = tabs.findIndex((t) => !t.disabled);
  const [v, setV] = useControllableState(value, defaultValue ?? (firstEnabled >= 0 ? keyOf(tabs[firstEnabled], firstEnabled) : "0"), onValueChange);
  const i = Math.max(0, tabs.findIndex((t, n) => keyOf(t, n) === v));
  const id = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const go = (n: number) => {
    setV(keyOf(tabs[n], n));
    refs.current[n]?.focus();
  };
  const move = (from: number, d: number) => {
    let n = from;
    do n = (n + d + tabs.length) % tabs.length;
    while (tabs[n].disabled && n !== from);
    go(n);
  };
  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-label={label}
        className={cn("relative flex overflow-x-auto [scrollbar-width:none]", variant === "line" ? "border-b border-line" : "gap-0.5")}
        onKeyDown={(e) => {
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          if (e.key === "ArrowRight") move(i, rtl ? -1 : 1);
          if (e.key === "ArrowLeft") move(i, rtl ? 1 : -1);
          if (e.key === "Home") move(tabs.length - 1, 1);
          if (e.key === "End") move(0, -1);
        }}
      >
        {tabs.map((t, n) => (
          <button
            key={keyOf(t, n)}
            ref={(el) => {
              refs.current[n] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-t${n}`}
            aria-selected={i === n}
            aria-controls={`${id}-p${n}`}
            tabIndex={i === n ? 0 : -1}
            disabled={t.disabled}
            onClick={() => setV(keyOf(t, n))}
            className={cn(
              "relative inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap px-4 text-sm transition-[background-color,border-color,color,box-shadow] duration-[240ms] ease-expressive focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed disabled:text-ink-3 [&>svg]:size-4",
              i === n ? "font-semibold text-heading" : "text-ink-2 hover:text-ink",
              variant === "line"
                ? cn("-mb-px border-b-2", i === n ? "border-primary" : "border-transparent")
                : cn("rounded-t-[10px]", i === n ? "bg-bg shadow-[inset_0_2px_0_var(--primary)]" : "bg-layer-hover"),
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, n) => (
        <div
          key={keyOf(t, n)}
          role="tabpanel"
          id={`${id}-p${n}`}
          aria-labelledby={`${id}-t${n}`}
          hidden={i !== n}
          tabIndex={0}
          className={cn("min-h-[90px] border border-line bg-bg p-4 text-sm text-ink-2", variant === "line" ? "rounded-b-[10px] border-t-0" : "rounded-[0_10px_10px_10px] rtl:rounded-[10px_0_10px_10px]")}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}

/* ---------- breadcrumb ---------- */

export type BreadcrumbItem = string | { label: ReactNode; href?: string; onClick?: () => void };

export function Breadcrumb({
  items,
  noTrailingSlash = true,
  maxItems,
  size = "md",
  label,
  className,
}: {
  items: readonly BreadcrumbItem[];
  noTrailingSlash?: boolean;
  /** When there are more items than this, the middle ones fold into a "…" button that expands them. */
  maxItems?: number;
  size?: "sm" | "md";
  label?: string;
  className?: string;
}) {
  const m = useMessages();
  const [expanded, setExpanded] = useState(false);
  const fold = !expanded && maxItems !== undefined && items.length > Math.max(3, maxItems);
  const shown: (BreadcrumbItem | null)[] = fold ? [items[0], null, ...items.slice(-2)] : [...items];
  const link = "rounded-md px-1 py-0.5 text-link transition-colors hover:text-link-hover hover:underline underline-offset-4";
  return (
    <nav aria-label={label ?? m.breadcrumb} className={className}>
      <ol className={cn("m-0 flex list-none flex-wrap items-center gap-1 p-0", size === "sm" ? "text-xs" : "text-sm")}>
        {shown.map((raw, i) => {
          const last = i === shown.length - 1;
          const it = raw === null ? null : typeof raw === "string" ? { label: raw } : raw;
          return (
            <li key={i} className="inline-flex items-center gap-1 text-ink-2">
              {it === null ? (
                <button type="button" aria-label={m.showHiddenLevels} onClick={() => setExpanded(true)} className="h-6 min-w-7 rounded-md text-ink-2 transition-colors hover:bg-hover">
                  …
                </button>
              ) : last ? (
                <span aria-current="page" className="px-1 py-0.5 font-medium text-ink">
                  {it.label}
                </span>
              ) : "href" in it && it.href ? (
                <a href={it.href} onClick={"onClick" in it ? it.onClick : undefined} className={link}>
                  {it.label}
                </a>
              ) : "onClick" in it && it.onClick ? (
                <button type="button" onClick={it.onClick} className={link}>
                  {it.label}
                </button>
              ) : (
                <span className="px-1 py-0.5">{it.label}</span>
              )}
              {(!last || !noTrailingSlash) && <ChevronRight aria-hidden className="size-4 text-ink-3 rtl:rotate-180" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- pagination ---------- */

export interface PaginationProps {
  /** Total number of items. */
  total: number;
  /** 1-based. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  pageSize?: number;
  defaultPageSize?: number;
  onPageSizeChange?: (size: number) => void;
  pageSizes?: readonly number[];
  className?: string;
}

const PAGE_SIZES = [10, 20, 50];

/** Page numbers to show: always the first and last, the current one and its neighbours; 0 marks a gap. */
function pageList(cur: number, pages: number): number[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (cur <= 4) return [1, 2, 3, 4, 5, 0, pages];
  if (cur >= pages - 3) return [1, 0, pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, 0, cur - 1, cur, cur + 1, 0, pages];
}

const pgBtn = "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-sm tabular-nums transition-colors duration-[70ms] focus-visible:outline-offset-[-2px]";
const pgArrow = "inline-grid size-8 place-items-center rounded-lg text-ink-2 transition-[background-color,color,transform] duration-[110ms] hover:bg-hover hover:text-ink active:scale-90 disabled:pointer-events-none disabled:text-placeholder";

export function Pagination({ total, page, defaultPage = 1, onPageChange, pageSize, defaultPageSize, onPageSizeChange, pageSizes = PAGE_SIZES, className }: PaginationProps) {
  const m = useMessages();
  const [size, setSize] = useControllableState(pageSize, defaultPageSize ?? pageSizes[0] ?? 10, onPageSizeChange);
  const [p, setP] = useControllableState(page, defaultPage, onPageChange);
  const pages = Math.max(1, Math.ceil(total / size));
  const cur = Math.min(Math.max(1, p), pages);
  const from = total === 0 ? 0 : (cur - 1) * size + 1;
  const to = Math.min(total, cur * size);
  return (
    <nav aria-label={m.pagination} className={cn("flex w-full flex-wrap items-center gap-4 rounded-box border border-line bg-bg py-2 pe-2 ps-4 text-[13px] text-ink-2", className)}>
      <label className="flex items-center gap-2">
        <span>{m.itemsPerPage}</span>
        <span className="relative inline-flex h-8 rounded-lg border border-line-2 bg-bg transition-colors hover:border-ss-blue-200 [&:has(select:open)>svg]:rotate-180">
          <select
            value={size}
            onChange={(e) => {
              setSize(+e.target.value);
              setP(1);
            }}
            className="select-picker h-full cursor-pointer rounded-lg bg-transparent pe-7 ps-2.5 text-[13px] text-ink focus-visible:outline-offset-2"
          >
            {pageSizes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute end-2 top-[calc(50%-7px)] size-3.5 text-ink-2 transition-transform duration-150 ease-standard" />
        </span>
      </label>
      <span aria-live="polite" className="tabular-nums">
        {m.itemRange(from, to, total)}
      </span>
      <span className="flex-1" />
      <div className="flex items-center gap-0.5">
        <button type="button" aria-label={m.previousPage} disabled={cur === 1} onClick={() => setP(cur - 1)} className={pgArrow}>
          <ChevronLeft className="size-4 rtl:rotate-180" />
        </button>
        {pageList(cur, pages).map((n, i) =>
          n === 0 ? (
            <span key={`g${i}`} aria-hidden className="w-6 text-center text-ink-3">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              aria-label={m.page(n)}
              aria-current={n === cur ? "page" : undefined}
              onClick={() => setP(n)}
              className={cn(pgBtn, n === cur ? "bg-primary text-white" : "text-ink hover:bg-hover")}
            >
              {n}
            </button>
          ),
        )}
        <button type="button" aria-label={m.nextPage} disabled={cur === pages} onClick={() => setP(cur + 1)} className={pgArrow}>
          <ChevronRight className="size-4 rtl:rotate-180" />
        </button>
      </div>
    </nav>
  );
}

export function PaginationNav({
  pages,
  page,
  defaultPage = 1,
  onPageChange,
  variant = "numbers",
  label,
  className,
}: {
  pages: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** "dots" suits carousels and onboarding with a few pages. */
  variant?: "numbers" | "dots";
  label?: string;
  className?: string;
}) {
  const m = useMessages();
  const [raw, setP] = useControllableState(page, defaultPage, onPageChange);
  const p = Math.min(Math.max(1, raw), Math.max(1, pages));
  const list = useMemo(() => (variant === "dots" ? Array.from({ length: pages }, (_, i) => i + 1) : pageList(p, pages)), [p, pages, variant]);
  return (
    <nav aria-label={label ?? m.pagination} className={className}>
      <ul className="m-0 flex list-none items-center gap-2 p-0">
        <li>
          <button type="button" aria-label={m.previousPage} disabled={p === 1} onClick={() => setP(p - 1)} className={pgArrow}>
            <ChevronLeft className="size-4 rtl:rotate-180" />
          </button>
        </li>
        <li className={cn("flex items-center", variant === "dots" ? "gap-1.5" : "gap-0.5")}>
          {list.map((n, i) =>
            n === 0 ? (
              <span key={`g${i}`} aria-hidden className="w-6 text-center text-ink-3">
                …
              </span>
            ) : variant === "dots" ? (
              <button
                key={n}
                type="button"
                aria-current={n === p ? "page" : undefined}
                aria-label={m.page(n)}
                onClick={() => setP(n)}
                className={cn("h-2 rounded-full transition-[width,background-color] duration-[240ms] ease-expressive", n === p ? "w-6 bg-primary" : "w-2 bg-line-2 hover:bg-line-strong")}
              />
            ) : (
              <button
                key={n}
                type="button"
                aria-current={n === p ? "page" : undefined}
                aria-label={m.page(n)}
                onClick={() => setP(n)}
                className={cn(pgBtn, n === p ? "bg-primary text-white" : "text-ink hover:bg-hover")}
              >
                {n}
              </button>
            ),
          )}
        </li>
        <li>
          <button type="button" aria-label={m.nextPage} disabled={p >= pages} onClick={() => setP(p + 1)} className={pgArrow}>
            <ChevronRight className="size-4 rtl:rotate-180" />
          </button>
        </li>
      </ul>
    </nav>
  );
}

/* ---------- menus ---------- */

export interface MenuItem {
  /** Defaults to the label. */
  id?: string;
  label: string;
  danger?: boolean;
  shortcut?: string;
  /** Renders a separator line instead of an item. */
  divider?: boolean;
  disabled?: boolean;
  /** Runs when this item is chosen, before the menu's onItemSelect. */
  onSelect?: () => void;
}

const pick = (it: MenuItem, onItemSelect?: (item: MenuItem) => void) => {
  it.onSelect?.();
  onItemSelect?.(it);
};

export function MenuList({ items, onItemSelect, label, className }: { items: readonly MenuItem[]; onItemSelect?: (item: MenuItem) => void; label: string; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  return (
    <ul
      ref={ref}
      role="menu"
      aria-label={label}
      onKeyDown={(e) => {
        const els = Array.from(ref.current?.querySelectorAll<HTMLElement>("[role=menuitem]:not([aria-disabled=true])") ?? []);
        const i = els.indexOf(document.activeElement as HTMLElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          els[(i + 1) % els.length]?.focus();
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          els[(i - 1 + els.length) % els.length]?.focus();
        }
        if (e.key === "Home") els[0]?.focus();
        if (e.key === "End") els[els.length - 1]?.focus();
      }}
      className={cn("min-w-48 rounded-box border border-line bg-layer-2 p-1 shadow-ui-3 animate-pop", className)}
    >
      {items.map((it, n) =>
        it.divider ? (
          <li key={`d${n}`} role="separator" className="my-1 h-px bg-line" />
        ) : (
          <li
            key={it.id ?? it.label}
            role="menuitem"
            tabIndex={-1}
            aria-disabled={it.disabled || undefined}
            onClick={() => !it.disabled && pick(it, onItemSelect)}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !it.disabled) {
                e.preventDefault();
                pick(it, onItemSelect);
              }
            }}
            className={cn(
              "flex min-h-9 cursor-pointer items-center justify-between gap-6 rounded-lg px-2.5 py-1.5 text-sm outline-none transition-colors duration-[70ms]",
              it.disabled ? "cursor-not-allowed text-ink-3" : it.danger ? "text-danger-text hover:bg-danger-bg focus:bg-danger-bg" : "text-ink hover:bg-hover focus:bg-hover",
            )}
          >
            {it.label}
            {it.shortcut && <span className="text-xs text-ink-3">{it.shortcut}</span>}
          </li>
        ),
      )}
    </ul>
  );
}

function useMenu() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false), panelRef);
  const openAndFocus = () => {
    setOpen(true);
    setTimeout(() => panelRef.current?.querySelector<HTMLElement>("[role=menuitem]:not([aria-disabled=true])")?.focus(), 0);
  };
  return { open, setOpen, ref, panelRef, openAndFocus };
}

/**
 * A menu panel rendered in a portal on <body> with fixed positioning, so a scrolling or
 * clipped parent (a table, a card with overflow hidden) can never cut it off. It opens
 * below the anchor, or above when there is more room there, and follows scrolling.
 * The theme and text direction are copied from the anchor so dark mode and RTL still apply.
 */
function Floating({
  anchorRef,
  panelRef,
  align,
  matchWidth,
  onClose,
  children,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  align: "start" | "end";
  /** Makes the panel at least as wide as the anchor. */
  matchWidth?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const [pos, setPos] = useState<{ top: number; left?: number; right?: number; up: boolean; width: number } | null>(null);
  const [scope, setScope] = useState<{ theme?: string; uiTheme?: string; dir: string; lang?: string }>({ dir: "ltr" });
  useLayoutEffect(() => {
    const a = anchorRef.current;
    if (!a) return;
    // Only the nearest themed ancestor counts: a light preview inside a dark page stays light.
    const themed = a.closest("[data-theme],[data-ui-theme]");
    setScope({
      theme: themed?.getAttribute("data-theme") ?? undefined,
      uiTheme: themed?.getAttribute("data-ui-theme") ?? undefined,
      dir: getComputedStyle(a).direction,
      lang: a.closest("[lang]")?.getAttribute("lang") ?? undefined,
    });
    const place = () => {
      const r = a.getBoundingClientRect();
      const h = panelRef.current?.offsetHeight ?? 0;
      const vw = document.documentElement.clientWidth;
      const below = window.innerHeight - r.bottom;
      const up = below < h + 8 && r.top > below;
      // "end" lines the panel up with the anchor's end edge: the right edge in LTR, the left in RTL.
      const toRight = (align === "end") !== (getComputedStyle(a).direction === "rtl");
      setPos({ top: up ? r.top - 4 : r.bottom + 4, up, width: r.width, ...(toRight ? { right: vw - r.right } : { left: r.left }) });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [anchorRef, panelRef, align]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={panelRef}
      data-theme={scope.theme}
      data-ui-theme={scope.uiTheme}
      dir={scope.dir}
      lang={scope.lang}
      onKeyDown={(e) => {
        // The panel lives at the end of <body>: hand Tab back to the button that opened it.
        if (e.key === "Tab") {
          e.preventDefault();
          onClose();
          anchorRef.current?.querySelector<HTMLElement>("button")?.focus();
        }
      }}
      className="fixed z-[70] text-ink"
      style={{
        top: pos?.top ?? 0,
        left: pos?.left,
        right: pos?.right,
        minWidth: matchWidth ? pos?.width : undefined,
        translate: pos?.up ? "0 -100%" : undefined,
        visibility: pos ? "visible" : "hidden",
      }}
    >
      {children}
    </div>,
    document.body,
  );
}

export interface OverflowMenuProps {
  items: readonly MenuItem[];
  label?: string;
  onItemSelect?: (item: MenuItem) => void;
  align?: "start" | "end";
  vertical?: boolean;
  className?: string;
}

export function OverflowMenu({ items, label, onItemSelect, align = "end", vertical = true, className }: OverflowMenuProps) {
  const m = useMessages();
  const { open, setOpen, ref, panelRef, openAndFocus } = useMenu();
  const name = label ?? m.options;
  return (
    <div ref={ref} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        aria-label={name}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openAndFocus())}
        className={cn("inline-flex size-10 items-center justify-center rounded-box text-ink transition-[background-color,transform] duration-[110ms] hover:bg-hover active:scale-[.94]", open && "bg-press")}
      >
        {vertical ? <MoreVertical className="size-4" /> : <MoreHorizontal className="size-4" />}
      </button>
      {open && (
        <Floating anchorRef={ref} panelRef={panelRef} align={align} onClose={() => setOpen(false)}>
          <MenuList
            items={items}
            label={name}
            onItemSelect={(it) => {
              setOpen(false);
              onItemSelect?.(it);
            }}
          />
        </Floating>
      )}
    </div>
  );
}

export function MenuButton({ label, items, kind = "primary", onItemSelect, className }: { label: string; items: readonly MenuItem[]; kind?: "primary" | "tertiary" | "ghost"; onItemSelect?: (item: MenuItem) => void; className?: string }) {
  const { open, setOpen, ref, panelRef, openAndFocus } = useMenu();
  return (
    <div ref={ref} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openAndFocus())}
        className={cn(
          "inline-flex h-10 items-center gap-2.5 rounded-box border px-4 text-sm transition-[background-color,border-color,color,transform] duration-[110ms] ease-standard active:scale-[.97]",
          kind === "primary" && "border-transparent bg-primary text-on-color hover:bg-primary-hover active:bg-primary-active",
          kind === "tertiary" && "border-tertiary-border bg-transparent text-tertiary-text hover:border-primary hover:bg-primary hover:text-white",
          kind === "ghost" && "border-transparent text-link hover:bg-hover active:bg-press",
        )}
      >
        {label}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <Floating anchorRef={ref} panelRef={panelRef} align="start" matchWidth onClose={() => setOpen(false)}>
          <MenuList
            items={items}
            label={label}
            onItemSelect={(it) => {
              setOpen(false);
              onItemSelect?.(it);
            }}
          />
        </Floating>
      )}
    </div>
  );
}

/** Opens a menu on right-click, or Shift + F10 / the Menu key, anywhere inside it. */
export function ContextMenuArea({ items, children, onItemSelect, label, className }: { items: readonly MenuItem[]; children: ReactNode; onItemSelect?: (item: MenuItem) => void; label?: string; className?: string }) {
  const m = useMessages();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const ref = useDismiss<HTMLDivElement>(!!pos, () => setPos(null));
  const focusFirst = () => setTimeout(() => ref.current?.querySelector<HTMLElement>("[role=menuitem]:not([aria-disabled=true])")?.focus(), 0);
  return (
    <div
      ref={ref}
      className={cn("relative", className)}
      onContextMenu={(e) => {
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
        focusFirst();
      }}
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
          e.preventDefault();
          setPos({ x: 24, y: 24 });
          focusFirst();
        }
      }}
    >
      {children}
      {pos && (
        <div className="absolute z-40" style={{ left: pos.x, top: pos.y }}>
          <MenuList
            items={items}
            label={label ?? m.contextMenu}
            onItemSelect={(it) => {
              setPos(null);
              onItemSelect?.(it);
            }}
          />
        </div>
      )}
    </div>
  );
}

export function Menubar({ menus, onItemSelect, label, className }: { menus: readonly { label: string; items: readonly MenuItem[] }[]; onItemSelect?: (item: MenuItem, menu: string) => void; label?: string; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const ref = useDismiss<HTMLDivElement>(open !== null, () => setOpen(null));
  return (
    <div ref={ref} role="menubar" aria-label={label} className={cn("inline-flex h-10 items-center gap-0.5 rounded-box border border-line-2 bg-bg p-1", className)}>
      {menus.map((mn, i) => (
        <div key={mn.label} className="relative">
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            onMouseEnter={() => open !== null && setOpen(i)}
            className={cn("h-8 rounded-lg px-3 text-sm font-medium text-ink hover:bg-layer-hover", open === i && "bg-layer-hover")}
          >
            {mn.label}
          </button>
          {open === i && (
            <div className="absolute start-0 top-full z-40 mt-1.5">
              <MenuList
                items={mn.items}
                label={mn.label}
                onItemSelect={(it) => {
                  setOpen(null);
                  onItemSelect?.(it, mn.label);
                }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export interface NavigationMenuItem {
  label: ReactNode;
  /** For a plain link with no panel. */
  href?: string;
  links?: readonly { title: ReactNode; body?: ReactNode; href: string }[];
}

export function NavigationMenu({ items, label, className }: { items: readonly NavigationMenuItem[]; label?: string; className?: string }) {
  const m = useMessages();
  const [open, setOpen] = useState<number | null>(null);
  const ref = useDismiss<HTMLElement>(open !== null, () => setOpen(null));
  const panel = open !== null ? items[open]?.links : undefined;
  return (
    <nav ref={ref} aria-label={label ?? m.mainNavigation} className={cn("relative", className)} onMouseLeave={() => setOpen(null)}>
      <ul className="flex items-center gap-1">
        {items.map((it, i) => (
          <li key={i}>
            {it.links ? (
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
                onMouseEnter={() => setOpen(i)}
                className={cn("inline-flex h-9 items-center gap-1 rounded-lg px-4 text-sm font-medium text-ink hover:bg-layer-hover", open === i && "bg-layer-hover")}
              >
                {it.label}
                <ChevronDown className={cn("size-3 transition-transform", open === i && "rotate-180")} />
              </button>
            ) : (
              <a href={it.href} className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-ink hover:bg-layer-hover">
                {it.label}
              </a>
            )}
          </li>
        ))}
      </ul>
      {panel && (
        <div className="absolute start-0 top-full z-40 mt-1.5 w-[min(32rem,90vw)] rounded-box border border-line bg-layer-2 p-2 shadow-ui-3 animate-pop">
          <ul className="grid gap-1 sm:grid-cols-2">
            {panel.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(null)} className="block rounded-lg p-3 hover:bg-layer-hover">
                  <span className="block text-sm font-medium text-ink">{l.title}</span>
                  {l.body && <span className="mt-1 block text-sm text-ink-2">{l.body}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}

/* ---------- command ---------- */

export interface CommandItem {
  id?: string;
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  /** Extra words that match this item when searching. */
  keywords?: readonly string[];
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandProps {
  groups: readonly { heading: string; items: readonly CommandItem[] }[];
  onItemSelect?: (item: CommandItem) => void;
  placeholder?: string;
  emptyText?: ReactNode;
  className?: string;
}

export function Command({ groups, onItemSelect, placeholder, emptyText, className }: CommandProps) {
  const m = useMessages();
  const id = useId();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const needle = q.trim().toLowerCase();
  const filtered = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !needle || [i.label, ...(i.keywords ?? [])].some((w) => w.toLowerCase().includes(needle))) }))
    .filter((g) => g.items.length);
  const flat = filtered.flatMap((g) => g.items);
  const run = (it: CommandItem) => {
    if (it.disabled) return;
    it.onSelect?.();
    onItemSelect?.(it);
  };
  return (
    <div className={cn("w-full max-w-md overflow-hidden rounded-box border border-line bg-layer-2 shadow-ui-3", className)}>
      <div className="flex items-center gap-2 border-b border-line px-3">
        <Search aria-hidden className="size-4 text-ink-2" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(flat.length - 1, a + 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            }
            if (e.key === "Enter" && flat[active]) {
              e.preventDefault();
              run(flat[active]);
            }
          }}
          placeholder={placeholder ?? m.commandPlaceholder}
          aria-label={m.commandSearch}
          role="combobox"
          aria-expanded
          aria-controls={`${id}-list`}
          aria-activedescendant={flat[active] ? `${id}-o${active}` : undefined}
          className="h-11 flex-1 bg-transparent text-sm text-ink placeholder:text-placeholder focus:outline-none"
        />
      </div>
      <div id={`${id}-list`} role="listbox" className="max-h-64 overflow-auto p-1">
        {filtered.length === 0 && <p className="py-6 text-center text-sm text-ink-2">{emptyText ?? m.noMatches}</p>}
        {filtered.map((g) => (
          <div key={g.heading} role="group" aria-label={g.heading}>
            <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-3">{g.heading}</p>
            {g.items.map((it) => {
              const idx = flat.indexOf(it);
              return (
                <div
                  key={it.id ?? it.label}
                  id={`${id}-o${idx}`}
                  role="option"
                  aria-selected={idx === active}
                  aria-disabled={it.disabled || undefined}
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => run(it)}
                  className={cn(
                    "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-[70ms] [&>svg]:size-4 [&>svg]:text-ink-2",
                    it.disabled ? "cursor-not-allowed text-ink-3" : "cursor-pointer text-ink",
                    idx === active && "bg-hover",
                  )}
                >
                  {it.icon}
                  <span className="flex-1">{it.label}</span>
                  {it.shortcut && <Kbd>{it.shortcut}</Kbd>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-line px-3 py-2 text-xs text-ink-2">
        <span>{m.commandHint}</span>
        <span className="inline-flex items-center gap-1">
          <CornerDownLeft className="size-3" /> {m.commandRun}
        </span>
      </div>
    </div>
  );
}

/* ---------- UI shell ---------- */

export interface UIShellNavItem {
  /** Defaults to the label. */
  id?: string;
  label: string;
  href?: string;
  /** Shown before the label, and alone when the menu is collapsed to a rail. */
  icon?: ReactNode;
  /** Sub-items. The parent becomes a button that opens and closes them. */
  children?: readonly UIShellNavItem[];
  /** Start with this group open. */
  defaultOpen?: boolean;
}

export interface UIShellProps {
  product?: ReactNode;
  portal?: ReactNode;
  /** Where the product name links to. */
  homeHref?: string;
  headerLinks?: readonly { label: ReactNode; href: string }[];
  /** Buttons at the end of the header, for example <UIShellAction>. */
  actions?: ReactNode;
  navItems?: readonly UIShellNavItem[];
  /** Id of the current side-nav item. */
  activeItem?: string;
  defaultActiveItem?: string;
  onActiveItemChange?: (id: string) => void;
  /** false collapses the side menu to an icon rail. */
  navOpen?: boolean;
  defaultNavOpen?: boolean;
  onNavOpenChange?: (open: boolean) => void;
  /** Hide the top bar. */
  hideHeader?: boolean;
  /** The page content. */
  children?: ReactNode;
  className?: string;
}

/** An icon button styled for the UIShell header. */
export function UIShellAction({ label, icon, onClick }: { label: string; icon: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-grid size-8 place-items-center rounded-lg text-ink-2 transition-[background-color,color,transform] duration-[110ms] hover:bg-hover hover:text-ink active:scale-90 [&>svg]:size-4"
    >
      {icon}
    </button>
  );
}

export function UIShell({
  product = "ScopeSky",
  portal,
  homeHref = "/",
  headerLinks,
  actions,
  navItems,
  activeItem,
  defaultActiveItem,
  onActiveItemChange,
  navOpen,
  defaultNavOpen = true,
  onNavOpenChange,
  hideHeader,
  children,
  className,
}: UIShellProps) {
  const m = useMessages();
  const [nav, setNav] = useControllableState(navOpen, defaultNavOpen, onNavOpenChange);
  const idOf = (l: UIShellNavItem) => l.id ?? l.label;
  const [active, setActive] = useControllableState(activeItem, defaultActiveItem ?? (navItems?.[0] ? idOf(navItems[0]) : ""), onActiveItemChange);
  // Groups start open when they hold the active item.
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set((navItems ?? []).filter((g) => g.defaultOpen || g.children?.some((c) => idOf(c) === active)).map(idOf)),
  );
  const hasNav = !!navItems?.length;
  const panel = "rounded-lg border border-line bg-bg";
  const row = (l: UIShellNavItem, sub: boolean) => {
    const id = idOf(l);
    const on = active === id;
    const cls = cn(
      "flex h-8 w-full items-center gap-2.5 whitespace-nowrap rounded-md px-[9px] text-start text-[13px] transition-colors duration-[70ms] [&>svg]:size-4 [&>svg]:shrink-0",
      sub && "ps-[35px]",
      on ? "bg-layer-selected font-semibold text-heading" : "text-ink-2 hover:bg-hover hover:text-ink",
    );
    const inner = (
      <>
        {l.icon}
        <span className={cn(!nav && "sr-only")}>{l.label}</span>
      </>
    );
    return l.href ? (
      <a key={id} href={l.href} title={nav ? undefined : l.label} aria-current={on ? "page" : undefined} onClick={() => setActive(id)} className={cls}>
        {inner}
      </a>
    ) : (
      <button key={id} type="button" title={nav ? undefined : l.label} aria-current={on ? "page" : undefined} onClick={() => setActive(id)} className={cls}>
        {inner}
      </button>
    );
  };
  return (
    <div className={cn("grid h-[380px] w-full grid-cols-[auto_1fr] grid-rows-[auto_1fr] gap-1.5 overflow-hidden rounded-box border border-line bg-canvas p-1.5 text-[13px]", hideHeader && "grid-rows-[1fr]", className)}>
      {!hideHeader && (
        <header className={cn(panel, "col-span-full flex h-11 items-center gap-2.5 px-2")}>
          {hasNav && <UIShellAction label={nav ? m.closeMenu : m.openMenu} icon={<MenuIcon />} onClick={() => setNav(!nav)} />}
          <a href={homeHref} className="flex items-center gap-1 text-xs tracking-[.02em] text-heading">
            <b className="font-semibold">{product}</b>
            {portal && <span className="text-ink-2">{portal}</span>}
          </a>
          {headerLinks && headerLinks.length > 0 && (
            <nav aria-label={typeof portal === "string" ? portal : m.mainNavigation} className="ms-4 hidden items-center gap-1 md:flex">
              {headerLinks.map((l) => (
                <a key={l.href} href={l.href} className="rounded-md px-2.5 py-1.5 text-ink-2 transition-colors hover:bg-hover hover:text-ink">
                  {l.label}
                </a>
              ))}
            </nav>
          )}
          <span className="flex-1" />
          {actions && <div className="flex items-center gap-0.5">{actions}</div>}
        </header>
      )}
      {hasNav ? (
        <nav aria-label={m.sideNavigation} className={cn(panel, "overflow-y-auto overflow-x-hidden p-1.5 transition-[width] duration-[240ms] ease-expressive", nav ? "w-[200px]" : "w-[46px]")}>
          {navItems!.map((l) => {
            if (!l.children?.length) return row(l, false);
            const gid = idOf(l);
            const open = nav && openGroups.has(gid);
            return (
              <div key={gid}>
                <button
                  type="button"
                  aria-expanded={open}
                  title={nav ? undefined : l.label}
                  onClick={() => {
                    if (!nav) setNav(true);
                    setOpenGroups((s) => {
                      const n = new Set(s);
                      if (n.has(gid) && nav) n.delete(gid);
                      else n.add(gid);
                      return n;
                    });
                  }}
                  className="flex h-8 w-full items-center gap-2.5 whitespace-nowrap rounded-md px-[9px] text-start text-[13px] text-ink-2 transition-colors hover:bg-hover hover:text-ink [&>svg]:size-4 [&>svg]:shrink-0"
                >
                  {l.icon}
                  <span className={cn(!nav && "sr-only")}>{l.label}</span>
                  {nav && <ChevronDown aria-hidden className={cn("ms-auto !size-3.5 transition-transform duration-[240ms] ease-expressive", open && "rotate-180")} />}
                </button>
                <div className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden" inert={!open}>
                    {l.children.map((c) => row(c, true))}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
      ) : (
        <span />
      )}
      <main className={cn(panel, "min-w-0 overflow-auto p-[18px] text-sm")}>{children}</main>
    </div>
  );
}
