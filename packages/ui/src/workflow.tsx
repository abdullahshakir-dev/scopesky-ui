"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpDown,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  CornerDownLeft,
  Download,
  FileText,
  History,
  RotateCcw,
  Search as SearchIcon,
  SlidersHorizontal,
  Table2,
  Trash2,
  X,
} from "./icons.js";
import { cn, copyText, normalizeOptions, type SelectOption } from "./utils.js";
import { useControllableState, useDismiss } from "./hooks.js";
import { countNoun, useMessages, type NounForms } from "./locale.js";
import { Button } from "./button.js";
import { MonthYearGrid, MonthYearHeader, type CalendarMode } from "./month-year.js";
import { CheckBoxGlyph, Checkbox, ContentSwitcher, FieldShell, Select, TextArea, TextInput, fieldBox, inputCls, toISODate, type FieldSize } from "./fields.js";
import { Modal, ModalButton, Notification, Tag } from "./feedback.js";
import { Breadcrumb, type BreadcrumbItem } from "./navigation.js";

/*
 * Workflow: the record-management parts from the DMS boards. Search with grouped
 * results, a dropdown with its own search, a date range picker, the undo toast and
 * the standard delete prompt, batch actions, stat cards, an expandable management
 * table, option cards, export and "send back with a note" dialogs, an activity
 * timeline, settings rows, per-type filters and reference chips.
 *
 * Every string the components write themselves comes from the locale (English and
 * Arabic); counted nouns use countNoun so Arabic gets its dual and plural forms.
 */

const fieldH: Record<FieldSize, string> = { sm: "h-8", md: "h-10", lg: "h-12" };
const panel = "absolute top-full z-30 mt-1 overflow-hidden rounded-box border border-line bg-layer-2 text-ink shadow-ui-3 animate-pop";

/** Wraps the first match of `query` in <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-accent/20 px-px font-semibold text-inherit">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const isRtl = (el: Element | null) => !!el && getComputedStyle(el).direction === "rtl";

/** Single or multiple choice, with the value typed to match. */
type Choice =
  | { multiple?: false; value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void }
  | { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void };

const toList = (v: string | string[] | null | undefined) => (v === undefined ? undefined : v === null ? [] : Array.isArray(v) ? v : [v]);

/** One list of chosen values for both modes. */
function useChoice(c: Choice) {
  const emit = (next: string[]) => {
    if (c.multiple) c.onValueChange?.(next);
    else c.onValueChange?.(next[0] ?? null);
  };
  return useControllableState<string[]>(toList(c.value), toList(c.defaultValue) ?? [], emit);
}

/* ====================================================================== Search dropdown */

export interface SearchResult {
  id: string;
  title: string;
  /** A second line: the reference number, path or owner. Searched too. */
  meta?: string;
  /** The `value` of one of `groups`. */
  group?: string;
  icon?: ReactNode;
  /** A small tag at the end, such as "Incoming". */
  tag?: ReactNode;
}

export interface SearchDropdownProps {
  /** Everything that can be found. Filtered by title and meta as the user types (see `filter`). */
  items: readonly SearchResult[];
  /** Headings for the groups, in the order they are shown. Without it, results are one list. */
  groups?: readonly { value: string; label: ReactNode }[];
  /** Recent searches, shown while the field is empty. */
  recent?: readonly string[];
  /** Shows a Clear button on the recent searches. */
  onRecentClear?: () => void;
  /** Shown under the recent searches while the field is empty. */
  suggestions?: readonly SearchResult[];
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** A result was picked. */
  onSelect?: (item: SearchResult) => void;
  /** Enter with nothing highlighted, or "Show all results". */
  onSearch?: (query: string) => void;
  /** Set to false when you filter `items` yourself (for example on the server). */
  filter?: boolean;
  /** Results shown per group before "Show all results". */
  maxPerGroup?: number;
  /** Accessible name and placeholder. */
  label?: string;
  placeholder?: string;
  size?: FieldSize;
  /** Pressing "/" anywhere on the page focuses the field. */
  shortcut?: boolean;
  className?: string;
  id?: string;
}

type SddRow = { kind: "recent"; text: string } | { kind: "item"; item: SearchResult } | { kind: "all"; count: number };

