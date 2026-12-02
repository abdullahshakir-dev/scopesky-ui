"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Filter, RotateCcw, Search as SearchIcon, X } from "./icons.js";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { Kbd } from "./data.js";
import { useControllableState, useDismiss } from "./hooks.js";
import { useMessages } from "./locale.js";

export interface FilterBarOption {
  value: string;
  label: string;
  icon?: ReactNode;
  /** How many results this option would give. Shown as a small badge. */
  count?: number;
}

export interface FilterBarFilter {
  id: string;
  label: string;
  icon?: ReactNode;
  options: readonly FilterBarOption[];
  /** Several values at once, confirmed with Apply. */
  multiple?: boolean;
  /** Adds a search box at the top of the list. */
  searchable?: boolean;
  /** Adds an "All …" first row that clears this filter, e.g. "All types". */
  allLabel?: string;
  /** Count shown on the "All …" row. */
  allCount?: number;
}

export type FilterBarValues = Record<string, readonly string[]>;

export interface FilterBarProps {
  filters: readonly FilterBarFilter[];
  values?: FilterBarValues;
  defaultValues?: FilterBarValues;
  onValuesChange?: (values: FilterBarValues) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  placeholder?: string;
  /** The Search button, or Enter in the search box. */
  onSearch?: (query: string, values: FilterBarValues) => void;
  /** Extra fields shown in a panel under the bar when "Filters" is pressed. */
  more?: ReactNode;
  /** Number of extra filters set inside `more`, shown on the Filters button. */
  moreCount?: number;
  /** Called by Reset and "Clear all", after the bar's own filters are cleared. Clear your `more` fields here. */
  onReset?: () => void;
  /** Extra chips for filters set inside `more`, shown in the applied band. */
  extraApplied?: readonly { id: string; label: ReactNode; icon?: ReactNode; onRemove: () => void }[];
  /** Shown at the end of the applied band, e.g. "12 letters". */
  resultText?: ReactNode;
  /** Pressing "/" anywhere on the page focuses the search box. Defaults to true. */
  slashShortcut?: boolean;
  className?: string;
}

const EMPTY: FilterBarValues = {};

/**
 * Search box, filter chips with drop-down lists and a band of applied filters,
 * for the top of a table or a list of records.
 */
