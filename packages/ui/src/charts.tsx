"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChartColumn, Table2 } from "./icons.js";
import { cn } from "./utils.js";
import { useMessages, type Messages } from "./locale.js";

/*
 * Charts: line, donut, grouped bars, ranked bars, scatter and a correlation matrix,
 * each in a glass card with a built-in table view. Plain SVG and HTML: no chart library.
 *
 * Colours come from the --chart-* tokens in styles.css, so dark mode picks its own
 * steps. Series take the five categorical colours in a fixed order; a sixth series
 * should be folded into "Other" rather than given a new colour.
 */

/* ---------- palette ---------- */

/** The five series colours, as CSS variables, in the order they must be used. */
export const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"] as const;

/** The diverging scale, negative to positive, as CSS variables (9 steps, gray in the middle). */
export const divergingColors = [
  "var(--chart-div-n4)",
  "var(--chart-div-n3)",
  "var(--chart-div-n2)",
  "var(--chart-div-n1)",
  "var(--chart-div-0)",
  "var(--chart-div-p1)",
  "var(--chart-div-p2)",
  "var(--chart-div-p3)",
  "var(--chart-div-p4)",
] as const;

/** The same palette as hex values, for docs, Figma variables and canvas code. */
export const chartPalette = {
  names: ["Sky Blue", "Coral", "Green", "Violet", "Amber"],
  light: ["#1F8FD6", "#EF8A63", "#0D8C6C", "#8577DE", "#E4A817"],
  dark: ["#319DD4", "#DB7149", "#0B7050", "#8D80E2", "#BE8812"],
  divergingLight: ["#D9683D", "#EF8A63", "#F6B595", "#FBDCCB", "#EEF1F4", "#D3E7F6", "#9DCBEE", "#4FA3DF", "#1F7FC4"],
  divergingDark: ["#E07A50", "#B9603F", "#7A4535", "#45302D", "#1D3140", "#173E57", "#1D5A80", "#2A7FB5", "#47A3DC"],
} as const;

const seriesColor = (i: number, color?: string) => color ?? chartColors[i % chartColors.length];

/* ---------- helpers ---------- */

const read = (row: unknown, key: string) => (row as Record<string, unknown>)[key];
const num = (row: unknown, key: string) => {
  const v = Number(read(row, key));
  return Number.isFinite(v) ? v : 0;
};
const text = (v: unknown) => (v == null ? "" : String(v));
const plain = (n: number) => n.toLocaleString();
const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const MINUS = "−";
const signed = (n: number, digits = 2) => (n > 0 ? "+" : n < 0 ? MINUS : "") + Math.abs(n).toFixed(digits);

