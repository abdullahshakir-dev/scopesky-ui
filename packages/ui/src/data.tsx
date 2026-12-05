"use client";

import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2 as CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Search as SearchIcon,
  FileText,
  Folder,
  FolderOpen,
  X,
} from "./icons.js";
import { cn } from "./utils.js";
import { CopyButton } from "./button.js";
import { Checkbox } from "./fields.js";
import { Skeleton } from "./feedback.js";
import { useControllableState } from "./hooks.js";
import { useMessages } from "./locale.js";

/* ---------- kbd ---------- */

export function Kbd({ children, pressed, className }: { children: ReactNode; /** Shows the key held down. */ pressed?: boolean; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center gap-0.5 rounded-md border border-line-2 bg-bg px-1.5 font-sans text-xs font-medium text-ink transition-[transform,border-bottom-width,background-color] duration-[70ms]",
        pressed ? "translate-y-px border-b border-focus bg-ss-blue-100 dark:bg-info-bg" : "border-b-2",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

/* ---------- data table ---------- */

export interface DataTableColumn<T> {
  /** Unique per table. Also the field read from each row when `value` isn't given. */
  key: string;
  header: ReactNode;
  /** The value used to sort and filter. Defaults to row[key]. */
  value?: (row: T) => unknown;
  /** What the cell shows. Defaults to the value as text. */
  cell?: (row: T) => ReactNode;
  /** Defaults to true. */
  sortable?: boolean;
  align?: "start" | "end";
  className?: string;
}

export type SortDirection = "asc" | "desc";
export type SortState = { key: string; direction: SortDirection } | null;

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  /** A stable id per row. Defaults to row.id, then the row's index. */
  getRowId?: (row: T, index: number) => string;
  title?: ReactNode;
  description?: ReactNode;
  /** Accessible name when there is no title. */
  label?: string;

  selectable?: boolean;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Buttons shown in the toolbar while rows are selected. Plain <button>s get the toolbar styling. */
  batchActions?: (selected: T[], clearSelection: () => void) => ReactNode;

  /** Shows the filter box. Defaults to true. */
  filterable?: boolean;
  filter?: string;
  defaultFilter?: string;
  onFilterChange?: (filter: string) => void;
  filterPlaceholder?: string;

  sort?: SortState;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState) => void;

  /**
   * Leave filtering and sorting to you, for example on the server: the table
   * shows `data` as given and only reports filter / sort changes.
   */
  manual?: boolean;
  /** Extra controls at the end of the toolbar, such as an Export or Add button. */
  toolbar?: ReactNode;
  /** Shows placeholder rows while data loads. */
  loading?: boolean;
  /** Shown when there are no rows and no filter is set. */
  emptyState?: ReactNode;
  onRowClick?: (row: T) => void;
  /** Splits the rows into pages of this size, with a footer to move between them. */
  pageSize?: number;
  /** Words for the footer count, e.g. "letters" in "Showing 1–5 of 42 letters". */
  itemNoun?: string;

  /** Row height: 40 / 48 / 62 / 72px. Defaults to "lg". */
  size?: "sm" | "md" | "lg" | "xl";
  zebra?: boolean;
  tone?: "grey" | "sky";
  className?: string;
}

const readKey = <T,>(row: T, key: string) => (row as Record<string, unknown> | null)?.[key];

const asText = (v: unknown): string => {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return v.toLocaleString();
  if (v instanceof Date) return v.toLocaleDateString();
  return String(v);
};

const compare = (a: unknown, b: unknown) => {
  if (a === b) return 0;
  if (a === null || a === undefined || a === "") return 1;
  if (b === null || b === undefined || b === "") return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
};

const NO_IDS: string[] = [];

