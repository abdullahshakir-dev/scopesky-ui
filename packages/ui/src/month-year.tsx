"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "./icons.js";
import { useMessages } from "./locale.js";
import { cn } from "./utils.js";

/*
 * The month and year part of a calendar, shared by Calendar and DateRangePicker.
 * Internal: not exported from the package.
 */

/** What a calendar shows: its days, or a grid to jump to another month or year. */
export type CalendarMode = "days" | "months" | "years";

const YEARS_PER_PAGE = 12;
const COLUMNS = 3;

const addMonths = (view: Date, n: number) => new Date(view.getFullYear(), view.getMonth() + n, 1);

/** How many months the header arrows, and one step in the grid, move by. */
const pageMonths: Record<CalendarMode, number> = { days: 1, months: 12, years: 12 * YEARS_PER_PAGE };
const stepMonths = { months: 1, years: 12 };

export interface MonthYearHeaderProps {
  /** Any day in the month on show. */
  view: Date;
  mode: CalendarMode;
  onViewChange: (view: Date) => void;
  onModeChange: (mode: CalendarMode) => void;
  className?: string;
  previousClassName?: string;
  nextClassName?: string;
}

export function MonthYearHeader({ view, mode, onViewChange, onModeChange, className, previousClassName, nextClassName }: MonthYearHeaderProps) {
  const m = useMessages();
  const monthButton = useRef<HTMLButtonElement>(null);
  const lastMode = useRef(mode);

  // Choosing a month removes the button that had focus, so hand focus to the header.
  useEffect(() => {
    if (mode === "days" && lastMode.current !== "days" && document.activeElement === document.body) monthButton.current?.focus();
    lastMode.current = mode;
  }, [mode]);

  const previousLabel = { days: m.previousMonth, months: m.previousYear, years: m.previousYears }[mode];
  const nextLabel = { days: m.nextMonth, months: m.nextYear, years: m.nextYears }[mode];
  const arrow = "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-2 hover:bg-layer-hover hover:text-ink";
  const title = "inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-ink transition-colors duration-[110ms] hover:bg-layer-hover aria-expanded:bg-layer-hover";
  const chevron = (expanded: boolean) => <ChevronDown aria-hidden className={cn("size-3.5 text-ink-2 transition-transform duration-[110ms]", expanded && "rotate-180")} />;
  const month = m.months[view.getMonth()];
  const year = view.getFullYear();

  return (
    <div className={cn("flex items-center justify-between", className)}>
      <button type="button" aria-label={previousLabel} onClick={() => onViewChange(addMonths(view, -pageMonths[mode]))} className={cn(arrow, previousClassName)}>
        <ChevronLeft className="size-4 rtl:rotate-180" />
      </button>
      <div className="flex items-center" aria-live="polite">
        <button
          ref={monthButton}
          type="button"
          aria-label={`${m.chooseMonth}: ${month}`}
          aria-expanded={mode === "months"}
          onClick={() => onModeChange(mode === "months" ? "days" : "months")}
          className={title}
        >
          {month}
          {chevron(mode === "months")}
        </button>
        <button
          type="button"
          aria-label={`${m.chooseYear}: ${year}`}
          aria-expanded={mode === "years"}
          onClick={() => onModeChange(mode === "years" ? "days" : "years")}
          className={cn(title, "tabular-nums")}
        >
          {year}
          {chevron(mode === "years")}
        </button>
      </div>
      <button type="button" aria-label={nextLabel} onClick={() => onViewChange(addMonths(view, pageMonths[mode]))} className={cn(arrow, nextClassName)}>
        <ChevronRight className="size-4 rtl:rotate-180" />
      </button>
    </div>
  );
}

export interface MonthYearGridProps {
  view: Date;
  mode: "months" | "years";
  /** Arrow keys moved to another month or year. */
  onViewChange: (view: Date) => void;
  /** A month or year was chosen; `view` is its month. */
  onPick: (view: Date) => void;
  min?: Date;
  max?: Date;
  className?: string;
}

/** Twelve months of the year on show, or the twelve years around it. */
export function MonthYearGrid({ view, mode, onViewChange, onPick, min, max, className }: MonthYearGridProps) {
  const m = useMessages();
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(true);
  const year = view.getFullYear();
  const firstYear = Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;
  const today = new Date();

  // Focus the current cell when the grid opens or an arrow key moves, not when the header's arrows do.
  useEffect(() => {
    if (moveFocus.current) grid.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    moveFocus.current = false;
  }, [view, mode]);

  const isBlocked = (d: Date) => {
    const y = d.getFullYear();
    const first = mode === "months" ? d : new Date(y, 0, 1);
    const afterLast = mode === "months" ? addMonths(d, 1) : new Date(y + 1, 0, 1);
    return (!!min && afterLast <= min) || (!!max && first > max);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, d: Date) => {
    const forward = getComputedStyle(e.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    const step = { [forward]: 1, [back]: -1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = addMonths(d, step * stepMonths[mode]);
    if (isBlocked(next)) return;
    moveFocus.current = true;
    onViewChange(next);
  };

  return (
    <div ref={grid} role="group" aria-label={mode === "months" ? m.chooseMonth : m.chooseYear} className={cn("grid grid-cols-3 gap-1.5 py-1", className)}>
      {Array.from({ length: 12 }, (_, i) => {
        const d = mode === "months" ? new Date(year, i, 1) : new Date(firstYear + i, view.getMonth(), 1);
        const isCurrent = mode === "months" ? i === view.getMonth() : d.getFullYear() === year;
        const isNow = d.getFullYear() === today.getFullYear() && (mode === "years" || i === today.getMonth());
        return (
          <button
            key={i}
            type="button"
            aria-pressed={isCurrent}
            aria-current={isNow ? "date" : undefined}
            disabled={isBlocked(d)}
            onClick={() => {
              moveFocus.current = true;
              onPick(d);
            }}
            onKeyDown={(e) => handleKeyDown(e, d)}
            className={cn(
              "h-12 rounded-lg text-sm tabular-nums text-ink transition-colors duration-[70ms] hover:bg-hover focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed disabled:text-placeholder disabled:hover:bg-transparent",
              isNow && !isCurrent && "font-semibold text-link",
              isCurrent && "bg-primary font-semibold text-on-color hover:bg-primary-hover disabled:bg-layer-hover",
            )}
          >
            {mode === "months" ? m.months[i] : d.getFullYear()}
          </button>
        );
      })}
    </div>
  );
}