/** Round tick values covering [min, max] with about `count` steps. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  const span = max - min || Math.abs(max) || 1;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 10].map((k) => k * mag).find((k) => k >= raw - 1e-9) ?? raw;
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const out: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
  return out;
}

/** Pearson's r for two equal-length lists. NaN when either list has no spread. */
export function pearson(xs: readonly number[], ys: readonly number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return NaN;
  const mx = xs.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const my = ys.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

/** "strong positive", "weak negative" … in the current language. */
export function describeCorrelation(r: number, m: Pick<Messages, "correlationStrength" | "correlationSign">): string {
  const a = Math.abs(r);
  const i = a < 0.1 ? 0 : a < 0.3 ? 1 : a < 0.6 ? 2 : 3;
  return i === 0 ? m.correlationStrength[0] : `${m.correlationStrength[i]} ${m.correlationSign[r < 0 ? 0 : 1]}`;
}

/** Width of an element, kept up to date. Starts at `fallback` so the server render has a size. */
function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(120, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Path for a bar with rounded top corners only, anchored to the baseline. */
function barPath(x: number, y: number, w: number, h: number, r = 4) {
  if (h <= 0) return "";
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

/* ---------- card, legend, tooltip, toggle ---------- */

export interface ChartCardProps {
  title: ReactNode;
  /** A line under the title, such as the units and the period. */
  description?: ReactNode;
  /** Controls at the top end: a range toggle, an overflow menu … */
  actions?: ReactNode;
  /** A one-line takeaway in a box under the chart. */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** The glass card every chart sits in. Use it on its own for custom figures. */
export function ChartCard({ title, description, actions, footer, children, className }: ChartCardProps) {
  return (
    <figure
      className={cn(
        "m-0 flex min-w-0 flex-col gap-4 rounded-[14px] border border-glass-border bg-glass p-5 text-ink shadow-glass backdrop-blur-xl backdrop-saturate-150",
        className,
      )}
    >
      <figcaption className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-5 text-heading">{title}</span>
          {description && <span className="mt-0.5 block text-xs text-ink-3">{description}</span>}
        </span>
        {actions && <span className="-me-1.5 -mt-1 flex shrink-0 items-center gap-1">{actions}</span>}
      </figcaption>
      {children}
      {footer && <p className="m-0 rounded-lg border border-glass-border bg-glass-strong/60 px-3 py-2 text-xs text-ink-2">{footer}</p>}
    </figure>
  );
}

export interface ChartLegendItem {
  label: ReactNode;
  color: string;
  /** line for line series and trends, dot for points and slices, square for bars. */
  shape?: "line" | "dot" | "square";
}

export function ChartLegend({ items, className }: { items: readonly ChartLegendItem[]; className?: string }) {
  return (
    <ul className={cn("m-0 flex list-none flex-wrap items-center gap-x-5 gap-y-1.5 p-0 text-xs text-ink-2", className)}>
      {items.map((it, i) => (
        <li key={i} className="inline-flex items-center gap-2">
          <span
            aria-hidden
            className={cn("shrink-0", it.shape === "line" ? "h-0.5 w-3 rounded-full" : it.shape === "dot" ? "size-2 rounded-full" : "size-2.5 rounded-[3px]")}
            style={{ background: it.color }}
          />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

export interface ChartToggleProps {
  options: readonly { value: string; label: ReactNode }[];
  value: string;
  onValueChange: (value: string) => void;
  /** What the choice is about, for screen readers ("Period"). */
  label: string;
  className?: string;
}

/** A small segmented control for chart headers, such as 6M / 12M. */
export function ChartToggle({ options, value, onValueChange, label, className }: ChartToggleProps) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex h-7 items-center gap-0.5 rounded-full border border-glass-border bg-layer/70 p-0.5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onValueChange(o.value)}
          className={cn(
            "h-full rounded-full px-2.5 text-[11px] font-semibold transition-[background-color,color,box-shadow] duration-[110ms]",
            value === o.value ? "bg-bg text-heading shadow-ui-1" : "text-ink-3 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

interface TipRow {
  color: string;
  value: ReactNode;
  label?: ReactNode;
  shape?: "line" | "dot" | "square";
}

/** The hover card: positioned at (x, y) inside the plot, flipped to stay inside it. */
function Tooltip({ x, y, width, title, rows, extra }: { x: number; y: number; width: number; title?: ReactNode; rows: TipRow[]; extra?: ReactNode }) {
  const flip = x > width * 0.62;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 w-max min-w-28 rounded-lg border border-glass-border bg-glass-strong px-3 py-2 text-xs text-ink shadow-ui-2 backdrop-blur-xl animate-pop"
      // `translate`, not `transform`: the entrance animation owns transform.
      style={{ left: x, top: y, translate: `${flip ? "calc(-100% - 14px)" : "14px"} -50%` }}
    >
      {title && <div className="mb-1 text-[11px] text-ink-3">{title}</div>}
      <div className="grid gap-1">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden className={cn("shrink-0", r.shape === "dot" ? "size-2 rounded-full" : r.shape === "square" ? "size-2 rounded-[2px]" : "h-0.5 w-2.5 rounded-full")} style={{ background: r.color }} />
            <b className="font-semibold tabular-nums text-heading">{r.value}</b>
            {r.label && <span className="text-ink-3">{r.label}</span>}
          </div>
        ))}
      </div>
      {extra && <div className="mt-1 text-[11px] text-ink-3">{extra}</div>}
    </div>
  );
}

/* ---------- shared frame: card + legend + table view ---------- */

export interface ChartBaseProps {
  title: ReactNode;
  description?: ReactNode;
  /** Extra controls at the top end, after the table toggle (a range toggle, an OverflowMenu …). */
  actions?: ReactNode;
  /** A one-line takeaway under the chart. */
  footer?: ReactNode;
  /** Shows a "View as table" button. The table is always there for screen readers. */
  tableToggle?: boolean;
  className?: string;
}

interface TableData {
  head: ReactNode[];
  rows: ReactNode[][];
}

function DataGrid({ head, rows, visible }: TableData & { visible: boolean }) {
  return (
    <table className={cn(visible ? "w-full border-collapse text-xs" : "sr-only")}>
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i} scope="col" className={cn(visible && "border-b border-line-2 px-2 py-2 font-medium text-ink-2", visible && (i ? "text-end" : "text-start"))}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className={cn(visible && "border-b border-line last:border-0")}>
            {r.map((c, j) =>
              j === 0 ? (
                <th key={j} scope="row" className={cn(visible && "px-2 py-1.5 text-start font-normal text-ink")}>
                  {c}
                </th>
              ) : (
                <td key={j} className={cn(visible && "px-2 py-1.5 text-end tabular-nums text-ink")}>
                  {c}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ChartFrame({ base, legend, table, children }: { base: ChartBaseProps; legend?: ReactNode; table: TableData; children: ReactNode }) {
  const m = useMessages();
  const [asTable, setAsTable] = useState(false);
  const toggle = base.tableToggle && (
    <button
      type="button"
      aria-pressed={asTable}
      onClick={() => setAsTable(!asTable)}
      className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-ink-2 transition-[background-color,color] duration-[110ms] hover:bg-hover hover:text-ink"
    >
      {asTable ? <ChartColumn aria-hidden className="size-3.5" /> : <Table2 aria-hidden className="size-3.5" />}
      {asTable ? m.viewAsChart : m.viewAsTable}
    </button>
  );
  return (
    <ChartCard
      title={base.title}
      description={base.description}
      footer={base.footer}
      className={base.className}
      actions={
        toggle || base.actions ? (
          <>
            {toggle}
            {base.actions}
          </>
        ) : undefined
      }
    >
      {asTable ? (
        <div className="max-h-80 overflow-auto scroll-slim">
          <DataGrid {...table} visible />
        </div>
      ) : (
        <>
          {legend}
          {children}
          <DataGrid {...table} visible={false} />
        </>
      )}
    </ChartCard>
  );
}

/** Arrow keys move the highlighted point; Escape (or leaving) clears it. */
function useActive(count: number, initial?: number) {
  const [active, setActive] = useState<number | null>(null);
  const shown = active ?? (initial != null && initial >= 0 && initial < count ? initial : null);
  const onKeyDown = (e: KeyboardEvent) => {
    if (!count) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      const from = shown ?? (d > 0 ? -1 : count);
      setActive(Math.min(count - 1, Math.max(0, from + d)));
    } else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(count - 1);
    else if (e.key === "Escape") setActive(null);
  };
  return { active: shown, setActive, onKeyDown };
}

const plotFocus = "relative outline-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus";

/* ---------- line chart ---------- */

export interface ChartSeries<T> {
  /** The field in each row that holds this series' number. */
  key: keyof T & string;
  label: string;
  /** Any CSS color. Defaults to the next chart colour in order. */
  color?: string;
}

export interface LineChartProps<T> extends ChartBaseProps {
  data: readonly T[];
  /** The field holding each point's label (the x axis). */
  xKey: keyof T & string;
  series: readonly ChartSeries<T>[];
  /** Washes the area under the first series. Default true. */
  area?: boolean;
  /** Names the last value of each series at the line's end. Default true. */
  endLabels?: boolean;
  /** The point highlighted before anyone hovers, e.g. the latest month. */
  defaultActiveIndex?: number;
  /** Values in tooltips and end labels ("1,420 TB"). */
  valueFormatter?: (value: number) => string;
  /** Values on the y axis. Defaults to plain numbers. */
  tickFormatter?: (value: number) => string;
  /** Plot height in px. Default 220. */
  height?: number;
}

export function LineChart<T>({
  data,
  xKey,
  series,
  area = true,
  endLabels = true,
  defaultActiveIndex,
  valueFormatter = plain,
  tickFormatter = plain,
  height = 220,
  ...base
}: LineChartProps<T>) {
  const id = useId().replace(/:/g, "");
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const n = data.length;
  const { active, setActive, onKeyDown } = useActive(n, defaultActiveIndex);
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => num(d, s.key))));
  const ticks = niceTicks(0, max);
  const top = ticks[ticks.length - 1];
  const pl = 40;
  const pr = endLabels ? 76 : 12;
  const pt = 8;
  const pb = 26;
  const pw = Math.max(1, width - pl - pr);
  const ph = height - pt - pb;
  const x = (i: number) => pl + (n < 2 ? pw / 2 : (i / (n - 1)) * pw);
  const y = (v: number) => pt + ph - (v / top) * ph;
  const color = (i: number) => seriesColor(i, series[i].color);
  const lines = series.map((s) => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(num(d, s.key)).toFixed(1)}`).join(""));
  const labelEvery = Math.max(1, Math.ceil((n * 36) / pw));

  // End labels: start at each series' last value, then push apart so none overlap.
  const ends = series
    .map((s, i) => ({ i, v: n ? num(data[n - 1], s.key) : 0 }))
    .map((e) => ({ ...e, y: y(e.v) }))
    .sort((a, b) => a.y - b.y);
  for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 16) ends[k].y = ends[k - 1].y + 16;

  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect();
    const px = clientX - r.left;
    setActive(Math.max(0, Math.min(n - 1, Math.round(((px - pl) / pw) * (n - 1)))));
  };

  return (
    <ChartFrame
      base={base}
      legend={<ChartLegend items={series.map((s, i) => ({ label: s.label, color: color(i), shape: "line" }))} />}
      table={{ head: ["", ...series.map((s) => s.label)], rows: data.map((d) => [text(read(d, xKey)), ...series.map((s) => valueFormatter(num(d, s.key)))]) }}
    >
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={typeof base.title === "string" ? base.title : undefined}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className={plotFocus}
        dir="ltr"
      >
        <svg width={width} height={height} className="block overflow-visible" aria-hidden onPointerMove={(e) => pick(e.clientX, e.currentTarget)} onPointerLeave={() => setActive(null)}>
          <defs>
            <linearGradient id={`${id}-wash`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color(0)} stopOpacity={0.18} />
              <stop offset="100%" stopColor={color(0)} stopOpacity={0} />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pl} x2={pl + pw} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--chart-axis)" : "var(--chart-grid)"} />
              <text x={pl - 8} y={y(t)} dy="0.35em" textAnchor="end" className="fill-ink-3 text-[10px]">
                {tickFormatter(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) =>
            i % labelEvery === 0 || i === n - 1 ? (
              <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-ink-3 text-[10px]">
                {text(read(d, xKey))}
              </text>
            ) : null,
          )}
          {area && series.length > 0 && n > 1 && <path d={`${lines[0]}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill={`url(#${id}-wash)`} />}
          {lines.map((p, i) => (
            <path key={i} d={p} fill="none" stroke={color(i)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {endLabels &&
            ends.map((e) => (
              <g key={e.i}>
                <circle cx={x(n - 1) + 14} cy={e.y} r={3} fill={color(e.i)} />
                <text x={x(n - 1) + 22} y={e.y} dy="0.35em" className="fill-heading text-[10px] font-semibold">
                  {valueFormatter(e.v)}
                </text>
              </g>
            ))}
          {active != null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={pt} y2={pt + ph} stroke="var(--chart-axis)" />
              {series.map((s, i) => (
                <circle key={s.key} cx={x(active)} cy={y(num(data[active], s.key))} r={4} fill={color(i)} stroke="var(--background)" strokeWidth={2} />
              ))}
            </g>
          )}
        </svg>
        {active != null && (
          <Tooltip
            x={x(active)}
            y={pt + ph / 2}
            width={width}
            title={text(read(data[active], xKey))}
            rows={series.map((s, i) => ({ color: color(i), value: valueFormatter(num(data[active], s.key)), label: s.label }))}
          />
        )}
      </div>
    </ChartFrame>
  );
}

/* ---------- donut ---------- */

export interface DonutChartProps<T> extends ChartBaseProps {
  data: readonly T[];
  /** The field with each slice's name. */
  nameKey: keyof T & string;
  /** The field with each slice's number. */
  valueKey: keyof T & string;
  /** One CSS color per slice. Defaults to the chart colours in order. */
  colors?: readonly string[];
  /** The big number in the middle. Defaults to the total, shortened (128.2K). */
  centerValue?: ReactNode;
  /** The word under it. Defaults to "Total". */
  centerLabel?: ReactNode;
  /** Values in the legend and tooltip. */
  valueFormatter?: (value: number) => string;
  /** Ring diameter in px. Default 168. */
  size?: number;
}

export function DonutChart<T>({ data, nameKey, valueKey, colors, centerValue, centerLabel, valueFormatter = compact, size = 168, ...base }: DonutChartProps<T>) {
  const m = useMessages();
  const [hover, setHover] = useState<number | null>(null);
  const values = data.map((d) => Math.max(0, num(d, valueKey)));
  const total = values.reduce((a, b) => a + b, 0) || 1;
  const color = (i: number) => colors?.[i] ?? seriesColor(i);
  const stroke = Math.round(size * 0.16);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = data.length > 1 ? 3 : 0;
  const arcs = values.map((v, i) => ({
    start: (values.slice(0, i).reduce((a, b) => a + b, 0) / total) * c,
    len: Math.max(0, (v / total) * c - gap),
  }));
  const pct = (v: number) => `${Math.round((v / total) * 100)}%`;
  return (
    <ChartFrame base={base} table={{ head: ["", "%", ""], rows: data.map((d, i) => [text(read(d, nameKey)), pct(values[i]), valueFormatter(values[i])]) }}>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} aria-hidden className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--chart-grid)" strokeWidth={stroke} />
            {arcs.map((a, i) => (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={color(i)}
                strokeWidth={hover === i ? stroke + 4 : stroke}
                strokeDasharray={`${a.len} ${c}`}
                strokeDashoffset={-a.start}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                className="transition-[opacity,stroke-width] duration-150"
                style={{ opacity: hover == null || hover === i ? 1 : 0.35 }}
              />
            ))}
          </svg>
          <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-semibold leading-tight tabular-nums text-heading">{hover == null ? (centerValue ?? compact(total)) : pct(values[hover])}</span>
            <span className="max-w-[60%] truncate text-[11px] text-ink-3">{hover == null ? (centerLabel ?? m.total) : text(read(data[hover], nameKey))}</span>
          </div>
        </div>
        <ul className="m-0 grid min-w-44 flex-1 list-none gap-1 p-0 text-xs">
          {data.map((d, i) => (
            <li
              key={i}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              className={cn("grid grid-cols-[auto_1fr_auto_auto] items-center gap-x-3 rounded-md px-1.5 py-1 transition-colors", hover === i && "bg-hover")}
            >
              <span aria-hidden className="size-2 rounded-full" style={{ background: color(i) }} />
              <span className="truncate text-ink-2">{text(read(d, nameKey))}</span>
              <b className="w-9 text-end font-semibold tabular-nums text-heading">{pct(values[i])}</b>
              <span className="w-10 text-end tabular-nums text-ink-3">{valueFormatter(values[i])}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartFrame>
  );
}

/* ---------- grouped bar chart ---------- */

/** @deprecated Use ChartSeries. */
export type BarSeries<T> = ChartSeries<T>;

export interface BarChartProps<T> extends Omit<ChartBaseProps, "title"> {
  data: readonly T[];
  /** The field holding each bar group's label (the x axis). */
  categoryKey: keyof T & string;
  series: readonly ChartSeries<T>[];
  title?: ReactNode;
  /** @deprecated Use title. */
  label?: ReactNode;
  /** With two series, the tooltip shows the first against the second ("+22% on 2025"). */
  showChange?: boolean;
  /** The group highlighted before anyone hovers. */
  defaultActiveIndex?: number;
  valueFormatter?: (value: number) => string;
  tickFormatter?: (value: number) => string;
  /** Plot height in px. Default 220. */
  height?: number;
}

export function BarChart<T>({
  data,
  categoryKey,
  series,
  title,
  label,
  showChange,
  defaultActiveIndex,
  valueFormatter = plain,
  tickFormatter = plain,
  height = 220,
  ...rest
}: BarChartProps<T>) {
  const m = useMessages();
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const n = data.length;
  const { active, setActive, onKeyDown } = useActive(n, defaultActiveIndex);
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => num(d, s.key))));
  const ticks = niceTicks(0, max);
  const top = ticks[ticks.length - 1];
  const pl = 40;
  const pr = 8;
  const pt = 8;
  const pb = 26;
  const pw = Math.max(1, width - pl - pr);
  const ph = height - pt - pb;
  const band = pw / Math.max(1, n);
  const gap = 3;
  const bw = Math.max(4, Math.min(20, (band * 0.62 - gap * (series.length - 1)) / Math.max(1, series.length)));
  const groupW = bw * series.length + gap * (series.length - 1);
  const y = (v: number) => pt + ph - (v / top) * ph;
  const color = (i: number) => seriesColor(i, series[i].color);
  const base = { ...rest, title: title ?? label };
  const change = (d: T) => {
    if (!showChange || series.length < 2) return undefined;
    const a = num(d, series[0].key);
    const b = num(d, series[1].key);
    if (!b) return undefined;
    const p = Math.round(((a - b) / b) * 100);
    return m.changeOn(`${p > 0 ? "+" : p < 0 ? MINUS : ""}${Math.abs(p)}%`, series[1].label);
  };
  return (
    <ChartFrame
      base={base}
      legend={<ChartLegend items={series.map((s, i) => ({ label: s.label, color: color(i), shape: "square" }))} />}
      table={{ head: ["", ...series.map((s) => s.label)], rows: data.map((d) => [text(read(d, categoryKey)), ...series.map((s) => valueFormatter(num(d, s.key)))]) }}
    >
      <div ref={ref} tabIndex={0} role="group" aria-label={typeof base.title === "string" ? base.title : undefined} onKeyDown={onKeyDown} onBlur={() => setActive(null)} className={plotFocus} dir="ltr">
        <svg width={width} height={height} aria-hidden className="block overflow-visible" onPointerLeave={() => setActive(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pl} x2={pl + pw} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--chart-axis)" : "var(--chart-grid)"} />
              <text x={pl - 8} y={y(t)} dy="0.35em" textAnchor="end" className="fill-ink-3 text-[10px]">
                {tickFormatter(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = pl + band * i + band / 2;
            return (
              <g key={i} onPointerEnter={() => setActive(i)}>
                <rect x={pl + band * i + 2} y={pt} width={band - 4} height={ph} rx={6} fill={active === i ? "var(--hover)" : "transparent"} />
                {series.map((s, j) => {
                  const v = num(d, s.key);
                  const bx = cx - groupW / 2 + j * (bw + gap);
                  return <path key={s.key} d={barPath(bx, y(v), bw, y(0) - y(v))} fill={color(j)} />;
                })}
                <text x={cx} y={height - 6} textAnchor="middle" className="fill-ink-3 text-[10px]">
                  {text(read(d, categoryKey))}
                </text>
              </g>
            );
          })}
        </svg>
        {active != null && (
          <Tooltip
            x={pl + band * active + band / 2 + groupW / 2}
            y={pt + ph * 0.3}
            width={width}
            title={text(read(data[active], categoryKey))}
            rows={series.map((s, j) => ({ color: color(j), value: valueFormatter(num(data[active], s.key)), label: s.label }))}
            extra={change(data[active])}
          />
        )}
      </div>
    </ChartFrame>
  );
}

/* ---------- ranked horizontal bars ---------- */

export interface BarListProps<T> extends ChartBaseProps {
  data: readonly T[];
  nameKey: keyof T & string;
  valueKey: keyof T & string;
  /** Any CSS color. Default the first chart colour. */
  color?: string;
  /** Largest first. Default true. */
  sort?: boolean;
  valueFormatter?: (value: number) => string;
}

/** Ranked horizontal bars with the value at each bar's end: for "top reasons" lists. */
export function BarList<T>({ data, nameKey, valueKey, color = chartColors[0], sort = true, valueFormatter = plain, ...base }: BarListProps<T>) {
  const rows = useMemo(() => {
    const r = data.map((d) => ({ name: text(read(d, nameKey)), value: num(d, valueKey) }));
    return sort ? r.sort((a, b) => b.value - a.value) : r;
  }, [data, nameKey, valueKey, sort]);
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ChartFrame base={base} table={{ head: ["", ""], rows: rows.map((r) => [r.name, valueFormatter(r.value)]) }}>
      <ul aria-hidden className="m-0 grid list-none grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 p-0 text-xs">
        {rows.map((r) => (
          <li key={r.name} className="group col-span-2 grid grid-cols-subgrid items-center rounded-md py-1 transition-colors hover:bg-hover">
            <span className="truncate ps-1 text-ink-2 group-hover:text-ink">{r.name}</span>
            <span className="flex min-w-0 items-center gap-2 pe-1">
              <span className="h-2.5 shrink-0 rounded-e-[4px]" style={{ width: `calc((100% - 3.5rem) * ${r.value / max})`, background: color }} />
              <b className="font-semibold tabular-nums text-heading">{valueFormatter(r.value)}</b>
            </span>
          </li>
        ))}
      </ul>
    </ChartFrame>
  );
}

/* ---------- scatter ---------- */

export interface ScatterGroup {
  /** The value in the row's groupKey field. */
  value: string;
  label: string;
  color?: string;
}

export interface ScatterChartProps<T> extends ChartBaseProps {
  data: readonly T[];
  xKey: keyof T & string;
  yKey: keyof T & string;
  /** The field that puts each point in a group (and colour). */
  groupKey?: keyof T & string;
  groups?: readonly ScatterGroup[];
  /** Draws the least-squares line through every point. Default true. */
  trendLine?: boolean;
  /** Shows Pearson's r in the corner ("r = 0.91 strong positive"). Default true. */
  showCorrelation?: boolean;
  xLabel?: string;
  yLabel?: string;
  /** Axis ranges. Default: rounded to fit the data. */
  xDomain?: readonly [number, number];
  yDomain?: readonly [number, number];
  xFormatter?: (value: number) => string;
  yFormatter?: (value: number) => string;
  /** The tooltip's heading for a point. Defaults to its group. */
  pointLabel?: (row: T) => ReactNode;
  /** The point highlighted before anyone hovers (index in data). */
  defaultActiveIndex?: number;
  /** Plot height in px. Default 240. */
  height?: number;
}

export function ScatterChart<T>({
  data,
  xKey,
  yKey,
  groupKey,
  groups,
  trendLine = true,
  showCorrelation = true,
  xLabel,
  yLabel,
  xDomain,
  yDomain,
  xFormatter = plain,
  yFormatter = plain,
  pointLabel,
  defaultActiveIndex,
  height = 240,
  ...base
}: ScatterChartProps<T>) {
  const m = useMessages();
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const xs = data.map((d) => num(d, xKey));
  const ys = data.map((d) => num(d, yKey));
  // Keyboard order: left to right.
  const order = xs.map((_, i) => i).sort((a, b) => xs[a] - xs[b]);
  const { active: activeRank, setActive, onKeyDown } = useActive(data.length, defaultActiveIndex == null ? undefined : order.indexOf(defaultActiveIndex));
  const active = activeRank == null ? null : order[activeRank];
  const xAll = niceTicks(xDomain?.[0] ?? Math.min(0, ...xs), xDomain?.[1] ?? Math.max(1, ...xs));
  const yAll = niceTicks(yDomain?.[0] ?? Math.min(...ys, 0), yDomain?.[1] ?? Math.max(...ys, 1), 3);
  const [x0, x1] = xDomain ?? [xAll[0], xAll[xAll.length - 1]];
  const [y0, y1] = yDomain ?? [yAll[0], yAll[yAll.length - 1]];
  // A fixed domain keeps only the ticks inside it.
  const xt = xAll.filter((v) => v >= x0 && v <= x1);
  const yt = yAll.filter((v) => v >= y0 && v <= y1);
  const pl = 40;
  const pr = 12;
  const pt = yLabel ? 22 : 8;
  const pb = xLabel ? 42 : 26;
  const pw = Math.max(1, width - pl - pr);
  const ph = height - pt - pb;
  const sx = (v: number) => pl + ((v - x0) / (x1 - x0 || 1)) * pw;
  const sy = (v: number) => pt + ph - ((v - y0) / (y1 - y0 || 1)) * ph;
  const groupOf = (d: T) => (groupKey ? groups?.findIndex((g) => g.value === text(read(d, groupKey))) ?? -1 : -1);
  const gColor = (gi: number) => (gi < 0 ? chartColors[0] : seriesColor(gi, groups?.[gi].color));
  const r = pearson(xs, ys);

  // Least squares, clipped to the plot.
  let trend: [number, number, number, number] | null = null;
  if (trendLine && data.length > 1) {
    const n = data.length;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    const sxx = xs.reduce((a, v) => a + (v - mx) ** 2, 0);
    if (sxx > 0) {
      const slope = xs.reduce((a, v, i) => a + (v - mx) * (ys[i] - my), 0) / sxx;
      const at = (xv: number) => my + slope * (xv - mx);
      const lo = Math.min(...xs);
      const hi = Math.max(...xs);
      trend = [sx(lo), sy(Math.min(y1, Math.max(y0, at(lo)))), sx(hi), sy(Math.min(y1, Math.max(y0, at(hi))))];
    }
  }

  const pick = (clientX: number, clientY: number, el: Element) => {
    const b = el.getBoundingClientRect();
    const px = clientX - b.left;
    const py = clientY - b.top;
    let best = -1;
    let dist = 24 ** 2;
    data.forEach((_, i) => {
      const dd = (sx(xs[i]) - px) ** 2 + (sy(ys[i]) - py) ** 2;
      if (dd < dist) {
        dist = dd;
        best = i;
      }
    });
    setActive(best < 0 ? null : order.indexOf(best));
  };

  const legend: ChartLegendItem[] = [
    ...(groups ?? []).map((g, i) => ({ label: g.label, color: gColor(i), shape: "dot" as const })),
    ...(trend ? [{ label: m.trend, color: "var(--text-3)", shape: "line" as const }] : []),
  ];

  return (
    <ChartFrame
      base={base}
      legend={legend.length > 1 ? <ChartLegend items={legend} /> : undefined}
      table={{
        head: [groupKey ? "" : "#", xLabel ?? xKey, yLabel ?? yKey],
        rows: data.map((d, i) => [groupKey ? (groups?.[groupOf(d)]?.label ?? text(read(d, groupKey))) : i + 1, xFormatter(xs[i]), yFormatter(ys[i])]),
      }}
    >
      <div ref={ref} tabIndex={0} role="group" aria-label={typeof base.title === "string" ? base.title : undefined} onKeyDown={onKeyDown} onBlur={() => setActive(null)} className={plotFocus} dir="ltr">
        <svg width={width} height={height} aria-hidden className="block overflow-visible" onPointerMove={(e) => pick(e.clientX, e.clientY, e.currentTarget)} onPointerLeave={() => setActive(null)}>
          {yLabel && (
            <text x={0} y={10} className="fill-ink-2 text-[10px]">
              {yLabel}
            </text>
          )}
          {yt.map((t) => (
            <g key={t}>
              <line x1={pl} x2={pl + pw} y1={sy(t)} y2={sy(t)} stroke={t === y0 ? "var(--chart-axis)" : "var(--chart-grid)"} />
              <text x={pl - 8} y={sy(t)} dy="0.35em" textAnchor="end" className="fill-ink-3 text-[10px]">
                {yFormatter(t)}
              </text>
            </g>
          ))}
          {xt.map((t) => (
            <text key={t} x={sx(t)} y={pt + ph + 16} textAnchor="middle" className="fill-ink-3 text-[10px]">
              {xFormatter(t)}
            </text>
          ))}
          {xLabel && (
            <text x={pl + pw / 2} y={height - 4} textAnchor="middle" className="fill-ink-2 text-[10px]">
              {xLabel}
            </text>
          )}
          {trend && <line x1={trend[0]} y1={trend[1]} x2={trend[2]} y2={trend[3]} stroke="var(--text-3)" strokeOpacity={0.55} strokeWidth={1.5} strokeLinecap="round" />}
          {data.map((d, i) => (
            <circle key={i} cx={sx(xs[i])} cy={sy(ys[i])} r={4} fill={gColor(groupOf(d))} stroke="var(--background)" strokeWidth={2} paintOrder="stroke" style={{ opacity: active == null || active === i ? 1 : 0.55 }} />
          ))}
          {active != null && <circle cx={sx(xs[active])} cy={sy(ys[active])} r={7} fill="none" stroke={gColor(groupOf(data[active]))} strokeWidth={2} />}
        </svg>
        {showCorrelation && Number.isFinite(r) && (
          <span className="pointer-events-none absolute rounded-md border border-glass-border bg-glass-strong px-2 py-0.5 text-[11px] text-ink-3" style={{ left: pl + 10, top: pt + 6 }}>
            <b className="font-semibold text-heading">r = {r.toFixed(2)}</b> {describeCorrelation(r, m)}
          </span>
        )}
        {active != null && (
          <Tooltip
            x={sx(xs[active])}
            y={sy(ys[active])}
            width={width}
            title={pointLabel ? pointLabel(data[active]) : groupKey ? groups?.[groupOf(data[active])]?.label : undefined}
            rows={[
              { color: gColor(groupOf(data[active])), value: xFormatter(xs[active]), label: xLabel, shape: "dot" },
              { color: gColor(groupOf(data[active])), value: yFormatter(ys[active]), label: yLabel, shape: "dot" },
            ]}
          />
        )}
      </div>
    </ChartFrame>
  );
}

/* ---------- correlation matrix ---------- */

export interface CorrelationMatrixProps extends ChartBaseProps {
  /** One name per measure, in matrix order. */
  labels: readonly string[];
  /** The full n×n matrix of r values (−1 to 1). Only the lower triangle is drawn. */
  values: readonly (readonly number[])[];
  /** Cell width in px. Default 52. */
  cellWidth?: number;
}

const divStep = (r: number) => {
  const a = Math.abs(r);
  const k = a < 0.1 ? 0 : a < 0.3 ? 1 : a < 0.55 ? 2 : a < 0.75 ? 3 : 4;
  return 4 + Math.sign(r) * k;
};

/** A lower-triangle heatmap of how measures move together: coral opposite, blue together. */
export function CorrelationMatrix({ labels, values, cellWidth = 52, ...base }: CorrelationMatrixProps) {
  const m = useMessages();
  const [hover, setHover] = useState<[number, number] | null>(null);
  const rows = labels.slice(1);
  const cols = labels.slice(0, -1);
  const cell = (i: number, j: number) => values[i]?.[j] ?? values[j]?.[i] ?? 0;
  return (
    <ChartFrame
      base={base}
      table={{
        head: ["", ...cols],
        rows: rows.map((rl, ri) => [rl, ...cols.map((_, j) => (j <= ri ? signed(cell(ri + 1, j)) : ""))]),
      }}
    >
      <div aria-hidden className="relative overflow-x-auto scroll-slim">
        <div className="inline-grid gap-0.5 text-[11px]" style={{ gridTemplateColumns: `auto repeat(${cols.length}, ${cellWidth}px)` }}>
          {rows.map((rl, ri) => (
            <div key={rl} className="contents">
              <span className="flex items-center justify-end pe-2 text-ink-2">{rl}</span>
              {cols.map((cl, j) => {
                if (j > ri) return <span key={cl} />;
                const v = cell(ri + 1, j);
                const step = divStep(v);
                // White text only on the two deepest blues; every other step is light enough for dark ink.
                const strong = step >= 7;
                const on = hover?.[0] === ri && hover?.[1] === j;
                return (
                  <span
                    key={cl}
                    onPointerEnter={() => setHover([ri, j])}
                    onPointerLeave={() => setHover(null)}
                    className={cn("flex h-7 items-center justify-center rounded-[4px] font-semibold tabular-nums transition-shadow", on && "shadow-[0_0_0_2px_var(--background),0_0_0_3px_var(--text-3)]")}
                    style={{ background: divergingColors[step], color: strong ? "var(--chart-div-ink-strong)" : "var(--chart-div-ink)" }}
                  >
                    {signed(v)}
                  </span>
                );
              })}
            </div>
          ))}
          <span />
          {cols.map((cl) => (
            <span key={cl} className="pt-1 text-center text-ink-3">
              {cl}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-3" dir="ltr">
          <span>{MINUS}1</span>
          <span className="flex gap-0.5">
            {divergingColors.map((c) => (
              <span key={c} className="h-2 w-4 rounded-[2px]" style={{ background: c }} />
            ))}
          </span>
          <span>+1</span>
        </div>
        {hover && (
          <div className="pointer-events-none mt-2 text-xs text-ink-2">
            <b className="font-semibold text-heading">
              {rows[hover[0]]} × {cols[hover[1]]}: {signed(cell(hover[0] + 1, hover[1]))}
            </b>{" "}
            {describeCorrelation(cell(hover[0] + 1, hover[1]), m)}
          </div>
        )}
      </div>
    </ChartFrame>
  );
}