export function DataTable<T>({
  columns,
  data,
  getRowId,
  title,
  description,
  label,
  selectable = false,
  selectedIds,
  defaultSelectedIds = NO_IDS,
  onSelectionChange,
  batchActions,
  filterable = true,
  filter,
  defaultFilter = "",
  onFilterChange,
  filterPlaceholder,
  sort,
  defaultSort = null,
  onSortChange,
  manual = false,
  toolbar,
  loading = false,
  emptyState,
  onRowClick,
  pageSize,
  itemNoun,
  size = "lg",
  zebra = false,
  tone = "grey",
  className,
}: DataTableProps<T>) {
  const m = useMessages();
  const titleId = useId();
  const [sortState, setSort] = useControllableState<SortState>(sort, defaultSort, onSortChange);
  const [sel, setSel] = useControllableState(selectedIds, defaultSelectedIds, onSelectionChange);
  const [q, setQ] = useControllableState(filter, defaultFilter, onFilterChange);

  const rowId = (row: T, i: number) => {
    if (getRowId) return getRowId(row, i);
    const id = readKey(row, "id");
    return typeof id === "string" || typeof id === "number" ? String(id) : String(i);
  };
  const valueOf = (c: DataTableColumn<T>, row: T) => (c.value ? c.value(row) : readKey(row, c.key));

  const rows = useMemo(() => {
    let d = data.map((row, i) => ({ row, id: rowId(row, i) }));
    if (manual) return d;
    const needle = q.trim().toLowerCase();
    if (needle) d = d.filter(({ row }) => columns.some((c) => asText(valueOf(c, row)).toLowerCase().includes(needle)));
    const col = sortState && columns.find((c) => c.key === sortState.key);
    if (col && sortState) {
      const dir = sortState.direction === "asc" ? 1 : -1;
      d = [...d].sort((a, b) => compare(valueOf(col, a.row), valueOf(col, b.row)) * dir);
    }
    return d;
    // rowId / valueOf only read props that are already listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, columns, q, sortState, manual, getRowId]);

  const rowH = size === "sm" ? "h-10" : size === "md" ? "h-12" : size === "lg" ? "h-[62px]" : "h-[72px]";
  const [pageState, setPage] = useState(1);
  const pages = pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
  const page = Math.min(pageState, pages);
  const shownRows = pageSize ? rows.slice((page - 1) * pageSize, page * pageSize) : rows;
  const visibleIds = shownRows.map((r) => r.id);
  const all = visibleIds.length > 0 && visibleIds.every((id) => sel.includes(id));
  const some = visibleIds.some((id) => sel.includes(id));
  const selectedRows = data.filter((row, i) => sel.includes(rowId(row, i)));
  const clear = () => setSel([]);
  const sky = tone === "sky";
  const colCount = columns.length + (selectable ? 1 : 0);
  const hasHead = !!(title || description || filterable || toolbar);
  const pgList = (() => {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, 0, pages];
    if (page >= pages - 3) return [1, 0, pages - 4, pages - 3, pages - 2, pages - 1, pages];
    return [1, 0, page - 1, page, page + 1, 0, pages];
  })();
  const pgBtn = "inline-flex h-9 min-w-9 items-center justify-center rounded-box border px-2 text-sm tabular-nums transition-[background-color,border-color] duration-[110ms] focus-visible:outline-offset-[-2px]";

  return (
    <div className={cn("grid w-full gap-2.5", className)}>
      {hasHead && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            {title && (
              <p id={titleId} className="text-base font-semibold text-heading">
                {title}
              </p>
            )}
            {description && <p className="text-xs text-ink-3">{description}</p>}
          </div>
          {filterable && (
            <label className="field-line relative flex h-9 w-full max-w-[240px] items-center gap-2 rounded-box border border-field-border bg-field px-2.5 text-sm transition-colors hover:bg-field-hover focus-within:bg-bg [&_input:focus-visible]:outline-none">
              <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
              <span className="sr-only">{m.filterTable}</span>
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder={filterPlaceholder ?? m.filterPlaceholder}
                className="h-full min-w-0 flex-1 bg-transparent text-ink placeholder:text-placeholder"
              />
            </label>
          )}
          {toolbar && <div className="flex items-center gap-2">{toolbar}</div>}
        </div>
      )}
      {selectable && (
        <div className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", sel.length ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <div className="overflow-hidden" inert={!sel.length}>
            <div className="flex items-center gap-2 rounded-box bg-layer-hover py-2 pe-2 ps-4 text-sm font-semibold text-heading">
              <span className="flex-1" aria-live="polite">
                {m.itemsSelected(sel.length)}
              </span>
              {batchActions && (
                <div className="flex items-center gap-2 font-normal [&>button]:inline-flex [&>button]:h-8 [&>button]:items-center [&>button]:gap-2 [&>button]:rounded-box [&>button]:border [&>button]:border-line [&>button]:bg-bg [&>button]:px-3 [&>button]:text-ink [&>button:hover]:bg-layer">
                  {batchActions(selectedRows, clear)}
                </div>
              )}
              <button type="button" onClick={clear} className="h-8 rounded-box px-3 font-normal text-ink hover:bg-hover">
                {m.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="overflow-x-auto rounded-box border border-line bg-bg">
        <table
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : label}
          aria-busy={loading || undefined}
          className="w-full border-separate border-spacing-0 text-sm"
        >
          <thead>
            <tr className={cn(sky ? "bg-ss-blue-100 text-ss-blue-950 dark:bg-tint-2 dark:text-ink" : "bg-bg text-heading")}>
              {selectable && (
                <th className="w-[52px] border-b border-line ps-4 text-start">
                  <Checkbox
                    label={m.selectAllRows}
                    hideLabel
                    checked={all}
                    indeterminate={!all && some}
                    onCheckedChange={(c) => setSel(c ? [...new Set([...sel, ...visibleIds])] : sel.filter((id) => !visibleIds.includes(id)))}
                  />
                </th>
              )}
              {columns.map((c) => {
                const active = sortState?.key === c.key;
                const canSort = c.sortable !== false;
                return (
                  <th
                    key={c.key}
                    aria-sort={canSort ? (active ? (sortState!.direction === "asc" ? "ascending" : "descending") : "none") : undefined}
                    className={cn("h-[50px] whitespace-nowrap border-b border-line px-4 font-semibold", c.align === "end" ? "text-end" : "text-start", c.className)}
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={() => setSort(active && sortState!.direction === "desc" ? null : { key: c.key, direction: active ? "desc" : "asc" })}
                        className={cn("-mx-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 transition-colors duration-[110ms] hover:bg-hover", c.align === "end" && "flex-row-reverse")}
                      >
                        {c.header}
                        {active ? (
                          sortState!.direction === "asc" ? (
                            <ArrowUp className="size-3.5 text-primary" />
                          ) : (
                            <ArrowDown className="size-3.5 text-primary" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3.5 text-ink-3" />
                        )}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 3 }, (_, i) => (
                <tr key={`sk${i}`}>
                  {Array.from({ length: colCount }, (_, j) => (
                    <td key={j} className={cn("border-t border-line px-4 first:border-t-0", rowH)}>
                      <Skeleton className="h-3 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading &&
              shownRows.map(({ row, id }, i) => {
                const on = sel.includes(id);
                const cellBg = on
                  ? sky
                    ? "bg-[var(--row-sky-sel)] group-hover:bg-[var(--row-sky-sel-hover)]"
                    : "bg-[var(--row-sel)] text-[var(--row-sel-text)] group-hover:bg-[var(--row-sel-hover)]"
                  : zebra && i % 2 === 0
                    ? sky
                      ? "bg-[var(--row-sky-zebra)] group-hover:bg-[var(--row-sky-hover)]"
                      : "bg-[var(--row-zebra)] group-hover:bg-[var(--row-hover)]"
                    : sky
                      ? "group-hover:bg-[var(--row-sky-hover)]"
                      : "group-hover:bg-[var(--row-hover)]";
                return (
                  <tr key={id} aria-selected={selectable ? on : undefined} onClick={onRowClick ? () => onRowClick(row) : undefined} className={cn("group animate-fade text-ink", onRowClick && "cursor-pointer")}>
                    {selectable && (
                      <td className={cn("border-t border-line ps-4 transition-colors", i === 0 && "border-t-0", cellBg, on && "shadow-[inset_3px_0_0_var(--accent)] rtl:shadow-[inset_-3px_0_0_var(--accent)]")} onClick={(e) => e.stopPropagation()}>
                        <Checkbox label={m.selectRow(id)} hideLabel checked={on} onCheckedChange={(c) => setSel(c ? [...sel, id] : sel.filter((x) => x !== id))} />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.key} className={cn("border-t border-line px-4 transition-colors", i === 0 && "border-t-0", rowH, cellBg, c.align === "end" && "text-end tabular-nums", c.className)}>
                        {c.cell ? c.cell(row) : asText(valueOf(c, row))}
                      </td>
                    ))}
                  </tr>
                );
              })}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={colCount} className="px-4 py-11 text-center text-ink-2">
                  {q ? m.noResultsFor(q) : (emptyState ?? m.noData)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pageSize && rows.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 px-0.5 pt-0.5 text-sm">
          <span className="flex-1 tabular-nums text-ink-2" aria-live="polite">
            {m.showingRange((page - 1) * pageSize + 1, Math.min(rows.length, page * pageSize), rows.length, itemNoun)}
          </span>
          <nav aria-label={m.pagination} className="flex items-center gap-1">
            <button type="button" aria-label={m.previousPage} disabled={page === 1} onClick={() => setPage(page - 1)} className={cn(pgBtn, "border-transparent hover:bg-hover disabled:opacity-35")}>
              <ChevronLeft className="size-4 rtl:rotate-180" />
            </button>
            {pgList.map((n, k) =>
              n === 0 ? (
                <span key={`g${k}`} aria-hidden className="min-w-6 text-center text-ink-3">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  aria-label={m.page(n)}
                  aria-current={n === page ? "page" : undefined}
                  onClick={() => setPage(n)}
                  className={cn(pgBtn, n === page ? "border-line-2 bg-bg font-semibold shadow-ui-1" : "border-transparent hover:bg-hover")}
                >
                  {n}
                </button>
              ),
            )}
            <button type="button" aria-label={m.nextPage} disabled={page === pages} onClick={() => setPage(page + 1)} className={cn(pgBtn, "border-transparent hover:bg-hover disabled:opacity-35")}>
              <ChevronRight className="size-4 rtl:rotate-180" />
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}

/* ---------- lists ---------- */

export interface StructuredListColumn<T> {
  key: string;
  header: ReactNode;
  /** Defaults to row[key] as text. */
  cell?: (row: T) => ReactNode;
}

export interface StructuredListProps<T> {
  columns: readonly StructuredListColumn<T>[];
  rows: readonly T[];
  getRowId?: (row: T, index: number) => string;
  /** Lets the user pick one row, like a radio group. */
  selectable?: boolean;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string) => void;
  /** Radio name, so the chosen row id is sent with a form. */
  name?: string;
  label?: string;
  className?: string;
}

export function StructuredList<T>({ columns, rows, getRowId, selectable, value, defaultValue = null, onValueChange, name: nameProp, label, className }: StructuredListProps<T>) {
  const auto = useId();
  const name = nameProp ?? auto;
  const [v, setV] = useControllableState<string | null>(value, defaultValue, onValueChange as (v: string | null) => void);
  const idOf = (row: T, i: number) => {
    if (getRowId) return getRowId(row, i);
    const id = readKey(row, "id");
    return typeof id === "string" || typeof id === "number" ? String(id) : String(i);
  };
  const grid: CSSProperties = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr)) auto` };
  const cellRole = selectable ? undefined : "cell";
  return (
    <div role={selectable ? "radiogroup" : "table"} aria-label={label} className={cn("w-full max-w-[560px] text-sm", className)}>
      <div role={selectable ? undefined : "row"} style={grid} className="grid border-b border-line-2 text-[13px] font-semibold text-heading">
        {columns.map((c) => (
          <span key={c.key} role={selectable ? undefined : "columnheader"} className="px-3.5 py-2.5">
            {c.header}
          </span>
        ))}
        <span className="w-8" />
      </div>
      {rows.map((r, i) => {
        const id = idOf(r, i);
        const on = v === id;
        const Row = selectable ? "label" : "div";
        return (
          <Row key={id} role={selectable ? undefined : "row"} style={grid} className={cn("grid items-center border-b border-line text-ink-2 transition-colors duration-[110ms]", selectable && "cursor-pointer hover:bg-hover active:bg-ss-blue-100", on && "bg-ss-blue-50 text-ink hover:bg-ss-blue-75 dark:bg-tint")}>
            {columns.map((c, j) => (
              <span key={c.key} role={cellRole} className={cn("p-3.5", j === 0 && "font-semibold text-ink")}>
                {c.cell ? c.cell(r) : asText(readKey(r, c.key))}
              </span>
            ))}
            <span className="w-8">
              {selectable && (
                <>
                  <input type="radio" name={name} value={id} checked={on} onChange={() => setV(id)} className="peer sr-only" aria-label={asText(readKey(r, columns[0]?.key ?? "")) || id} />
                  <span className="inline-flex size-5 items-center justify-center rounded peer-focus-visible:outline-2 peer-focus-visible:outline-focus">
                    {on && <CheckCircle aria-hidden className="size-4 animate-pop text-primary" />}
                  </span>
                </>
              )}
            </span>
          </Row>
        );
      })}
    </div>
  );
}

export type ContainedListItem = string | { id: string; label: ReactNode; icon?: ReactNode };

export function ContainedList({
  label,
  items,
  action,
  onRemove,
  emptyText,
  icon,
  searchable,
  disclosed,
  className,
}: {
  label: ReactNode;
  items: readonly ContainedListItem[];
  action?: ReactNode;
  /** Shows a remove button on each row. Remove the item from `items` in here. */
  onRemove?: (id: string) => void;
  emptyText?: ReactNode;
  /** Icon shown before every row that has none of its own. */
  icon?: ReactNode;
  /** Adds a search button to the header that filters the rows. */
  searchable?: boolean;
  /** No border or background: the list sits straight on the page. */
  disclosed?: boolean;
  className?: string;
}) {
  const m = useMessages();
  const [search, setSearch] = useState<string | null>(null);
  const needle = (search ?? "").trim().toLowerCase();
  const list = items
    .map((it) => (typeof it === "string" ? { id: it, label: it as ReactNode, icon: undefined as ReactNode } : it))
    .filter((it) => !needle || (typeof it.label === "string" ? it.label : it.id).toLowerCase().includes(needle));
  return (
    <div className={cn("w-full max-w-[440px] overflow-hidden text-sm", !disclosed && "rounded-box border border-line bg-bg", className)}>
      <div className="flex items-center gap-2 border-b border-line py-2.5 pe-2.5 ps-4">
        <span className="flex-1 font-semibold text-heading">{label}</span>
        {searchable && (
          <button type="button" aria-label={m.filter} aria-expanded={search !== null} onClick={() => setSearch(search === null ? "" : null)} className="inline-grid size-8 place-items-center rounded-lg text-ink-2 hover:bg-hover hover:text-ink">
            <SearchIcon className="size-4" />
          </button>
        )}
        {action}
      </div>
      {search !== null && (
        <div className="p-2">
          <label className="field-line flex h-8 items-center gap-2 rounded-box border border-field-border bg-field px-2.5">
            <SearchIcon aria-hidden className="size-4 text-ink-3" />
            <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder={m.filter} aria-label={m.filter} className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-placeholder" />
          </label>
        </div>
      )}
      <ul>
        {list.map((it) => (
          <li key={it.id} className="group flex min-h-12 animate-msg-in items-center gap-2.5 border-t border-line pe-2 ps-4 text-ink first:border-t-0 hover:bg-hover">
            {(it.icon ?? icon) && <span className="inline-flex text-ink-2 [&>svg]:size-4">{it.icon ?? icon}</span>}
            <span className="flex-1">{it.label}</span>
            {onRemove && (
              <button
                type="button"
                aria-label={m.remove(typeof it.label === "string" ? it.label : it.id)}
                onClick={() => onRemove(it.id)}
                className="inline-flex size-8 items-center justify-center rounded-lg text-ink-2 opacity-0 transition-opacity hover:bg-press hover:text-ink group-hover:opacity-100 focus:opacity-100"
              >
                <X className="size-4" />
              </button>
            )}
          </li>
        ))}
        {list.length === 0 && <li className="px-4 py-6 text-ink-2">{needle ? m.noMatches : (emptyText ?? m.emptyList)}</li>}
      </ul>
    </div>
  );
}

export type ListItem = ReactNode | { text: ReactNode; children: ReactNode[] };

const isNested = (it: ListItem): it is { text: ReactNode; children: ReactNode[] } =>
  !!it && typeof it === "object" && "text" in it && "children" in it && Array.isArray((it as { children: unknown }).children);

export function List({ ordered, items, className }: { ordered?: boolean; items: readonly ListItem[]; className?: string }) {
  const Tag = ordered ? "ol" : "ul";
  const li = (outlined: boolean) =>
    ordered ? "" : cn("relative ps-[18px] before:absolute before:start-0 before:top-2 before:size-1.5", outlined ? "before:border before:border-accent" : "before:bg-accent");
  return (
    <Tag className={cn("grid max-w-[440px] gap-2 text-sm text-ink", ordered ? "list-decimal ps-[22px]" : "list-none ps-1", className)}>
      {items.map((it, i) =>
        isNested(it) ? (
          <li key={i} className={li(false)}>
            {it.text}
            <Tag className={cn("mt-2 grid gap-2", ordered ? "list-[lower-alpha] ps-[22px]" : "list-none ps-1")}>
              {it.children.map((c, j) => (
                <li key={j} className={li(true)}>
                  {c}
                </li>
              ))}
            </Tag>
          </li>
        ) : (
          <li key={i} className={li(false)}>
            {it as ReactNode}
          </li>
        ),
      )}
    </Tag>
  );
}

export type TreeNode = { id?: string; label: string; children?: TreeNode[] };

export interface TreeViewProps {
  nodes: readonly TreeNode[];
  label: string;
  /** Ids of open folders. A node's id is its `id`, or its labels joined with "/". */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string, node: TreeNode) => void;
  className?: string;
}

export function TreeView({ nodes, label, expanded, defaultExpanded = NO_IDS, onExpandedChange, selected, defaultSelected = null, onSelectedChange, className }: TreeViewProps) {
  const [open, setOpen] = useControllableState(expanded, defaultExpanded, onExpandedChange);
  const [sel, setSelState] = useControllableState<string | null>(selected, defaultSelected);
  const render = (list: readonly TreeNode[], depth: number, path: string): ReactNode =>
    list.map((n) => {
      const p = path ? `${path}/${n.label}` : n.label;
      const id = n.id ?? p;
      const isOpen = open.includes(id);
      const kids = !!n.children?.length;
      return (
        <li key={id} role="treeitem" aria-expanded={kids ? isOpen : undefined} aria-selected={sel === id}>
          <button
            type="button"
            onClick={() => {
              setSelState(id);
              onSelectedChange?.(id, n);
              if (kids) setOpen((o) => (isOpen ? o.filter((x) => x !== id) : [...o, id]));
            }}
            className={cn(
              "flex h-8 w-full items-center gap-2 rounded-md pe-2 text-sm transition-colors duration-[70ms] hover:bg-hover hover:text-ink focus-visible:outline-offset-[-2px]",
              sel === id ? "bg-layer-selected font-semibold text-heading" : "text-ink-2",
            )}
            style={{ paddingInlineStart: 6 + depth * 20 }}
          >
            {kids ? <ChevronRight className={cn("size-4 shrink-0 transition-transform duration-[240ms] ease-expressive rtl:rotate-180", isOpen && "rotate-90 rtl:rotate-90")} /> : <span className="w-4 shrink-0" />}
            <span className="inline-flex text-accent">{kids ? isOpen ? <FolderOpen className="size-4" /> : <Folder className="size-4" /> : <FileText className="size-4" />}</span>
            {n.label}
          </button>
          {kids && isOpen && (
            <ul role="group" className="animate-fade">
              {render(n.children!, depth + 1, p)}
            </ul>
          )}
        </li>
      );
    });
  return (
    <ul role="tree" aria-label={label} className={cn("w-full max-w-[360px] rounded-box border border-line bg-bg p-1.5", className)}>
      {render(nodes, 0, "")}
    </ul>
  );
}

/* ---------- tiles, accordion ---------- */

export interface TileProps {
  title: ReactNode;
  body?: ReactNode;
  /** A large icon above the title. */
  icon?: ReactNode;
  variant?: "base" | "clickable" | "selectable" | "expandable";
  /** clickable: renders a link. */
  href?: string;
  target?: string;
  /** clickable: renders a button when there is no href. */
  onClick?: () => void;
  /** selectable */
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** selectable: behave as one radio in a group (role="radio") instead of a toggle. */
  radio?: boolean;
  /** expandable */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** expandable: the content shown when open. */
  children?: ReactNode;
  className?: string;
}

export function Tile({
  title,
  body,
  icon,
  variant = "base",
  href,
  target,
  onClick,
  selected,
  defaultSelected = false,
  onSelectedChange,
  radio,
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: TileProps) {
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const [isSel, setSel] = useControllableState(selected, defaultSelected, onSelectedChange);
  const base = cn(
    "relative block w-full rounded-box border border-line bg-bg p-4 text-start text-sm text-ink transition-[border-color,box-shadow,transform] duration-[240ms] ease-standard",
    variant !== "base" && "cursor-pointer hover:-translate-y-0.5 hover:border-line-2 hover:shadow-ui-2",
    className,
  );
  const text = (
    <>
      {icon && <span className="mb-2.5 inline-flex text-accent [&>svg]:size-6">{icon}</span>}
      <b className="block font-semibold text-heading">{title}</b>
      {body && <small className="mt-0.5 block text-sm text-ink-2">{body}</small>}
    </>
  );
  if (variant === "clickable") {
    const arrow = <ChevronRight aria-hidden className="absolute end-4 top-4 size-4 text-ink-3 rtl:rotate-180" />;
    return href ? (
      <a href={href} target={target} onClick={onClick} className={base}>
        {text}
        {arrow}
      </a>
    ) : (
      <button type="button" onClick={onClick} className={base}>
        {text}
        {arrow}
      </button>
    );
  }
  if (variant === "selectable")
    return (
      <button
        type="button"
        role={radio ? "radio" : undefined}
        aria-checked={radio ? isSel : undefined}
        aria-pressed={radio ? undefined : isSel}
        onClick={() => setSel(radio ? true : !isSel)}
        className={cn(base, isSel && "border-primary shadow-[0_0_0_1px_var(--primary)] hover:border-primary")}
      >
        {text}
        <CheckCircle aria-hidden className={cn("absolute end-2.5 top-2.5 size-5 text-primary transition-[opacity,transform] duration-150 ease-spring", isSel ? "scale-100 opacity-100" : "scale-[.4] opacity-0")} />
      </button>
    );
  if (variant === "expandable")
    return (
      <div className={cn(base, "p-0")}>
        <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className="relative block w-full p-4 text-start">
          {text}
          <ChevronDown aria-hidden className={cn("absolute end-4 top-4 size-4 transition-transform duration-[240ms] ease-expressive", isOpen && "rotate-180")} />
        </button>
        <div className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <div className="overflow-hidden" inert={!isOpen}>
            <div className="px-4 pb-4 text-ink-2">{children}</div>
          </div>
        </div>
      </div>
    );
  return <div className={base}>{text}</div>;
}

export interface AccordionItem {
  /** Defaults to the item's index. */
  id?: string;
  title: ReactNode;
  body: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  /** Ids of the open items. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Allow more than one open item. Defaults to true. */
  multiple?: boolean;
  align?: "start" | "end";
  size?: "sm" | "md" | "lg";
  flush?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export function Accordion({ items, value, defaultValue = NO_IDS, onValueChange, multiple = true, align = "end", size = "md", flush, headingLevel = 4, className }: AccordionProps) {
  const [open, setOpen] = useControllableState(value, defaultValue, onValueChange);
  const id = useId();
  const H = `h${headingLevel}` as "h4";
  return (
    <ul className={cn("w-full max-w-[520px] overflow-hidden", !flush && "rounded-box border border-line bg-bg", className)}>
      {items.map((it, i) => {
        const key = it.id ?? String(i);
        const isOpen = open.includes(key);
        return (
          <li key={key} className="border-t border-line first:border-t-0">
            <H>
              <button
                type="button"
                id={`${id}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-c${i}`}
                disabled={it.disabled}
                onClick={() => setOpen((o) => (isOpen ? o.filter((x) => x !== key) : multiple ? [...o, key] : [key]))}
                className={cn(
                  "flex w-full items-center gap-3 text-start text-sm text-ink transition-colors duration-[110ms] hover:bg-hover focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed disabled:text-placeholder",
                  size === "sm" ? "min-h-9" : size === "md" ? "min-h-12" : "min-h-14",
                  "px-4",
                  align === "start" ? "flex-row" : "flex-row-reverse justify-between",
                )}
              >
                <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-ink-2 transition-transform duration-[240ms] ease-expressive", !isOpen && align === "start" && "-rotate-90 rtl:rotate-90", isOpen && "rotate-180", isOpen && align === "start" && "rotate-0")} />
                <span className="flex-1">{it.title}</span>
              </button>
            </H>
            <div id={`${id}-c${i}`} role="region" aria-labelledby={`${id}-h${i}`} inert={!isOpen} className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <div className={cn("px-4 pb-4 text-sm text-ink-2 transition-[opacity,transform] duration-[240ms] ease-entrance", isOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0")}>{it.body}</div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- code snippet ---------- */

export function CodeSnippet({ type = "multi", code, wrap, className }: { type?: "inline" | "single" | "multi"; code: string; wrap?: boolean; className?: string }) {
  const m = useMessages();
  const [expanded, setExpanded] = useState(false);
  if (type === "inline")
    return (
      <code className={cn("rounded-md bg-layer-selected px-1.5 py-0.5 font-mono text-[13px] text-ink", className)} dir="ltr">
        {code}
      </code>
    );
  const long = type === "multi" && code.split("\n").length > 5;
  return (
    <div className={cn("relative w-full max-w-[520px] overflow-hidden rounded-box border border-line bg-bg text-left", className)} dir="ltr">
      <pre
        className={cn(
          "m-0 overflow-auto py-3 pe-12 ps-3.5 font-mono text-[12.5px] leading-[1.6] text-ink transition-[max-height] duration-[240ms] ease-expressive",
          wrap ? "whitespace-pre-wrap" : "whitespace-pre",
          long && (expanded ? "max-h-[400px]" : "max-h-24"),
        )}
      >
        <code>{code}</code>
      </pre>
      <span className="absolute end-1.5 top-1.5">
        <CopyButton value={code} label={m.copyCode} />
      </span>
      {long && (
        <>
          <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-[35px] h-9 bg-gradient-to-b from-transparent to-[var(--background)] transition-opacity", expanded && "opacity-0")} />
          <div className="flex justify-center border-t border-line">
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="inline-flex h-[34px] items-center gap-1.5 text-sm text-link hover:underline">
              {expanded ? m.showLess : m.showMore}
              <ChevronDown className={cn("size-4 transition-transform duration-[240ms]", expanded && "rotate-180")} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- attachment, avatar, item ---------- */

const fileTypes: Record<string, [label: string, color: string]> = {
  pdf: ["PDF", "#B91C1C"],
  xls: ["XLS", "#15803D"],
  xlsx: ["XLS", "#15803D"],
  csv: ["CSV", "#15803D"],
  doc: ["DOC", "#004969"],
  docx: ["DOC", "#004969"],
  jpg: ["JPG", "#006B9B"],
  jpeg: ["JPG", "#006B9B"],
  png: ["PNG", "#006B9B"],
  zip: ["ZIP", "#6929C4"],
};

export function Attachment({
  name,
  meta,
  kind,
  progress,
  onRemove,
  onDownload,
  layout = "card",
  className,
}: {
  name: string;
  meta?: ReactNode;
  /** Overrides the badge picked from the file extension. */
  kind?: "file" | "image";
  /** 0–100. Shows a progress ring until it reaches 100. */
  progress?: number;
  /** Shows a remove button. */
  onRemove?: () => void;
  /** Shows a download button. */
  onDownload?: () => void;
  /** card: badge, name and size. chip: a small pill. */
  layout?: "card" | "chip";
  className?: string;
}) {
  const m = useMessages();
  const busy = progress !== undefined && progress < 100;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const [badge, color] = fileTypes[ext] ?? (kind === "image" ? ["IMG", "#006B9B"] : [ext.slice(0, 3).toUpperCase() || "FILE", "#475569"]);
  const chip = layout === "chip";
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <div
      className={cn(
        "group relative inline-flex animate-msg-in items-center gap-2.5 border border-line bg-bg transition-[border-color,box-shadow,transform] duration-[240ms] ease-standard hover:-translate-y-px hover:border-line-2 hover:shadow-ui-1",
        chip ? "rounded-full py-1 pe-1.5 ps-1" : "rounded-box py-2 pe-2.5 ps-2",
        className,
      )}
    >
      <span aria-hidden className={cn("grid shrink-0 place-items-center font-bold text-white", chip ? "size-6 rounded-full text-[8px]" : "h-10 w-9 rounded-md text-[10px]", "leading-none")} style={{ background: color }}>
        {badge}
      </span>
      <span className="min-w-0">
        <span className="block max-w-[150px] truncate text-[13px] text-ink">{name}</span>
        {!chip && <span className="block text-[11.5px] text-ink-3">{busy ? `${m.uploading}…` : meta}</span>}
      </span>
      {busy ? (
        <svg viewBox="0 0 22 22" className="size-[22px] -rotate-90" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={m.uploading}>
          <circle cx="11" cy="11" r={r} fill="none" stroke="var(--border)" strokeWidth="2.5" />
          <circle cx="11" cy="11" r={r} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - progress! / 100)} className="transition-[stroke-dashoffset] duration-300" />
        </svg>
      ) : (
        (onDownload || onRemove) && (
          <span className="flex gap-0.5 opacity-0 transition-opacity duration-[110ms] group-hover:opacity-100 group-focus-within:opacity-100">
            {onDownload && (
              <button type="button" aria-label={m.download(name)} onClick={onDownload} className="inline-grid size-7 place-items-center rounded-md text-ink-2 hover:bg-hover hover:text-ink">
                <Download className="size-4" />
              </button>
            )}
            {onRemove && (
              <button type="button" aria-label={m.remove(name)} onClick={onRemove} className="inline-grid size-7 place-items-center rounded-md text-ink-2 hover:bg-hover hover:text-ink">
                <X className="size-4" />
              </button>
            )}
          </span>
        )
      )}
    </div>
  );
}

export function Avatar({
  name,
  initials: initialsProp,
  size = "md",
  status,
  shape = "circle",
  src,
  className,
}: {
  name: string;
  /** Defaults to the first letters of the first two words. */
  initials?: string;
  size?: "sm" | "md" | "lg";
  status?: "online" | "away" | "busy" | "offline";
  shape?: "circle" | "square";
  src?: string;
  className?: string;
}) {
  const initials =
    initialsProp ??
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join("");
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className={cn(
        "relative inline-grid shrink-0 place-items-center bg-ss-blue-100 font-semibold text-ss-blue-800 transition-[margin,transform] duration-150 ease-standard dark:bg-info-bg dark:text-info-text",
        shape === "square" ? "rounded-box" : "rounded-full",
        size === "sm" ? "size-7 text-[11px]" : size === "md" ? "size-10 text-sm" : "size-14 text-lg",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a library component; apps pick their own image loader */}
      {src ? <img src={src} alt="" className={cn("size-full object-cover", shape === "square" ? "rounded-box" : "rounded-full")} /> : initials}
      {status && (
        <span
          aria-label={status}
          className={cn(
            "absolute bottom-0 end-0 size-[11px] rounded-full border-2 border-bg",
            status === "online" ? "bg-success" : status === "away" ? "bg-warning" : status === "busy" ? "bg-danger" : "bg-[#94a3b8]",
          )}
        />
      )}
    </span>
  );
}

export function AvatarGroup({ names, max = 3, size = "md", className }: { names: readonly string[]; max?: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const rest = names.length - max;
  const ring = "-ms-2.5 border-2 border-bg group-hover:-ms-0.5 hover:z-[1] hover:-translate-y-[3px]";
  return (
    <span className={cn("group flex ps-2.5", className)}>
      {names.slice(0, max).map((n, i) => (
        <Avatar key={`${n}-${i}`} name={n} size={size} className={ring} />
      ))}
      {rest > 0 && (
        <span
          title={names.slice(max).join(", ")}
          className={cn("relative inline-grid shrink-0 place-items-center rounded-full bg-layer-hover font-semibold text-ink transition-[margin,transform] duration-150", ring, size === "sm" ? "size-7 text-[11px]" : size === "md" ? "size-10 text-sm" : "size-14 text-lg")}
        >
          +{rest}
        </span>
      )}
    </span>
  );
}

export function Item({
  media,
  icon,
  title,
  description,
  actions,
  variant = "default",
  size = "md",
  href,
  onClick,
  className,
}: {
  media?: ReactNode;
  /** An icon in a tinted 40px tile, used instead of `media`. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  variant?: "default" | "outline" | "muted";
  size?: "sm" | "md";
  /** Makes the whole row a link, with a trailing arrow. */
  href?: string;
  /** Makes the whole row a button, with a trailing arrow. */
  onClick?: () => void;
  className?: string;
}) {
  const interactive = !!(href || onClick);
  const cls = cn(
    "group flex w-full max-w-[460px] items-center gap-3 rounded-box border border-transparent text-start text-sm text-ink transition-[background-color,transform] duration-[110ms]",
    size === "sm" ? "px-3 py-2" : "px-4 py-3.5",
    variant === "outline" && "border-line bg-bg",
    variant === "muted" && "bg-layer",
    interactive && "cursor-pointer hover:bg-hover active:scale-[.99]",
    className,
  );
  const inner = (
    <>
      {icon ? <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-ss-blue-50 text-primary dark:bg-tint [&>svg]:size-5">{icon}</span> : media}
      <span className="min-w-0 flex-1">
        <span className="block text-ink">{title}</span>
        {description && <small className="block text-sm text-ink-2">{description}</small>}
      </span>
      {actions && <span className="flex shrink-0 items-center gap-2">{actions}</span>}
      {interactive && <ChevronRight aria-hidden className="size-4 shrink-0 text-ink-3 transition-transform duration-[110ms] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]" />}
    </>
  );
  if (href)
    return (
      <a href={href} onClick={onClick} className={cls}>
        {inner}
      </a>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {inner}
      </button>
    );
  return <div className={cls}>{inner}</div>;
}

/* ---------- carousel ---------- */

export interface CarouselProps {
  slides: readonly { title: ReactNode; body?: ReactNode; /** Any CSS background, e.g. a gradient. */ background?: string }[];
  label?: string;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Slides visible at once. */
  perView?: number;
  className?: string;
}

const slideBgs = [
  "linear-gradient(135deg,#0094DA,#004969)",
  "linear-gradient(135deg,#6929C4,#0183BE)",
  "linear-gradient(135deg,#15803D,#004969)",
  "linear-gradient(135deg,#B45309,#A2191F)",
];

export function Carousel({ slides, label, index, defaultIndex = 0, onIndexChange, perView = 1, className }: CarouselProps) {
  const m = useMessages();
  const [i, setI] = useControllableState(index, defaultIndex, onIndexChange);
  const last = Math.max(0, slides.length - perView);
  const nav = "absolute top-[84px] grid size-9 place-items-center rounded-full bg-white/90 text-[#111] shadow-ui-2 transition-[transform,opacity] duration-[110ms] hover:scale-[1.08] disabled:pointer-events-none disabled:opacity-0";
  return (
    <section
      aria-roledescription="carousel"
      aria-label={label ?? m.carousel}
      tabIndex={0}
      onKeyDown={(e) => {
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) setI(Math.min(last, i + 1));
        if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) setI(Math.max(0, i - 1));
      }}
      className={cn("relative w-full max-w-[520px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus", className)}
    >
      <div className="overflow-hidden rounded-box">
        <div className="flex transition-transform duration-[400ms] ease-expressive rtl:[--dir:-1]" style={{ transform: `translateX(calc(${(-i * 100) / perView}% * var(--dir, 1)))` }}>
          {slides.map((s, n) => (
            <div key={n} role="group" aria-roledescription="slide" aria-label={m.slideOf(n + 1, slides.length)} aria-hidden={n < i || n >= i + perView} className="shrink-0 px-1" style={{ flexBasis: `${100 / perView}%` }}>
              <div className="flex h-[200px] flex-col justify-end rounded-box p-5 text-white" style={{ background: s.background ?? slideBgs[n % slideBgs.length] }}>
                <h4 className="text-xl font-normal text-white">{s.title}</h4>
                {s.body && <span className="text-sm text-white/90">{s.body}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <button type="button" aria-label={m.previousSlide} disabled={i === 0} onClick={() => setI(i - 1)} className={cn(nav, "start-3")}>
        <ChevronLeft className="size-4 rtl:rotate-180" />
      </button>
      <button type="button" aria-label={m.nextSlide} disabled={i >= last} onClick={() => setI(i + 1)} className={cn(nav, "end-3")}>
        <ChevronRight className="size-4 rtl:rotate-180" />
      </button>
      <div className="mt-3 flex justify-center gap-1.5">
        {Array.from({ length: last + 1 }, (_, n) => (
          <button
            key={n}
            type="button"
            aria-label={m.goToSlide(n + 1)}
            aria-current={n === i || undefined}
            onClick={() => setI(n)}
            className={cn("h-2 rounded-full transition-[width,background-color] duration-[240ms] ease-expressive", n === i ? "w-6 bg-primary" : "w-2 bg-line-2 hover:bg-ink-3")}
          />
        ))}
      </div>
    </section>
  );
}

/* ---------- chart ---------- */

export interface BarSeries<T> {
  /** The field in each data row that holds this series' number. */
  key: keyof T & string;
  label: string;
  /** Any CSS color. Defaults to the ScopeSky series colors. */
  color?: string;
}

export interface BarChartProps<T> {
  data: readonly T[];
  /** The field holding each bar group's label (the x axis). */
  categoryKey: keyof T & string;
  series: readonly BarSeries<T>[];
  label: ReactNode;
  /** A line under the label, such as the date range. */
  description?: ReactNode;
  valueFormatter?: (value: number) => string;
  className?: string;
}

const seriesColors = ["var(--primary)", "#65c0e9", "#24a148", "#f1c21b", "#8a3ffc", "#fa4d56"];

export function BarChart<T>({ data, categoryKey, series, label, description, valueFormatter = (n) => n.toLocaleString(), className }: BarChartProps<T>) {
  const [hover, setHover] = useState<number | null>(null);
  const num = (row: T, key: string) => {
    const v = Number(readKey(row, key));
    return Number.isFinite(v) ? v : 0;
  };
  const raw = Math.max(1, ...data.flatMap((d) => series.map((s) => num(d, s.key))));
  const mag = 10 ** Math.floor(Math.log10(raw));
  const max = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw) ?? raw;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => max * t);
  const color = (i: number) => series[i].color ?? seriesColors[i % seriesColors.length];
  return (
    <figure className={cn("w-full max-w-xl rounded-box border border-line-2 bg-bg p-4", className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span>
          <span className="block text-sm font-semibold text-ink">{label}</span>
          {description && <span className="block text-xs text-ink-2">{description}</span>}
        </span>
        <span className="flex flex-wrap gap-4 text-xs text-ink-2">
          {series.map((s, i) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[2px]" style={{ background: color(i) }} /> {s.label}
            </span>
          ))}
        </span>
      </figcaption>
      <div aria-hidden className="relative mt-4 h-48" dir="ltr">
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-8 border-t border-line" style={{ bottom: `${(t / max) * 100}%` }}>
            <span className="absolute -start-8 -top-2 w-6 text-end text-[10px] text-ink-3">{valueFormatter(Math.round(t))}</span>
          </div>
        ))}
        <div className="absolute inset-y-0 end-0 start-8 flex items-end justify-around">
          {data.map((d, i) => (
            <div key={i} className="relative flex h-full flex-1 items-end justify-center gap-1" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              {series.map((s, j) => (
                <span key={s.key} className="w-3 rounded-t-[2px] transition-opacity sm:w-4" style={{ height: `${(num(d, s.key) / max) * 100}%`, background: color(j), opacity: hover === null || hover === i ? 1 : 0.4 }} />
              ))}
              {hover === i && (
                <span className="absolute bottom-full z-10 mb-1 w-max rounded-md border border-line bg-layer-2 px-2 py-1 text-xs text-ink shadow-md">
                  <b>{asText(readKey(d, categoryKey))}</b>
                  {series.map((s) => ` · ${s.label} ${valueFormatter(num(d, s.key))}`).join("")}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="ms-8 mt-2 flex justify-around text-xs text-ink-2" dir="ltr">
        {data.map((d, i) => (
          <span key={i}>{asText(readKey(d, categoryKey))}</span>
        ))}
      </div>
      <table className="sr-only">
        <thead>
          <tr>
            <td />
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <th scope="row">{asText(readKey(d, categoryKey))}</th>
              {series.map((s) => (
                <td key={s.key}>{valueFormatter(num(d, s.key))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