/** The top-bar search: recent searches, then results grouped by kind with the match highlighted. */
export function SearchDropdown({
  items,
  groups,
  recent = [],
  onRecentClear,
  suggestions = [],
  query,
  defaultQuery = "",
  onQueryChange,
  onSelect,
  onSearch,
  filter = true,
  maxPerGroup = 3,
  label,
  placeholder,
  size = "md",
  shortcut = true,
  className,
  id: idProp,
}: SearchDropdownProps) {
  const m = useMessages();
  const auto = useId();
  const id = idProp ?? auto;
  const [q, setQ] = useControllableState(query, defaultQuery, onQueryChange);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const wrap = useDismiss<HTMLDivElement>(open, () => setOpen(false));
  const term = q.trim();

  const hits = useMemo(
    () => (filter && term ? items.filter((it) => `${it.title} ${it.meta ?? ""}`.toLowerCase().includes(term.toLowerCase())) : items),
    [items, term, filter],
  );

  // Sections, each a heading and its rows; `rows` is the flat list the arrow keys walk.
  const sections: { key: string; head?: ReactNode; count?: number; clear?: boolean; rows: SddRow[] }[] = [];
  if (!term) {
    if (recent.length) sections.push({ key: "recent", head: m.recentSearches, clear: !!onRecentClear, rows: recent.map((text) => ({ kind: "recent", text })) });
    if (suggestions.length) sections.push({ key: "sugg", head: m.suggested, rows: suggestions.map((item) => ({ kind: "item", item })) });
  } else if (hits.length) {
    if (groups) {
      for (const g of groups) {
        const list = hits.filter((h) => h.group === g.value);
        if (list.length) sections.push({ key: g.value, head: g.label, count: list.length, rows: list.slice(0, maxPerGroup).map((item) => ({ kind: "item", item })) });
      }
      const rest = hits.filter((h) => !groups.some((g) => g.value === h.group));
      if (rest.length) sections.push({ key: "rest", rows: rest.slice(0, maxPerGroup).map((item) => ({ kind: "item", item })) });
    } else sections.push({ key: "all", rows: hits.slice(0, maxPerGroup * 2).map((item) => ({ kind: "item", item })) });
    sections.push({ key: "show-all", rows: [{ kind: "all", count: hits.length }] });
  }
  const rows = sections.flatMap((s) => s.rows);
  // Each section's first index in `rows`, worked out before rendering.
  const starts = sections.map((_, k) => sections.slice(0, k).reduce((n, s) => n + s.rows.length, 0));
  const showPanel = open && (rows.length > 0 || !!term);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (t && (t.closest("input, textarea, select, [contenteditable='true']") || t.isContentEditable)) return;
      e.preventDefault();
      input.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const choose = (r: SddRow) => {
    if (r.kind === "recent") {
      setQ(r.text);
      setActive(0);
      document.getElementById(id)?.focus();
    } else if (r.kind === "all") {
      onSearch?.(term);
      setOpen(false);
    } else {
      setQ(r.item.title);
      onSelect?.(r.item);
      setOpen(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      if (!rows.length) return;
      const d = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a < 0 ? (d > 0 ? 0 : rows.length - 1) : (a + d + rows.length) % rows.length));
    } else if (e.key === "Enter") {
      if (open && rows[active]) {
        e.preventDefault();
        choose(rows[active]);
      } else if (term) {
        onSearch?.(term);
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      if (open) setOpen(false);
      else setQ("");
    }
  };

  return (
    <div ref={wrap} role="search" className={cn("relative w-full max-w-[520px]", className)}>
      <div data-open={showPanel} className={cn(fieldBox(), fieldH[size], "ps-3")}>
        <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-2" />
        <input
          ref={input}
          id={id}
          type="search"
          role="combobox"
          autoComplete="off"
          aria-label={label ?? m.search}
          aria-expanded={showPanel}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && active >= 0 ? `${id}-o${active}` : undefined}
          placeholder={placeholder ?? label ?? m.search}
          value={q}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(e.target.value.trim() ? 0 : -1);
          }}
          onKeyDown={onKeyDown}
          className={cn(inputCls, "px-2.5 [&::-webkit-search-cancel-button]:hidden")}
        />
        {q ? (
          <button
            type="button"
            aria-label={m.clearSearch}
            onClick={() => {
              setQ("");
              setActive(-1);
              input.current?.focus();
            }}
            className="me-1 inline-grid size-7 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-layer-hover hover:text-ink"
          >
            <X className="size-4" />
          </button>
        ) : (
          shortcut && (
            <kbd aria-hidden className="me-2 inline-grid h-5 min-w-5 place-items-center rounded-md border border-line-2 bg-layer px-1 font-sans text-[11px] text-ink-2">
              /
            </kbd>
          )
        )}
      </div>
      {showPanel && (
        <div className={cn(panel, "inset-x-0")} onMouseDown={(e) => e.preventDefault()}>
          <div id={`${id}-list`} role="listbox" aria-label={label ?? m.search} className="max-h-[360px] overflow-auto p-1.5 scroll-slim">
            {term && !hits.length ? (
              <div className="grid place-items-center gap-1.5 px-4 py-7 text-center text-sm text-ink-2">
                <SearchIcon aria-hidden className="size-7 text-ink-3" />
                <b className="font-semibold text-heading">{m.noResultsTitle(term)}</b>
                <span>{m.noResultsHint}</span>
              </div>
            ) : (
              sections.map((s, sk) => (
                <div key={s.key} role="group" aria-label={typeof s.head === "string" ? s.head : undefined}>
                  {s.head && (
                    <div className="flex items-center gap-2 px-2.5 pt-2.5 pb-1.5 text-xs font-semibold text-ink-3">
                      {s.key === "recent" && <History aria-hidden className="size-3.5" />}
                      {s.head}
                      {s.count !== undefined && <span className="ms-auto font-normal tabular-nums">{s.count}</span>}
                      {s.clear && (
                        <button type="button" onClick={onRecentClear} className="ms-auto rounded-md px-1.5 py-0.5 font-normal text-link hover:bg-hover">
                          {m.clear}
                        </button>
                      )}
                    </div>
                  )}
                  {s.rows.map((r, rk) => {
                    const i = starts[sk] + rk;
                    const on = i === active;
                    const base = cn("flex cursor-pointer items-center gap-3 rounded-lg px-2.5 text-sm text-ink transition-colors duration-[70ms]", on && "bg-hover");
                    if (r.kind === "all")
                      return (
                        <div
                          key="all"
                          id={`${id}-o${i}`}
                          role="option"
                          aria-selected={on}
                          onMouseEnter={() => setActive(i)}
                          onClick={() => choose(r)}
                          className={cn(base, "mt-1 min-h-10 border-t border-line text-link")}
                        >
                          <SearchIcon aria-hidden className="size-4" />
                          {m.showAllResults(r.count)}
                          <CornerDownLeft aria-hidden className="ms-auto size-3.5 text-ink-3" />
                        </div>
                      );
                    if (r.kind === "recent")
                      return (
                        <div key={`r-${r.text}`} id={`${id}-o${i}`} role="option" aria-selected={on} onMouseEnter={() => setActive(i)} onClick={() => choose(r)} className={cn(base, "min-h-10")}>
                          <span aria-hidden className="inline-grid size-8 shrink-0 place-items-center rounded-lg bg-layer-hover text-ink-2">
                            <Clock className="size-4" />
                          </span>
                          <span className="flex-1 truncate">{r.text}</span>
                        </div>
                      );
                    const it = r.item;
                    return (
                      <div key={it.id} id={`${id}-o${i}`} role="option" aria-selected={on} onMouseEnter={() => setActive(i)} onClick={() => choose(r)} className={cn(base, "group min-h-12 py-1.5")}>
                        {it.icon && (
                          <span aria-hidden className="inline-grid size-8 shrink-0 place-items-center rounded-lg bg-info-bg text-info [&>svg]:size-4">
                            {it.icon}
                          </span>
                        )}
                        <span className="grid min-w-0 flex-1">
                          <b className="truncate font-medium text-heading">
                            <Highlight text={it.title} query={term} />
                          </b>
                          {it.meta && (
                            <small dir="ltr" className="truncate text-start text-xs text-ink-3 rtl:text-end">
                              <Highlight text={it.meta} query={term} />
                            </small>
                          )}
                        </span>
                        {it.tag && (
                          <Tag type="blue" size="sm" className="shrink-0">
                            {it.tag}
                          </Tag>
                        )}
                        <ArrowRight aria-hidden className={cn("size-4 shrink-0 text-ink-3 transition-opacity rtl:rotate-180", on ? "opacity-100" : "opacity-0")} />
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ====================================================================== Searchable dropdown */

export interface SearchableOption {
  value: string;
  label: string;
  /** A second line under the name. Searched too. */
  description?: string;
  /** Options with the same group sit under one heading, in the order they first appear. */
  group?: string;
  icon?: ReactNode;
  tag?: ReactNode;
  disabled?: boolean;
}

interface SearchableDropdownBase {
  label?: ReactNode;
  options: readonly (string | SearchableOption)[];
  placeholder?: string;
  /** Placeholder of the search field inside the list. */
  searchPlaceholder?: string;
  helper?: ReactNode;
  invalid?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  hideLabel?: boolean;
  /** Shows a clear button in the field while something is chosen. Defaults to true. */
  clearable?: boolean;
  size?: FieldSize;
  /** Icon shown before each group heading. */
  groupIcon?: ReactNode;
  /** Adds hidden inputs so the value is sent with a plain form submit. */
  name?: string;
  className?: string;
  id?: string;
}

export type SearchableDropdownProps = SearchableDropdownBase & Choice;

/**
 * A select for long lists. Opening it puts the cursor in a search bar at the top of the list;
 * typing narrows and highlights. The multiple version adds checkboxes, Select all and Apply.
 */
export function SearchableDropdown(props: SearchableDropdownProps) {
  const { label, options, placeholder, searchPlaceholder, helper, invalid, disabled, required, hideLabel, clearable = true, size = "md", groupIcon, name, className, id: idProp, multiple } = props;
  const m = useMessages();
  const auto = useId();
  const id = idProp ?? auto;
  const opts = useMemo(() => options.map((o): SearchableOption => (typeof o === "string" ? { value: o, label: o } : o)), [options]);
  const [sel, setSel] = useChoice(props);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const close = (focus = true) => {
    setOpen(false);
    if (focus) trigger.current?.focus();
  };
  const wrap = useDismiss<HTMLDivElement>(open, () => setOpen(false));

  const term = q.trim().toLowerCase();
  const vis = term ? opts.filter((o) => `${o.label} ${o.description ?? ""} ${o.group ?? ""}`.toLowerCase().includes(term)) : opts;
  const picked = multiple ? draft : sel;
  const chosen = opts.filter((o) => sel.includes(o.value));

  const openList = () => {
    if (disabled) return;
    setQ("");
    setDraft(sel);
    const i = opts.findIndex((o) => sel.includes(o.value));
    setActive(i < 0 ? 0 : i);
    setOpen(true);
  };
  useEffect(() => {
    if (open) search.current?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    document.getElementById(`${id}-o${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);

  const pick = (o: SearchableOption | undefined) => {
    if (!o || o.disabled) return;
    if (multiple) setDraft((d) => (d.includes(o.value) ? d.filter((x) => x !== o.value) : [...d, o.value]));
    else {
      setSel([o.value]);
      close();
    }
  };
  const selectable = vis.filter((o) => !o.disabled);
  const allOn = selectable.length > 0 && selectable.every((o) => draft.includes(o.value));
  const heads = vis.map((o, i) => (o.group && o.group !== vis[i - 1]?.group ? o.group : null));

  return (
    <FieldShell id={id} label={label} helper={helper} invalid={invalid} disabled={disabled} hideLabel={hideLabel} required={required} className={className}>
      <div ref={wrap} className="relative">
        <button
          ref={trigger}
          id={id}
          type="button"
          role="combobox"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-invalid={!!invalid || undefined}
          aria-required={required || undefined}
          data-open={open}
          onClick={() => (open ? close() : openList())}
          onKeyDown={(e) => {
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) {
              e.preventDefault();
              openList();
            }
          }}
          className={cn(fieldBox(!!invalid), fieldH[size], "gap-2 px-3 text-start focus-visible:outline-none disabled:cursor-not-allowed", clearable && chosen.length > 0 && "pe-16")}
        >
          <span className={cn("min-w-0 flex-1 truncate", !chosen.length && "text-placeholder")}>{chosen[0]?.label ?? placeholder ?? m.chooseOption}</span>
          {chosen.length > 1 && (
            <Tag type="blue" size="sm" className="shrink-0">
              +{chosen.length - 1}
            </Tag>
          )}
          <ChevronDown aria-hidden className={cn("absolute end-3 size-4 text-ink-2 transition-transform duration-150 ease-standard", open && "rotate-180")} />
        </button>
        {clearable && chosen.length > 0 && !disabled && (
          <button
            type="button"
            aria-label={m.clearSelection}
            onClick={() => {
              setSel([]);
              trigger.current?.focus();
            }}
            className="absolute end-9 top-1/2 inline-grid size-6 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-layer-hover hover:text-ink"
          >
            <X className="size-3.5" />
          </button>
        )}
        {name && sel.map((s) => <input key={s} type="hidden" name={name} value={s} />)}
        {open && (
          <div className={cn(panel, "inset-x-0 flex max-h-[min(420px,70vh)] min-w-64 flex-col")}>
            <div className="flex h-[50px] shrink-0 items-center gap-3 border-b border-line bg-layer-2 px-4 focus-within:[&>svg]:text-primary">
              <SearchIcon aria-hidden className="size-[18px] shrink-0 text-ink-3 transition-colors" />
              <input
                ref={search}
                type="search"
                role="combobox"
                autoComplete="off"
                aria-expanded
                aria-controls={`${id}-list`}
                aria-activedescendant={vis.length ? `${id}-o${active}` : undefined}
                aria-label={searchPlaceholder ?? m.searchList}
                placeholder={searchPlaceholder ?? m.searchList}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    if (vis.length) setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + vis.length) % vis.length);
                  } else if (e.key === "Home" && !q) {
                    e.preventDefault();
                    setActive(0);
                  } else if (e.key === "End" && !q) {
                    e.preventDefault();
                    setActive(Math.max(0, vis.length - 1));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    pick(vis[active]);
                  } else if (e.key === "Escape") {
                    e.stopPropagation();
                    close();
                  } else if (e.key === "Tab") setOpen(false);
                }}
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-placeholder focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
            <div className="flex items-center gap-2 px-3.5 pt-2 pb-1 text-xs text-ink-3">
              <span aria-live="polite">{term ? m.resultsCount(vis.length) : m.optionsCount(opts.length)}</span>
              {multiple && selectable.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => (allOn ? d.filter((v) => !selectable.some((o) => o.value === v)) : [...d, ...selectable.map((o) => o.value).filter((v) => !d.includes(v))]))
                  }
                  className="ms-auto rounded px-1 py-0.5 text-link hover:underline"
                >
                  {allOn ? m.clearThese : term ? m.selectAllResults : m.selectAll}
                </button>
              )}
            </div>
            <div id={`${id}-list`} role="listbox" aria-multiselectable={multiple || undefined} className="min-h-0 flex-1 overflow-auto px-1.5 pb-1.5 scroll-slim">
              {!vis.length && (
                <div className="grid justify-items-center gap-2 px-4 py-7 text-center text-sm text-ink-2">
                  <SearchIcon aria-hidden className="size-7 text-ink-3" />
                  <b className="font-semibold text-heading">{m.noResultsTitle(q.trim())}</b>
                  <span>{m.noResultsHint}</span>
                  <Button
                    kind="tertiary"
                    size="sm"
                    onClick={() => {
                      setQ("");
                      search.current?.focus();
                    }}
                  >
                    {m.clearSearch}
                  </Button>
                </div>
              )}
              {vis.map((o, i) => {
                const head = heads[i];
                const on = picked.includes(o.value);
                return (
                  <div key={o.value} role="presentation">
                    {head && (
                      <div role="presentation" className="flex items-center gap-2 px-2.5 pt-2.5 pb-1 text-[11.5px] font-semibold tracking-[0.02em] text-ink-3 [&>svg]:size-3.5">
                        {groupIcon}
                        {head}
                      </div>
                    )}
                    <div
                      id={`${id}-o${i}`}
                      role="option"
                      aria-selected={on}
                      aria-disabled={o.disabled || undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseMove={() => i !== active && setActive(i)}
                      onClick={() => {
                        setActive(i);
                        pick(o);
                      }}
                      className={cn(
                        "group flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-1.5 text-sm transition-colors duration-[70ms]",
                        o.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                        i === active && "bg-hover",
                      )}
                    >
                      {multiple && <CheckBoxGlyph checked={on} />}
                      {o.icon && (
                        <span aria-hidden className="inline-grid size-[30px] shrink-0 place-items-center rounded-lg bg-info-bg text-info-text [&>svg]:size-4">
                          {o.icon}
                        </span>
                      )}
                      <span className="grid min-w-0 flex-1">
                        <span className={cn("truncate", on && !multiple && "font-semibold text-heading")}>
                          <Highlight text={o.label} query={q.trim()} />
                        </span>
                        {o.description && (
                          <span className="truncate text-xs text-ink-3">
                            <Highlight text={o.description} query={q.trim()} />
                          </span>
                        )}
                      </span>
                      {o.tag && (
                        <Tag type={o.disabled ? "warm" : "blue"} size="sm" className="shrink-0">
                          {o.tag}
                        </Tag>
                      )}
                      {!multiple && on && <Check aria-hidden className="size-[18px] shrink-0 text-primary dark:text-link" />}
                    </div>
                  </div>
                );
              })}
            </div>
            {multiple && (
              <div className="flex shrink-0 items-center gap-2 border-t border-line bg-layer px-3 py-2.5">
                <span className="me-auto text-xs text-ink-2">{m.nSelected(draft.length)}</span>
                <Button kind="ghost" size="sm" onClick={() => setDraft([])}>
                  {m.clear}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setSel(draft);
                    close();
                  }}
                >
                  {m.apply}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </FieldShell>
  );
}

/* ====================================================================== Date range picker */

export interface DateRange {
  from: Date;
  to: Date;
}

export interface DateRangePreset {
  id: string;
  label: ReactNode;
  /** The range, worked out from today. */
  range: (today: Date) => DateRange;
}

const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const same = (a: Date | null | undefined, b: Date | null | undefined) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monthStart = (d: Date, add = 0) => new Date(d.getFullYear(), d.getMonth() + add, 1);
/** Placeholder month until the panel opens; today is only read then, never while rendering on the server. */
const NO_VIEW = new Date(2000, 0, 1);
const NO_JUMP = { column: 0, mode: "days" } as const;
const daysBetween = (a: Date, b: Date) => Math.round(Math.abs(day0(b).getTime() - day0(a).getTime()) / 864e5) + 1;

export interface DateRangePickerProps {
  label?: ReactNode;
  helper?: ReactNode;
  invalid?: ReactNode;
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called on Apply and on Clear. */
  onValueChange?: (range: DateRange | null) => void;
  /** The quick ranges column. true for the standard six, false for none, or your own list. */
  presets?: boolean | readonly DateRangePreset[];
  /** Months side by side. One on narrow screens either way. */
  months?: 1 | 2;
  size?: FieldSize;
  placeholder?: string;
  /** How a date is written. Defaults to yyyy-mm-dd. */
  formatDate?: (date: Date) => string;
  min?: Date;
  max?: Date;
  /** Adds two hidden inputs, `${name}From` and `${name}To`, as yyyy-mm-dd. */
  name?: string;
  disabled?: boolean;
  required?: boolean;
  hideLabel?: boolean;
  className?: string;
  id?: string;
}

/** One field for a from–to period: quick ranges on one side, two months side by side, Apply in the footer. */
export function DateRangePicker({
  label,
  helper,
  invalid,
  value,
  defaultValue = null,
  onValueChange,
  presets = true,
  months = 2,
  size = "md",
  placeholder,
  formatDate = toISODate,
  min,
  max,
  name,
  disabled,
  required,
  hideLabel,
  className,
  id: idProp,
}: DateRangePickerProps) {
  const m = useMessages();
  const auto = useId();
  const id = idProp ?? auto;
  const [applied, setApplied] = useControllableState<DateRange | null>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [a, setA] = useState<Date | null>(null);
  const [b, setB] = useState<Date | null>(null);
  const [hover, setHover] = useState<Date | null>(null);
  const [view, setView] = useState(NO_VIEW);
  const [today, setToday] = useState(NO_VIEW);
  const [preset, setPreset] = useState("");
  const [focusDay, setFocusDay] = useState<Date | null>(null);
  /** The column whose days are swapped for the months or years grid. */
  const [jump, setJump] = useState<{ column: number; mode: CalendarMode }>(NO_JUMP);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wrap = useDismiss<HTMLDivElement>(open, () => setOpen(false));

  const list: readonly DateRangePreset[] =
    presets === true
      ? [
          { id: "today", label: m.rangePresets.today, range: (t) => ({ from: t, to: t }) },
          { id: "7", label: m.rangePresets.last7, range: (t) => ({ from: addDays(t, -6), to: t }) },
          { id: "30", label: m.rangePresets.last30, range: (t) => ({ from: addDays(t, -29), to: t }) },
          { id: "month", label: m.rangePresets.thisMonth, range: (t) => ({ from: monthStart(t), to: new Date(t.getFullYear(), t.getMonth() + 1, 0) }) },
          { id: "last", label: m.rangePresets.lastMonth, range: (t) => ({ from: monthStart(t, -1), to: new Date(t.getFullYear(), t.getMonth(), 0) }) },
          { id: "year", label: m.rangePresets.thisYear, range: (t) => ({ from: new Date(t.getFullYear(), 0, 1), to: new Date(t.getFullYear(), 11, 31) }) },
        ]
      : presets || [];

  const fmtRange = (from: Date, to: Date) => (same(from, to) ? formatDate(from) : m.rangeText(formatDate(from), formatDate(to)));
  const blocked = (d: Date) => (!!min && d < day0(min)) || (!!max && d > day0(max));

  const openPanel = () => {
    if (disabled) return;
    setA(applied?.from ?? null);
    setB(applied?.to ?? null);
    setHover(null);
    setPreset("");
    setJump(NO_JUMP);
    const now = day0(new Date());
    setToday(now);
    setView(applied ? monthStart(applied.from) : monthStart(now, months === 2 ? -1 : 0));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open || !focusDay) return;
    panelRef.current?.querySelector<HTMLButtonElement>(`[data-day="${toISODate(focusDay)}"]`)?.focus();
  }, [focusDay, open, view]);

  const pickDay = (d: Date) => {
    setPreset("");
    if (!a || b) {
      setA(d);
      setB(null);
    } else if (d < a) {
      setB(a);
      setA(d);
    } else setB(d);
    setHover(null);
    setFocusDay(d);
  };

  const onDayKey = (e: KeyboardEvent<HTMLButtonElement>, d: Date) => {
    const rtl = isRtl(e.currentTarget);
    const stepBy: Record<string, number> = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 };
    const s = stepBy[e.key];
    if (!s) return;
    e.preventDefault();
    const next = addDays(d, s);
    const first = view;
    const last = monthStart(view, months);
    if (next < first) setView(monthStart(next));
    else if (next >= last) setView(monthStart(next, -(months - 1)));
    setFocusDay(next);
  };

  const lo = a && (b ?? hover) ? (a < (b ?? hover)! ? a : (b ?? hover)!) : a;
  const hi = a && (b ?? hover) ? (a < (b ?? hover)! ? (b ?? hover)! : a) : a;

  const month = (v: Date, i: number) => {
    const n = new Date(v.getFullYear(), v.getMonth() + 1, 0).getDate();
    const lead = (v.getDay() + 6) % 7;
    const mode = jump.column === i ? jump.mode : "days";
    const showMonth = (d: Date) => setView(monthStart(d, -i));
    return (
      <div key={i} className={cn("w-[252px]", i > 0 && "hidden sm:block")}>
        <MonthYearHeader
          view={v}
          mode={mode}
          onViewChange={showMonth}
          onModeChange={(next) => {
            setFocusDay(null);
            setJump({ column: i, mode: next });
          }}
          className="mb-1.5"
          previousClassName={cn(i > 0 && mode === "days" && "invisible")}
          nextClassName={cn(i < months - 1 && mode === "days" && "sm:invisible")}
        />
        {mode === "days" ? (
          <div role="grid" className="grid grid-cols-7 gap-y-0.5">
            {m.weekdaysShort.map((w) => (
              <span key={w} role="columnheader" className="py-1 text-center text-[11px] text-ink-3">
                {w}
              </span>
            ))}
            {Array.from({ length: lead }, (_, k) => (
              <span key={`e${k}`} />
            ))}
            {Array.from({ length: n }, (_, k) => {
              const d = new Date(v.getFullYear(), v.getMonth(), k + 1);
              const isLo = same(d, lo);
              const isHi = same(d, hi);
              const end = isLo || isHi;
              const inside = !!lo && !!hi && d > lo && d < hi;
              const off = blocked(d);
              return (
                <button
                  key={k}
                  type="button"
                  role="gridcell"
                  data-day={toISODate(d)}
                  aria-selected={end || inside}
                  aria-current={same(d, today) ? "date" : undefined}
                  aria-label={`${k + 1} ${m.months[v.getMonth()]} ${v.getFullYear()}`}
                  tabIndex={same(d, focusDay ?? lo ?? today) ? 0 : -1}
                  disabled={off}
                  onClick={() => pickDay(d)}
                  onMouseEnter={() => a && !b && setHover(d)}
                  onKeyDown={(e) => onDayKey(e, d)}
                  className={cn(
                    "group relative h-[34px] text-[13px] tabular-nums text-ink focus-visible:z-10 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-placeholder",
                    inside && "bg-info-bg",
                  )}
                >
                  {end && !(isLo && isHi) && <span aria-hidden className={cn("absolute inset-y-0 bg-info-bg", isLo ? "start-1/2 end-0" : "start-0 end-1/2")} />}
                  <span
                    className={cn(
                      "relative mx-0.5 grid h-full place-items-center rounded-lg transition-colors duration-[70ms]",
                      end ? "bg-primary font-semibold text-on-color group-hover:bg-primary-hover" : "group-enabled:group-hover:bg-layer-hover",
                      same(d, today) && !end && "shadow-[inset_0_0_0_1px_var(--accent)]",
                    )}
                  >
                    {k + 1}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <MonthYearGrid
            view={v}
            mode={mode}
            min={min}
            max={max}
            onViewChange={showMonth}
            onPick={(d) => {
              showMonth(d);
              setJump({ column: i, mode: mode === "years" ? "months" : "days" });
              if (mode === "months") setFocusDay(min && day0(min) > d ? day0(min) : d);
            }}
          />
        )}
      </div>
    );
  };

  return (
    <FieldShell id={id} label={label} helper={helper} invalid={invalid} disabled={disabled} hideLabel={hideLabel} required={required} className={className}>
      <div ref={wrap} className="relative w-full max-w-[340px]">
        <button
          ref={trigger}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          data-open={open}
          onClick={() => (open ? close() : openPanel())}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && !open) {
              e.preventDefault();
              openPanel();
            }
          }}
          className={cn(fieldBox(!!invalid), fieldH[size], "gap-2 px-3 text-start focus-visible:outline-none disabled:cursor-not-allowed", applied && "pe-10")}
        >
          <CalendarDays aria-hidden className="size-4 shrink-0 text-ink-2" />
          <span className={cn("min-w-0 flex-1 truncate tabular-nums", !applied && "text-placeholder")}>{applied ? fmtRange(applied.from, applied.to) : (placeholder ?? m.rangePlaceholder)}</span>
        </button>
        {applied && !disabled && (
          <button
            type="button"
            aria-label={m.clearPeriod}
            onClick={() => {
              setApplied(null);
              trigger.current?.focus();
            }}
            className="absolute end-2 top-1/2 inline-grid size-7 -translate-y-1/2 place-items-center rounded-lg text-ink-2 hover:bg-layer-hover hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
        {name && (
          <>
            <input type="hidden" name={`${name}From`} value={applied ? toISODate(applied.from) : ""} />
            <input type="hidden" name={`${name}To`} value={applied ? toISODate(applied.to) : ""} />
          </>
        )}
        {open && (
          <div ref={panelRef} role="dialog" aria-label={typeof label === "string" ? label : m.rangePlaceholder} className={cn(panel, "start-0 w-max max-w-[calc(100vw-2rem)]")}>
            <div className="flex">
              {list.length > 0 && (
                <div role="group" aria-label={m.quickRanges} className="hidden min-w-[150px] content-start gap-0.5 border-e border-line bg-layer p-2.5 sm:grid">
                  {list.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={preset === p.id}
                      onClick={() => {
                        const r = p.range(today);
                        setA(day0(r.from));
                        setB(day0(r.to));
                        setPreset(p.id);
                        setJump(NO_JUMP);
                        setView(monthStart(r.from));
                      }}
                      className={cn(
                        "rounded-lg px-2.5 py-2 text-start text-[13px] transition-colors duration-[110ms]",
                        preset === p.id ? "bg-info-bg font-semibold text-info-text" : "text-ink hover:bg-layer-hover",
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-[18px] px-4 py-3.5">{Array.from({ length: months }, (_, i) => month(monthStart(view, i), i))}</div>
            </div>
            <div className="flex items-center gap-2 border-t border-line bg-layer px-3.5 py-2.5">
              <span className="me-auto text-[13px] tabular-nums text-ink-2" aria-live="polite">
                {lo ? (
                  <>
                    <b className="font-semibold text-heading">{fmtRange(lo, b ? hi! : lo)}</b>
                    {b && ` · ${m.rangeDays(daysBetween(lo, hi!))}`}
                  </>
                ) : (
                  m.pickFirstDay
                )}
              </span>
              <Button
                kind="ghost"
                size="sm"
                onClick={() => {
                  setA(null);
                  setB(null);
                  setPreset("");
                }}
              >
                {m.clear}
              </Button>
              <Button
                size="sm"
                disabled={!a}
                onClick={() => {
                  if (!a) return;
                  setApplied({ from: a, to: b ?? a });
                  close();
                }}
              >
                {m.apply}
              </Button>
            </div>
          </div>
        )}
      </div>
    </FieldShell>
  );
}

/* ====================================================================== Undo toast */

export interface UndoToastProps {
  open: boolean;
  /** Called with false when the toast goes: after Undo, after the time runs out, or on close. */
  onOpenChange?: (open: boolean) => void;
  /** What happened: "Minute deleted". */
  title: ReactNode;
  /** Which item: a reference or a name. */
  text?: ReactNode;
  /** How long Undo is available. Hover or focus pauses the count. */
  seconds?: number;
  actionText?: ReactNode;
  /** Bring the item back. */
  onUndo?: () => void;
  /** The time ran out or the toast was closed: make the change final. */
  onCommit?: () => void;
  /** Renders in place instead of fixed to the corner of the window. */
  inline?: boolean;
  className?: string;
}

/** A toast with a countdown bar that offers to undo a change for a few seconds. */
export function UndoToast({ open, onOpenChange, title, text, seconds = 5, actionText, onUndo, onCommit, inline, className }: UndoToastProps) {
  const m = useMessages();
  const bar = useRef<HTMLElement>(null);
  const sec = useRef<HTMLSpanElement>(null);
  const paused = useRef(false);
  const done = useRef(false);
  const cbs = useRef({ onCommit, onOpenChange });
  useEffect(() => {
    cbs.current = { onCommit, onOpenChange };
  });

  useEffect(() => {
    if (!open) return;
    done.current = false;
    // The last toast may have closed under the pointer or with focus inside, so no leave or blur ever came.
    paused.current = false;
    const total = Math.max(1, seconds) * 1000;
    let left = total;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (done.current) return;
      if (!paused.current) left -= now - last;
      last = now;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0, left / total)})`;
      if (sec.current) sec.current.textContent = String(Math.max(0, Math.ceil(left / 1000)));
      if (left <= 0) {
        done.current = true;
        cbs.current.onCommit?.();
        cbs.current.onOpenChange?.(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, seconds]);

  if (!open) return null;
  const finish = (undo: boolean) => {
    if (done.current) return;
    done.current = true;
    if (undo) onUndo?.();
    else onCommit?.();
    onOpenChange?.(false);
  };
  return (
    <div
      role="status"
      aria-live="polite"
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
      className={cn(
        inline ? "relative" : "fixed bottom-4 end-4 z-[70]",
        "w-[min(440px,calc(100vw-2rem))] overflow-hidden rounded-box border border-white/10 bg-[rgb(17_17_17/0.92)] text-[#f4f4f4] shadow-[0_18px_40px_rgb(0_0_0/0.28),0_2px_6px_rgb(0_0_0/0.18)] backdrop-blur-[14px] animate-toast dark:bg-[rgb(38_38_38/0.94)]",
        className,
      )}
    >
      <div className="flex items-center gap-3 py-3 ps-3 pe-2">
        <span aria-hidden className="inline-grid size-7 shrink-0 place-items-center rounded-full bg-[rgb(241_194_27/0.18)] text-[#f1c21b]">
          <History className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-white">{title}</p>
          {text && <p className="truncate text-[13px] text-[#c6c6c6]">{text}</p>}
        </div>
        <span ref={sec} aria-hidden className="min-w-5 text-center text-xs tabular-nums text-[#a8a8a8]">
          {seconds}
        </span>
        <button
          type="button"
          onClick={() => finish(true)}
          className="h-[30px] shrink-0 rounded-lg bg-white/10 px-3 text-[13px] font-semibold text-[#9dd8f3] transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#9dd8f3]"
        >
          {actionText ?? m.undo}
        </button>
        <button
          type="button"
          aria-label={m.closeNotification}
          onClick={() => finish(false)}
          className="inline-grid size-7 shrink-0 place-items-center rounded-full text-[#a8a8a8] transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>
      <span className="sr-only">{m.undoFor(seconds)}</span>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
        <i ref={bar} className="block h-full w-full origin-left bg-linear-to-r from-[#0094da] to-[#65c0e9] will-change-transform rtl:origin-right rtl:bg-linear-to-l" />
      </div>
    </div>
  );
}

/* ====================================================================== Delete prompt */

export interface DeletePromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** How many items go. The heading says the count with the right noun form. */
  count?: number;
  /** The noun in each form a count needs, such as { one: "minute", other: "minutes" }. */
  noun?: NounForms;
  /** For a single item: its reference or name, quoted in the heading. */
  name?: string;
  /** Replaces the generated heading. */
  heading?: ReactNode;
  /** An extra sentence before the undo note: what else happens. */
  children?: ReactNode;
  /** Adds "You can undo within 5 seconds". false leaves it out. */
  undoSeconds?: number | false;
  deleteText?: ReactNode;
  /** Delete was pressed. The prompt closes itself. */
  onDelete: () => void;
}

/** The one prompt used for every delete. Pair it with UndoToast. */
export function DeletePrompt({ open, onOpenChange, count = 1, noun, name, heading, children, undoSeconds = 5, deleteText, onDelete }: DeletePromptProps) {
  const m = useMessages();
  const forms = noun ?? m.itemNoun;
  const title = heading ?? (count > 1 ? m.deleteHeading(countNoun(count, forms)) : name ? m.deleteNamed(forms.one, name) : m.deleteHeading(forms.one));
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      danger
      size="xs"
      icon={<Trash2 />}
      heading={title}
      primaryText={deleteText ?? m.delete}
      onPrimaryClick={() => {
        onDelete();
        onOpenChange(false);
      }}
    >
      {children && <>{children} </>}
      {undoSeconds !== false && m.undoWithin(undoSeconds)}
    </Modal>
  );
}

/* ====================================================================== Reason dialog */

export interface ReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: ReactNode;
  /** A small line above the heading, such as the record's reference. */
  label?: ReactNode;
  /** What will happen, in a note above the field. */
  noticeTitle?: ReactNode;
  notice?: ReactNode;
  tone?: "info" | "warning";
  fieldLabel: ReactNode;
  placeholder?: string;
  helper?: ReactNode;
  /** The note must be written before the action runs. Defaults to true. */
  required?: boolean;
  maxLength?: number;
  confirmText: ReactNode;
  cancelText?: ReactNode;
  /** Called with the note. The dialog closes itself. */
  onSubmit: (note: string) => void;
}

/** A small dialog that asks for a note before an action that sends work back. */
export function ReasonDialog({
  open,
  onOpenChange,
  heading,
  label,
  noticeTitle,
  notice,
  tone = "info",
  fieldLabel,
  placeholder,
  helper,
  required = true,
  maxLength = 300,
  confirmText,
  cancelText,
  onSubmit,
}: ReasonDialogProps) {
  const m = useMessages();
  const [note, setNote] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  // Start empty each time the dialog opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setNote("");
      setError(false);
    }
  }
  const submit = () => {
    if (required && !note.trim()) {
      setError(true);
      setShake(true);
      area.current?.focus();
      return;
    }
    onSubmit(note.trim());
    onOpenChange(false);
  };
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      heading={heading}
      label={label}
      size="sm"
      footer={
        <>
          <ModalButton kind="ghost" onClick={() => onOpenChange(false)}>
            {cancelText ?? m.cancel}
          </ModalButton>
          <ModalButton kind="primary" onClick={submit}>
            {confirmText}
          </ModalButton>
        </>
      }
    >
      <div className="grid gap-3 pt-1">
        {(noticeTitle || notice) && <Notification kind={tone} title={noticeTitle ?? notice} subtitle={noticeTitle ? notice : undefined} />}
        <div className={cn(shake && "animate-shake")} onAnimationEnd={() => setShake(false)}>
          <TextArea
            ref={area}
            data-autofocus=""
            label={fieldLabel}
            required={required}
            placeholder={placeholder}
            helper={helper}
            invalid={error ? m.reasonRequired : undefined}
            maxCount={maxLength}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (error) setError(false);
            }}
          />
        </div>
      </div>
    </Modal>
  );
}

/* ====================================================================== Checkbox group */

export interface CheckboxGroupProps {
  /** The group's title. With selectAll it is also the parent checkbox's label. */
  legend: ReactNode;
  options: readonly SelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Columns of options on wide screens. One column under 560px. */
  columns?: 1 | 2 | 3;
  /** The "chosen / total" counter. */
  counter?: boolean;
  /** A parent checkbox that selects or clears the whole group. */
  selectAll?: boolean;
  disabled?: boolean;
  /** Adds hidden inputs so the value is sent with a plain form submit. */
  name?: string;
  className?: string;
}

const NONE: string[] = [];
const colsCls = { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;

/** A titled group of options with a parent checkbox and a "chosen / total" counter. */
export function CheckboxGroup({ legend, options, value, defaultValue = NONE, onValueChange, columns = 2, counter = true, selectAll = true, disabled, name, className }: CheckboxGroupProps) {
  const opts = normalizeOptions(options);
  const [sel, setSel] = useControllableState(value, defaultValue, onValueChange);
  const enabled = opts.filter((o) => !o.disabled);
  const on = enabled.filter((o) => sel.includes(o.value)).length;
  const all = enabled.length > 0 && on === enabled.length;
  return (
    <fieldset disabled={disabled} className={cn("m-0 min-w-0 rounded-box border border-line bg-bg px-3.5 py-3", className)}>
      <legend className="sr-only">{legend}</legend>
      <div className="mb-3 flex items-center gap-2.5">
        {selectAll ? (
          <Checkbox
            label={<span className="font-medium text-heading">{legend}</span>}
            checked={all}
            indeterminate={on > 0 && !all}
            onCheckedChange={(c) => setSel(c ? [...sel.filter((v) => !enabled.some((o) => o.value === v)), ...enabled.map((o) => o.value)] : sel.filter((v) => !enabled.some((o) => o.value === v)))}
          />
        ) : (
          <span aria-hidden className="text-sm font-medium text-heading">
            {legend}
          </span>
        )}
        {counter && (
          <span dir="ltr" className="ms-auto text-xs tabular-nums text-ink-3">
            {sel.filter((v) => opts.some((o) => o.value === v)).length} / {opts.length}
          </span>
        )}
      </div>
      <div className={cn("grid grid-cols-1 gap-x-[18px] gap-y-2.5", colsCls[columns])}>
        {opts.map((o) => (
          <Checkbox
            key={o.value}
            label={o.label}
            disabled={o.disabled}
            checked={sel.includes(o.value)}
            onCheckedChange={(c) => setSel(c ? [...sel, o.value] : sel.filter((v) => v !== o.value))}
          />
        ))}
      </div>
      {name && sel.map((s) => <input key={s} type="hidden" name={name} value={s} />)}
    </fieldset>
  );
}

/* ====================================================================== Option cards */

export interface OptionCardItem {
  value: string;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

interface OptionCardsBase {
  options: readonly OptionCardItem[];
  /** What the choice is about, for screen readers ("Letter direction"). */
  label: string;
  /** Cards per row. Defaults to the number of options, up to 3. One column under 520px. */
  columns?: 1 | 2 | 3;
  className?: string;
}

export type OptionCardsProps = OptionCardsBase & Choice;

/** Big selectable cards for a choice that changes what comes next. */
export function OptionCards(props: OptionCardsProps) {
  const { options, label, columns, className, multiple } = props;
  const [sel, setSel] = useChoice(props);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const cols = columns ?? (Math.min(3, Math.max(1, options.length)) as 1 | 2 | 3);
  const focusIndex = Math.max(
    0,
    options.findIndex((o) => sel.includes(o.value)),
  );
  const toggle = (o: OptionCardItem) => {
    if (o.disabled) return;
    if (multiple) setSel(sel.includes(o.value) ? sel.filter((v) => v !== o.value) : [...sel, o.value]);
    else setSel([o.value]);
  };
  const move = (from: number, d: number) => {
    for (let k = 1; k <= options.length; k++) {
      const n = (from + d * k + options.length) % options.length;
      if (!options[n].disabled) {
        setSel([options[n].value]);
        refs.current[n]?.focus();
        return;
      }
    }
  };
  return (
    <div role={multiple ? "group" : "radiogroup"} aria-label={label} className={cn("grid w-full grid-cols-1 gap-2.5", colsCls[cols], className)}>
      {options.map((o, i) => {
        const on = sel.includes(o.value);
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={on}
            disabled={o.disabled}
            tabIndex={multiple || i === focusIndex ? 0 : -1}
            onClick={() => toggle(o)}
            onKeyDown={(e) => {
              if (multiple) return;
              const rtl = isRtl(e.currentTarget);
              const d = e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
              if (d) {
                e.preventDefault();
                move(i, d);
              }
            }}
            className={cn(
              "group flex items-center gap-3.5 rounded-box border-[1.5px] p-4 text-start text-ink transition-[border-color,background-color,transform] duration-[110ms] ease-standard",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50",
              on ? "border-primary bg-info-bg" : "border-line bg-bg enabled:hover:-translate-y-0.5 enabled:hover:border-ss-blue-300",
            )}
          >
            {o.icon && (
              <span
                aria-hidden
                className={cn(
                  "inline-grid size-[42px] shrink-0 place-items-center rounded-[10px] transition-colors duration-300 [&>svg]:size-5",
                  on ? "bg-primary text-on-color" : "bg-layer-hover text-ink-2",
                )}
              >
                {o.icon}
              </span>
            )}
            <span className="grid min-w-0 gap-0.5">
              <b className="font-semibold text-heading">{o.title}</b>
              {o.description && <small className="text-[12.5px] text-ink-2">{o.description}</small>}
            </span>
            <span
              aria-hidden
              className={cn(
                "ms-auto inline-grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-200",
                on ? "border-primary bg-primary text-on-color" : "border-line-strong text-transparent",
              )}
            >
              <Check className="size-3" strokeWidth={3} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ====================================================================== Page header */

export interface PageHeaderProps {
  title: ReactNode;
  /** One line under the title. */
  description?: ReactNode;
  /** The trail above the title. Only for pages nested inside another page. */
  breadcrumb?: readonly BreadcrumbItem[];
  /** The page's main actions: the main one as a primary Button. */
  actions?: ReactNode;
  /** Heading level. Defaults to 1: one page header per page. */
  level?: 1 | 2;
  className?: string;
}

/** The title block at the top of a page: title, one-line description and the page's actions. */
export function PageHeader({ title, description, breadcrumb, actions, level = 1, className }: PageHeaderProps) {
  const H = level === 1 ? "h1" : "h2";
  return (
    <header className={cn("flex w-full flex-wrap items-start gap-4 animate-msg-in", className)}>
      <div className="min-w-60 flex-1">
        {breadcrumb && breadcrumb.length > 0 && <Breadcrumb items={breadcrumb} size="sm" className="mb-2" />}
        <H className="m-0 text-[28px] font-semibold leading-tight text-heading">{title}</H>
        {description && <p className="mt-1.5 max-w-[60ch] text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/* ====================================================================== Batch bar */

export interface BatchBarProps {
  /** Rows selected. At 0 the bar dims and its buttons turn off (or it hides, with hideWhenEmpty). */
  count: number;
  /** Buttons for the whole selection: Export, Delete … Use size="sm". */
  actions?: ReactNode;
  /** Clears the selection. Shows a Cancel button. */
  onClear?: () => void;
  clearText?: ReactNode;
  /** Replaces the "3 rows selected" text. */
  label?: ReactNode;
  hideWhenEmpty?: boolean;
  className?: string;
}

/** Appears above a table when rows are selected: the count and what you can do to all of them. */
export function BatchBar({ count, actions, onClear, clearText, label, hideWhenEmpty, className }: BatchBarProps) {
  const m = useMessages();
  if (hideWhenEmpty && count === 0) return null;
  const empty = count === 0;
  return (
    <div
      role="toolbar"
      aria-label={m.batchActions}
      aria-disabled={empty || undefined}
      className={cn(
        "flex w-full flex-wrap items-center gap-2 rounded-box border border-line-2 bg-bg px-3 py-2 shadow-[0_1px_2px_rgb(15_23_42/0.06)] transition-[opacity,transform] duration-[240ms] ease-entrance animate-slide-up",
        empty && "pointer-events-none -translate-y-1 opacity-45",
        className,
      )}
    >
      <span className="inline-flex items-center gap-2 font-semibold tabular-nums text-heading" aria-live="polite">
        <span aria-hidden className="size-2 rounded-full bg-accent" />
        {label ?? m.rowsSelected(count)}
      </span>
      <span className="flex-1" />
      <fieldset disabled={empty} className="m-0 flex min-w-0 flex-wrap items-center gap-1 border-0 p-0">
        {actions}
        {onClear && (
          <Button kind="ghost" size="sm" onClick={onClear}>
            {clearText ?? m.cancel}
          </Button>
        )}
      </fieldset>
    </div>
  );
}

/* ====================================================================== Stat card */

function useCountUp(to: number, enabled: boolean, delay: number, ms = 700) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    // With reduced motion the first frame jumps straight to the number.
    const dur = reducedMotion() ? 0 : ms;
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const f = dur ? Math.min(1, (now - t0) / dur) : 1;
      setN(to * (1 - Math.pow(1 - f, 3)));
      if (f < 1) raf = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => (raf = requestAnimationFrame(tick)), delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [to, enabled, delay, ms]);
  return enabled ? n : to;
}

export interface StatCardProps {
  label: ReactNode;
  value: number | string;
  icon?: ReactNode;
  /** A short line under the number: "+2 this month". */
  note?: ReactNode;
  /** Colours the note: up is green. */
  trend?: "up" | "down" | "neutral";
  /** Makes the card a link to the records behind the number. */
  href?: string;
  /** Makes the card a button. */
  onClick?: () => void;
  /** Count the number up when the card appears. Numbers only. Defaults to true. */
  animate?: boolean;
  /** Wait before counting, in ms: stagger cards by about 90. */
  delay?: number;
  format?: (value: number) => string;
  className?: string;
}

/** A key figure with an icon, a label and a note. Clickable cards open the list behind the number. */
export function StatCard({ label, value, icon, note, trend = "neutral", href, onClick, animate = true, delay = 0, format = (n) => Math.round(n).toLocaleString(), className }: StatCardProps) {
  const isNum = typeof value === "number";
  const n = useCountUp(isNum ? value : 0, animate && isNum, delay);
  const interactive = !!(href || onClick);
  const body = (
    <>
      {icon && (
        <span aria-hidden className="absolute end-4 top-4 inline-grid size-[34px] place-items-center rounded-[10px] bg-info-bg text-info [&>svg]:size-[18px]">
          {icon}
        </span>
      )}
      <small className="block pe-11 text-[13px] text-ink-2">{label}</small>
      <b className="mt-1.5 block text-[32px] font-normal leading-tight tabular-nums text-heading">{isNum ? format(n) : value}</b>
      {note && <span className={cn("mt-1.5 block text-xs", trend === "up" ? "text-success-text" : trend === "down" ? "text-danger-text" : "text-ink-3")}>{note}</span>}
      {interactive && (
        <ArrowRight
          aria-hidden
          className="absolute end-4 bottom-4 size-4 text-ink-3 opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-0 group-hover:opacity-100 ltr:translate-x-1 rtl:-translate-x-1 rtl:rotate-180"
        />
      )}
    </>
  );
  const cls = cn(
    "group relative block overflow-hidden rounded-box border border-line bg-bg px-5 py-[18px] text-start text-ink no-underline animate-rise-item",
    interactive &&
      "cursor-pointer transition-[transform,box-shadow,border-color] duration-[150ms] ease-standard hover:-translate-y-0.5 hover:border-ss-blue-300 hover:shadow-[0_6px_16px_rgb(15_23_42/0.08)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    className,
  );
  const style = { animationDelay: `${delay}ms` };
  if (href)
    return (
      <a href={href} onClick={onClick} className={cls} style={style}>
        {body}
      </a>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls} style={style}>
        {body}
      </button>
    );
  return (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}

/** Lays stat cards out in a row that wraps: three or four across on a wide page. */
export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid w-full grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3", className)}>{children}</div>;
}

/* ====================================================================== Expandable table */

export interface ExpandableTableColumn<T> {
  key: string;
  header: ReactNode;
  /** The cell. Defaults to the row's value at `key`. */
  cell?: (row: T) => ReactNode;
  align?: "start" | "end";
  className?: string;
}

export interface ExpandableTableProps<T> {
  columns: readonly ExpandableTableColumn<T>[];
  rows: readonly T[];
  getRowId: (row: T, index: number) => string;
  /** What opens under a row. */
  details: (row: T) => ReactNode;
  /** The toggle's accessible name: usually the row's name. */
  rowLabel?: (row: T) => string;
  /** Buttons at the end of each row. Clicks here don't open the row. */
  actions?: (row: T) => ReactNode;
  /** Ids of the open rows. Several can be open. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Alternate row tint; a row and its open panel share one. */
  zebra?: boolean;
  /** Accessible name of the table. */
  label?: string;
  /** Header of the actions column. */
  actionsHeader?: ReactNode;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  className?: string;
}

/** A management table where each row opens to show and edit the items inside it. */
export function ExpandableTable<T>({
  columns,
  rows,
  getRowId,
  details,
  rowLabel,
  actions,
  expanded,
  defaultExpanded = NONE,
  onExpandedChange,
  zebra = true,
  label,
  actionsHeader,
  empty,
  className,
}: ExpandableTableProps<T>) {
  const m = useMessages();
  const uid = useId();
  const [open, setOpen] = useControllableState(expanded, defaultExpanded, onExpandedChange);
  const toggle = (id: string) => setOpen(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]);
  const span = columns.length + 1 + (actions ? 1 : 0);
  return (
    <div className={cn("w-full overflow-x-auto rounded-box border border-line bg-bg scroll-slim", className)}>
      <table aria-label={label} className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-12 border-b border-line" aria-hidden />
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("h-12 whitespace-nowrap border-b border-line px-3.5 font-semibold text-heading", c.align === "end" ? "text-end" : "text-start")}>
                {c.header}
              </th>
            ))}
            {actions && <th className="h-12 w-px whitespace-nowrap border-b border-line px-3.5 text-end font-semibold text-heading">{actionsHeader}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={span} className="px-4 py-8 text-center text-ink-2">
                {empty ?? m.emptyList}
              </td>
            </tr>
          )}
          {rows.map((row, i) => {
            const id = getRowId(row, i);
            const isOpen = open.includes(id);
            const tint = zebra && i % 2 === 0 ? "bg-layer" : "";
            return [
              <tr
                key={id}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("button, a, input, select, textarea, [data-row-actions]")) return;
                  toggle(id);
                }}
                className={cn("cursor-pointer transition-colors duration-[70ms] hover:bg-layer-hover", tint, i > 0 && "border-t border-line")}
              >
                <td className="h-14 px-2.5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-${i}`}
                    aria-label={rowLabel?.(row) ?? `${m.showMore} ${i + 1}`}
                    onClick={() => toggle(id)}
                    className={cn(
                      "inline-grid size-7 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-[280ms] ease-entrance",
                      isOpen ? "border-transparent bg-info-bg text-info-text ltr:rotate-90 rtl:-rotate-90" : "border-line-2 bg-bg text-ink-2 hover:bg-layer-hover",
                    )}
                  >
                    <ChevronRight className="size-[15px] rtl:rotate-180" />
                  </button>
                </td>
                {columns.map((c) => (
                  <td key={c.key} className={cn("h-14 px-3.5", c.align === "end" ? "text-end" : "text-start", c.className)}>
                    {c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.key] ?? "")}
                  </td>
                ))}
                {actions && (
                  <td data-row-actions className="h-14 whitespace-nowrap px-3.5 text-end">
                    <div className="inline-flex gap-0.5">{actions(row)}</div>
                  </td>
                )}
              </tr>,
              <tr key={`${id}-d`} className={tint}>
                <td colSpan={span} className="p-0">
                  <div id={`${uid}-${i}`} inert={!isOpen} className="grid transition-[grid-template-rows] duration-300 ease-entrance" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}>
                    <div className="overflow-hidden">
                      <div className="grid gap-2.5 pt-1 pb-4 ps-[62px] pe-[18px]">{details(row)}</div>
                    </div>
                  </div>
                </td>
              </tr>,
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}

/** A line inside an open row: an item with its tags and small edit / delete buttons. */
export function ExpandableItem({ icon, children, meta, actions, className }: { icon?: ReactNode; children: ReactNode; meta?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-h-11 items-center gap-2.5 rounded-[10px] border border-line bg-bg px-3 py-2 animate-fade [&>svg]:size-4 [&>svg]:text-ink-2", className)}>
      {icon}
      <span className="font-medium text-heading">{children}</span>
      {meta}
      <span className="flex-1" />
      {actions}
    </div>
  );
}

/* ====================================================================== Export dialog */

export interface ExportColumnGroup {
  id: string;
  legend: ReactNode;
  columns: readonly SelectOption[];
  /** Ticked when the dialog opens. */
  defaultSelected?: readonly string[];
}

export interface ExportFormat {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A heading, or one per format: (format) => "Export minutes to Excel". */
  heading?: ReactNode | ((format: string) => ReactNode);
  /** A small line above the heading. */
  label?: ReactNode;
  /** Defaults to PDF report and Excel. */
  formats?: readonly ExportFormat[];
  format?: string;
  defaultFormat?: string;
  onFormatChange?: (format: string) => void;
  /** Records matching the current filter. Adds a note that all of them are exported. */
  total?: number;
  groups: readonly ExportColumnGroup[];
  /** Called with the format and the chosen columns. The dialog closes itself. */
  onExport: (choice: { format: string; columns: string[] }) => void;
}

/** Choose the file type and the columns, then export everything that matches the filter. */
export function ExportDialog({ open, onOpenChange, heading, label, formats, format, defaultFormat, onFormatChange, total, groups, onExport }: ExportDialogProps) {
  const m = useMessages();
  const list = formats ?? [
    { value: "pdf", label: "PDF", icon: <FileText aria-hidden /> },
    { value: "excel", label: "Excel", icon: <Table2 aria-hidden /> },
  ];
  const [fmt, setFmt] = useControllableState(format, defaultFormat ?? list[0]?.value ?? "", onFormatChange);
  const initial = () => Object.fromEntries(groups.map((g) => [g.id, [...(g.defaultSelected ?? [])]]));
  const [sel, setSel] = useState<Record<string, string[]>>(initial);
  // Reset the ticks each time the dialog opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSel(initial());
  }
  const columns = groups.flatMap((g) => sel[g.id] ?? []);
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      label={label}
      heading={typeof heading === "function" ? heading(fmt) : (heading ?? m.exportHeading)}
      icon={<Download />}
      footer={
        <>
          <ModalButton kind="ghost" onClick={() => onOpenChange(false)}>
            {m.cancel}
          </ModalButton>
          <ModalButton
            kind="primary"
            disabled={!columns.length}
            data-autofocus=""
            onClick={() => {
              onExport({ format: fmt, columns });
              onOpenChange(false);
            }}
          >
            <Download aria-hidden className="size-4" />
            {m.exportColumns(columns.length)}
          </ModalButton>
        </>
      }
    >
      <div className="grid gap-3.5 pt-1">
        <div>
          <p className="mb-1.5 text-sm font-medium text-heading">{m.fileType}</p>
          <ContentSwitcher label={m.fileType} options={list.map((f) => ({ value: f.value, label: f.label }))} icons={Object.fromEntries(list.map((f) => [f.value, f.icon]))} value={fmt} onValueChange={setFmt} />
        </div>
        {total !== undefined && <Notification kind="info" title={m.exportScope(total)} />}
        {groups.map((g) => (
          <CheckboxGroup key={g.id} legend={g.legend} options={g.columns} value={sel[g.id] ?? []} onValueChange={(v) => setSel((s) => ({ ...s, [g.id]: v }))} />
        ))}
      </div>
    </Modal>
  );
}

/* ====================================================================== Timeline */

export interface TimelineEntry {
  id?: string;
  /** What happened: "Returned for edit". */
  title: ReactNode;
  /** Who did it. */
  by?: ReactNode;
  /** When, as written ("2026-12-12 14:40"). Shown left to right. */
  time: string;
  icon?: ReactNode;
  tone?: "info" | "success" | "warning" | "neutral";
  /** A note that came with the action. */
  note?: ReactNode;
  /** A field that changed, with its old and new values. */
  change?: { from: ReactNode; to: ReactNode };
}

export interface TimelineProps {
  /** Newest first. */
  entries: readonly TimelineEntry[];
  order?: "newest" | "oldest";
  defaultOrder?: "newest" | "oldest";
  onOrderChange?: (order: "newest" | "oldest") => void;
  /** Shows the "Newest first / Oldest first" button. */
  sortable?: boolean;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
}

const toneDot = {
  info: "bg-info-bg text-info",
  success: "bg-success-bg text-success-text",
  warning: "bg-warning-bg text-warning-text",
  neutral: "bg-layer-hover text-ink-2",
} as const;

/** A log of what happened to a record: who, what, when, and the note or the change. */
export function Timeline({ entries, order, defaultOrder = "newest", onOrderChange, sortable = true, label, className }: TimelineProps) {
  const m = useMessages();
  const [o, setO] = useControllableState(order, defaultOrder, onOrderChange);
  const list = o === "newest" ? entries : [...entries].reverse();
  return (
    <div className={cn("grid w-full gap-2", className)}>
      {sortable && (
        <div className="flex justify-end">
          <Button kind="ghost" size="sm" icon={<ArrowUpDown />} onClick={() => setO(o === "newest" ? "oldest" : "newest")}>
            {o === "newest" ? m.newestFirst : m.oldestFirst}
          </Button>
        </div>
      )}
      <ol aria-label={label ?? m.activity} className="m-0 list-none rounded-box border border-line bg-bg px-[18px] py-1.5">
        {list.map((e, i) => (
          <li key={e.id ?? `${e.time}-${i}`} className={cn("flex gap-3.5 py-3.5", i > 0 && "border-t border-line")}>
            <span aria-hidden className={cn("inline-grid size-8 shrink-0 place-items-center rounded-full [&>svg]:size-4", toneDot[e.tone ?? "info"])}>
              {e.icon ?? <History />}
            </span>
            <div className="grid min-w-0 flex-1 gap-[3px]">
              <b className="font-semibold text-heading">{e.title}</b>
              {e.by && <span className="text-[12.5px] text-ink-3">{e.by}</span>}
              {e.note && <div className="mt-1 rounded-lg bg-layer px-3 py-2 text-[13.5px] text-ink">{e.note}</div>}
              {e.change && (
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="sr-only">{m.changedFrom}</span>
                  <s className="text-ink-3">{e.change.from}</s>
                  <ArrowRight aria-hidden className="size-3.5 text-ink-3 rtl:rotate-180" />
                  <span className="sr-only">{m.changedTo}</span>
                  <b className="font-semibold text-heading">{e.change.to}</b>
                </div>
              )}
            </div>
            <time dir="ltr" dateTime={e.time.replace(" ", "T")} className="shrink-0 whitespace-nowrap text-[12.5px] tabular-nums text-ink-3">
              {e.time}
            </time>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ====================================================================== Settings */

/** A card of settings rows, separated by lines. */
export function SettingsList({ children, label, className }: { children: ReactNode; /** Accessible name of the group. */ label?: string; className?: string }) {
  return (
    <div role={label ? "group" : undefined} aria-label={label} className={cn("w-full divide-y divide-line rounded-box border border-line bg-bg px-[18px]", className)}>
      {children}
    </div>
  );
}

export interface SettingsRowProps {
  title: ReactNode;
  /** A line explaining the setting. */
  description?: ReactNode;
  /** The current value, shown before the control (for a button that edits it). */
  value?: ReactNode;
  /** One control: a Toggle (saves at once), a Button that opens a dialog, or a Select. */
  children?: ReactNode;
  className?: string;
}

/** A setting with its name, a line of explanation and one control on the end. */
export function SettingsRow({ title, description, value, children, className }: SettingsRowProps) {
  return (
    <div className={cn("flex min-h-16 items-center gap-4 py-3.5", className)}>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <b className="font-semibold text-heading">{title}</b>
        {description && <small className="text-[13px] text-ink-2">{description}</small>}
      </div>
      {value !== undefined && <span className="me-1.5 text-[13.5px] text-ink-2">{value}</span>}
      {children}
    </div>
  );
}

/* ====================================================================== Custom-field filters */

export interface CustomFieldType {
  value: string;
  label: string;
  /** The type's own fields; each becomes a filter input. */
  fields: readonly { key: string; label: string; placeholder?: string }[];
}

export interface CustomFieldFilterValue {
  type: string | null;
  /** Field key → text typed for it. */
  fields: Record<string, string>;
}

export interface CustomFieldFiltersProps {
  types: readonly CustomFieldType[];
  /** Label of the type select. */
  typeLabel?: ReactNode;
  allTypesLabel?: string;
  value?: CustomFieldFilterValue;
  defaultValue?: CustomFieldFilterValue;
  onValueChange?: (value: CustomFieldFilterValue) => void;
  /** The applied filters line under the inputs. Defaults to true. */
  showApplied?: boolean;
  className?: string;
}

const NO_FILTER: CustomFieldFilterValue = { type: null, fields: {} };

/** Choosing a record type opens that type's own fields as extra filters, applied as chips. */
export function CustomFieldFilters({ types, typeLabel, allTypesLabel, value, defaultValue = NO_FILTER, onValueChange, showApplied = true, className }: CustomFieldFiltersProps) {
  const m = useMessages();
  const [v, setV] = useControllableState(value, defaultValue, onValueChange);
  const type = types.find((t) => t.value === v.type);
  const applied = type ? type.fields.filter((f) => v.fields[f.key]?.trim()) : [];
  return (
    <div className={cn("grid w-full gap-3", className)}>
      <div className="flex flex-wrap items-end gap-3">
        <Select
          label={typeLabel ?? m.type}
          className="w-60"
          options={[{ value: "", label: allTypesLabel ?? m.allTypes }, ...types.map((t) => ({ value: t.value, label: t.label }))]}
          value={v.type ?? ""}
          onValueChange={(t) => setV({ type: t || null, fields: {} })}
        />
        <Button kind="ghost" size="md" icon={<RotateCcw />} onClick={() => setV(NO_FILTER)}>
          {m.reset}
        </Button>
      </div>
      <div className="grid transition-[grid-template-rows] duration-300 ease-entrance" style={{ gridTemplateRows: type ? "1fr" : "0fr" }} inert={!type}>
        <div className="overflow-hidden">
          <section aria-label={m.customFieldFilters} className="grid gap-3 rounded-box border border-line bg-bg px-4 py-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-heading">
              <SlidersHorizontal aria-hidden className="size-4 text-ink-2" />
              {m.customFieldFilters}
            </div>
            {type && type.fields.length > 0 ? (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
                {type.fields.map((f) => (
                  <TextInput
                    key={f.key}
                    label={f.label}
                    placeholder={f.placeholder ?? f.label}
                    autoComplete="off"
                    value={v.fields[f.key] ?? ""}
                    onChange={(e) => setV({ ...v, fields: { ...v.fields, [f.key]: e.target.value } })}
                  />
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-ink-3">{type ? m.noCustomFields : m.chooseTypeHint}</p>
            )}
          </section>
        </div>
      </div>
      {showApplied && (
        <div aria-live="polite" className="flex min-h-10 flex-wrap items-center gap-2 rounded-lg bg-layer px-3 py-2 text-[13px]">
          <span className="text-ink-2">{m.appliedFilters}:</span>
          {!type && <span className="text-ink-3">{m.none}</span>}
          {type && (
            <Tag type="blue" size="sm" onDismiss={() => setV(NO_FILTER)} dismissLabel={`${m.type}: ${type.label}`}>
              {m.type}: {type.label}
            </Tag>
          )}
          {applied.map((f) => (
            <Tag key={f.key} size="sm" onDismiss={() => setV({ ...v, fields: { ...v.fields, [f.key]: "" } })} dismissLabel={f.label}>
              {f.label}: {v.fields[f.key]}
            </Tag>
          ))}
          <span className="ms-auto tabular-nums text-ink-2">{m.filtersCount((type ? 1 : 0) + applied.length)}</span>
        </div>
      )}
    </div>
  );
}

/* ====================================================================== Reference chip */

export interface ReferenceChipProps {
  /** The reference number. Always shown left to right, even in Arabic. */
  value: string;
  /** Clicking copies the number; the icon turns into a check for a moment. */
  copy?: boolean;
  /** Opens the record. */
  href?: string;
  onClick?: () => void;
  /** reference: a bordered chip. code: a small monospace tag for codes like "device_handover". */
  variant?: "reference" | "code";
  className?: string;
}

/** A record's reference number as a small chip that opens the record or copies the number. */
export function ReferenceChip({ value, copy, href, onClick, variant = "reference", className }: ReferenceChipProps) {
  const m = useMessages();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1200);
    return () => clearTimeout(t);
  }, [done]);
  if (variant === "code")
    return (
      <span dir="ltr" className={cn("inline-flex h-5 items-center rounded-full bg-neutral-bg px-2 font-mono text-[11px] text-neutral-text", className)}>
        {value}
      </span>
    );
  const cls = cn(
    "inline-flex h-[30px] items-center gap-2 rounded-lg border px-3 font-sans text-sm tabular-nums text-ink no-underline transition-[border-color,background-color] duration-[110ms]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    done ? "border-success bg-success-bg" : "border-line-2 bg-bg",
    (copy || href || onClick) && !done && "cursor-pointer hover:border-ss-blue-300 hover:bg-info-bg",
    className,
  );
  if (copy)
    return (
      <button
        type="button"
        dir="ltr"
        aria-label={m.copyValue(value)}
        onClick={async () => {
          if (await copyText(value)) setDone(true);
          onClick?.();
        }}
        className={cls}
      >
        {value}
        {done ? <Check aria-hidden className="size-3.5 text-success-text" /> : <Copy aria-hidden className="size-3.5 text-ink-3" />}
        <span className="sr-only" aria-live="polite">
          {done ? m.copied : ""}
        </span>
      </button>
    );
  if (href)
    return (
      <a href={href} dir="ltr" onClick={onClick} className={cls}>
        {value}
      </a>
    );
  if (onClick)
    return (
      <button type="button" dir="ltr" onClick={onClick} className={cls}>
        {value}
      </button>
    );
  return (
    <span dir="ltr" className={cls}>
      {value}
    </span>
  );
}