export function FilterBar({
  filters,
  values,
  defaultValues = EMPTY,
  onValuesChange,
  query,
  defaultQuery = "",
  onQueryChange,
  placeholder,
  onSearch,
  more,
  moreCount = 0,
  onReset,
  extraApplied = [],
  resultText,
  slashShortcut = true,
  className,
}: FilterBarProps) {
  const m = useMessages();
  const [vals, setVals] = useControllableState(values, defaultValues, onValuesChange);
  const [q, setQ] = useControllableState(query, defaultQuery, onQueryChange);
  const [openId, setOpenId] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slashShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const t = document.activeElement?.tagName ?? "";
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t) && !(document.activeElement as HTMLElement | null)?.isContentEditable && root.current?.isConnected) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [slashShortcut]);

  const set = (id: string, v: readonly string[]) => setVals({ ...vals, [id]: v });
  const labelOf = (f: FilterBarFilter, v: string) => f.options.find((o) => o.value === v)?.label ?? v;
  const applied = filters.flatMap((f) =>
    (vals[f.id] ?? []).map((v) => ({
      id: `${f.id}:${v}`,
      icon: f.options.find((o) => o.value === v)?.icon ?? f.icon,
      label: f.multiple ? labelOf(f, v) : `${f.label}: ${labelOf(f, v)}`,
      onRemove: () => set(f.id, (vals[f.id] ?? []).filter((x) => x !== v)),
    })),
  );
  const chips = [...applied, ...extraApplied];
  const any = !!q || chips.length > 0;
  const resetAll = () => {
    setQ("");
    setVals({});
    onReset?.();
  };

  return (
    <div ref={root} className={cn("w-full overflow-visible rounded-box border border-line bg-bg", className)}>
      <div className="flex flex-wrap items-center gap-2 p-2.5">
        <label className="flex h-10 min-w-[200px] flex-[1_1_240px] items-center gap-2.5 rounded-box border border-transparent bg-layer pe-2 ps-3 transition-[background-color,box-shadow] duration-[110ms] focus-within:bg-bg focus-within:shadow-[inset_0_-2px_0_var(--field-line)]">
          <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSearch?.(q.trim(), vals);
              if (e.key === "Escape" && q) setQ("");
            }}
            placeholder={placeholder ?? m.filterBarSearch}
            aria-label={placeholder ?? m.filterBarSearch}
            className="h-[38px] min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-placeholder"
          />
          {q ? (
            <button type="button" aria-label={m.clearSearch} onClick={() => setQ("")} className="inline-grid size-6 place-items-center rounded-md text-ink-2 hover:bg-hover">
              <X className="size-3.5" />
            </button>
          ) : (
            slashShortcut && <Kbd className="h-[22px]">/</Kbd>
          )}
        </label>
        {filters.map((f) => (
          <FilterChip
            key={f.id}
            filter={f}
            value={vals[f.id] ?? []}
            open={openId === f.id}
            onOpenChange={(o) => setOpenId(o ? f.id : null)}
            onChange={(v) => set(f.id, v)}
          />
        ))}
        {more && (
          <button
            type="button"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(!moreOpen)}
            className={cn(chipCls, moreOpen && "border-focus shadow-[0_0_0_1px_var(--focus)]")}
          >
            <Filter aria-hidden className="size-4 text-ink-2" />
            <span>{m.filters}</span>
            {moreCount > 0 && (
              <span className="inline-grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-ss-blue-100 px-1.5 text-[11.5px] font-semibold text-ss-blue-800 dark:bg-info-bg dark:text-info-text">{moreCount}</span>
            )}
            <ChevronDown aria-hidden className={cn("size-3.5 text-ink-2 transition-transform duration-150", moreOpen && "rotate-180")} />
          </button>
        )}
        {any && (
          <Button kind="ghost" size="md" onClick={resetAll}>
            <span className="inline-flex items-center gap-2 text-ink">
              <RotateCcw aria-hidden className="size-4" />
              {m.reset}
            </span>
          </Button>
        )}
        <Button size="md" onClick={() => onSearch?.(q.trim(), vals)}>
          <span className="inline-flex items-center gap-2">
            <SearchIcon aria-hidden className="size-4" />
            {m.search}
          </span>
        </Button>
      </div>
      {more && (
        <div className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", moreOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <div className="overflow-hidden" inert={!moreOpen}>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3 border-t border-line p-3">{more}</div>
          </div>
        </div>
      )}
      <div className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", chips.length ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden" inert={!chips.length}>
          <div className="flex flex-wrap items-center gap-2 rounded-b-box border-t border-line bg-layer py-2.5 pe-3 ps-4">
            <span className="text-[13px] text-ink-2">{m.appliedFilters}</span>
            {chips.map((c) => (
              <span key={c.id} className="inline-flex h-[30px] animate-pop items-center gap-1.5 rounded-box border border-line bg-bg pe-1.5 ps-2.5 text-[13px] text-ink [&>svg]:size-3.5 [&>svg]:text-ink-2">
                {c.icon}
                <span>{c.label}</span>
                <button type="button" aria-label={m.removeFilter(typeof c.label === "string" ? c.label : "")} onClick={c.onRemove} className="inline-grid size-5 place-items-center rounded-full text-ink-2 hover:bg-press hover:text-ink">
                  <X className="size-3" />
                </button>
              </span>
            ))}
            <button type="button" onClick={resetAll} className="p-1 text-[13.5px] font-semibold text-link hover:underline">
              {m.clearAll}
            </button>
            {resultText !== undefined && (
              <span aria-live="polite" className="ms-auto font-semibold tabular-nums text-ink">
                {resultText}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const chipCls =
  "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-box border border-line bg-bg pe-2.5 ps-3 text-sm text-ink transition-[border-color,background-color,box-shadow] duration-[110ms] hover:border-line-2 hover:bg-layer";

function FilterChip({ filter: f, value, open, onOpenChange, onChange }: { filter: FilterBarFilter; value: readonly string[]; open: boolean; onOpenChange: (o: boolean) => void; onChange: (v: readonly string[]) => void }) {
  const m = useMessages();
  const listId = useId();
  const ref = useDismiss<HTMLDivElement>(open, () => onOpenChange(false));
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<readonly string[]>(value);
  const [active, setActive] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const isSet = value.length > 0;
  const shown = f.options.filter((o) => !search || o.label.toLowerCase().includes(search.trim().toLowerCase()));
  const rows: (FilterBarOption | null)[] = f.allLabel && !f.multiple && !search ? [null, ...shown] : shown;
  const selected = f.multiple ? pending : value;
  const valueText = !isSet ? "" : value.length === 1 ? (f.options.find((o) => o.value === value[0])?.label ?? value[0]) : m.nSelected(value.length);
  const chipIcon = !f.multiple && isSet ? (f.options.find((o) => o.value === value[0])?.icon ?? f.icon) : f.icon;

  const toggleOpen = (o: boolean) => {
    if (o) {
      setSearch("");
      setPending(value);
      setActive(0);
    }
    onOpenChange(o);
  };
  const choose = (o: FilterBarOption | null) => {
    if (f.multiple) {
      if (!o) return;
      setPending((p) => (p.includes(o.value) ? p.filter((x) => x !== o.value) : [...p, o.value]));
      return;
    }
    onChange(o ? [o.value] : []);
    toggleOpen(false);
    btn.current?.focus();
  };

  return (
    <div ref={ref} className="relative">
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => toggleOpen(!open)}
        className={cn(chipCls, isSet && "bg-layer", open && "border-focus shadow-[0_0_0_1px_var(--focus)]", "[&>svg]:size-4")}
      >
        {chipIcon && <span className="inline-flex text-ink-2 [&>svg]:size-4">{chipIcon}</span>}
        <span>
          {f.label}
          {isSet && (
            <>
              : <b className="font-semibold">{valueText}</b>
            </>
          )}
        </span>
        {isSet ? (
          <span
            role="button"
            tabIndex={0}
            aria-label={m.clearFilter(f.label)}
            onClick={(e) => {
              e.stopPropagation();
              onChange([]);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onChange([]);
              }
            }}
            className="-me-1 inline-grid size-5 place-items-center rounded-full hover:bg-press"
          >
            <X className="size-3" />
          </span>
        ) : (
          <ChevronDown aria-hidden className={cn("!size-3.5 text-ink-2 transition-transform duration-150", open && "rotate-180")} />
        )}
      </button>
      {open && (
        <div className="absolute start-0 top-full z-40 mt-1.5 w-[300px] animate-pop overflow-hidden rounded-box border border-line bg-bg shadow-ui-3">
          {f.searchable && (
            <div className="px-2 pb-1 pt-2">
              <label className="flex h-9 items-center gap-2 rounded-box bg-layer px-2.5 focus-within:shadow-[inset_0_-2px_0_var(--field-line)]">
                <SearchIcon aria-hidden className="size-4 text-ink-3" />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setActive((a) => Math.min(rows.length - 1, a + 1));
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setActive((a) => Math.max(0, a - 1));
                    } else if (e.key === "Enter" && rows[active] !== undefined) {
                      e.preventDefault();
                      choose(rows[active]);
                    } else if (e.key === "Escape") {
                      toggleOpen(false);
                      btn.current?.focus();
                    }
                  }}
                  placeholder={m.searchIn(f.label)}
                  aria-label={m.searchIn(f.label)}
                  aria-controls={listId}
                  aria-activedescendant={rows.length ? `${listId}-${active}` : undefined}
                  className="h-[34px] min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-placeholder"
                />
              </label>
            </div>
          )}
          <ul id={listId} role="listbox" aria-label={f.label} aria-multiselectable={f.multiple || undefined} className="m-0 max-h-[260px] list-none overflow-y-auto p-1">
            {rows.length === 0 && <li className="px-3 py-2.5 text-sm text-ink-3">{m.noMatches}</li>}
            {rows.map((o, i) => {
              const on = o ? selected.includes(o.value) : selected.length === 0;
              return (
                <li
                  key={o?.value ?? "__all"}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={on}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(o)}
                  className={cn("flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm text-ink [&>svg]:size-4", i === active && "bg-hover", on && "font-semibold")}
                >
                  {f.multiple && (
                    <span aria-hidden className={cn("grid size-4 place-items-center rounded-[4px] border-[1.5px]", on ? "border-primary bg-primary text-white" : "border-line-strong")}>
                      {on && <Check className="size-3" strokeWidth={3} />}
                    </span>
                  )}
                  {o ? o.icon : f.icon}
                  <span className="flex-1">{o ? o.label : f.allLabel}</span>
                  {(o ? o.count : f.allCount) !== undefined && (
                    <span className={cn("rounded-full px-[7px] py-px text-[11.5px] font-normal tabular-nums text-ink-2", on ? "bg-bg" : "bg-layer")}>{o ? o.count : f.allCount}</span>
                  )}
                  {!f.multiple && on && <Check aria-hidden className="ms-1.5 size-4 text-primary" />}
                </li>
              );
            })}
          </ul>
          {f.multiple && (
            <div className="flex justify-end gap-2 border-t border-line p-2">
              <Button kind="ghost" size="sm" onClick={() => setPending([])}>
                {m.clear}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  onChange(pending);
                  toggleOpen(false);
                  btn.current?.focus();
                }}
              >
                {m.apply}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
