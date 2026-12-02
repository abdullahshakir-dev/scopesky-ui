"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, History, House, LayoutGrid, LayoutTemplate, Lightbulb, Palette } from "@scopesky/ui/icons";
import { cn } from "@scopesky/ui/utils";
import { nav, type NavGroup, type NavLink, type NavSection } from "./nav-data";

const icons = {
  house: House,
  lightbulb: Lightbulb,
  palette: Palette,
  grid: LayoutGrid,
  template: LayoutTemplate,
  history: History,
};

const row = "flex min-h-8 w-full items-center gap-3 rounded-lg px-2.5 py-[5px] text-sm transition-colors duration-[110ms] ease-standard";

const isActive = (href: string, path: string) => href === path || (href !== "/docs/components" && path.startsWith(href + "/"));

function useAutoOpen(containsActive: boolean, initial: boolean) {
  const [open, setOpen] = useState(containsActive || initial);
  const prev = useRef(containsActive);
  useEffect(() => {
    if (containsActive && !prev.current) setOpen(true);
    prev.current = containsActive;
  }, [containsActive]);
  return [open, setOpen] as const;
}

function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div inert={!open} className={cn("grid transition-[grid-template-rows] duration-[240ms] ease-expressive", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

function ItemLink({ i, path, onNavigate, nested }: { i: NavLink; path: string; onNavigate?: () => void; nested?: boolean }) {
  const active = i.href === path;
  return (
    <li>
      <NextLink
        href={i.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-8 items-center rounded-lg py-[5px] pe-2.5 text-sm transition-colors duration-[110ms] ease-standard",
          nested ? "ps-3" : "ps-[2.375rem]",
          active ? "bg-hover font-semibold text-heading" : "text-ink-2 hover:bg-hover hover:text-ink",
        )}
      >
        <span className="truncate">{i.title}</span>
      </NextLink>
    </li>
  );
}

function Group({ g, path, onNavigate }: { g: NavGroup; path: string; onNavigate?: () => void }) {
  const containsActive = g.items.some((i) => isActive(i.href, path));
  const [open, setOpen] = useAutoOpen(containsActive, false);
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cn(row, "ps-[2.375rem] text-start hover:bg-hover hover:text-ink", containsActive ? "text-heading" : "text-ink-2")}>
        <span className="flex-1 truncate">{g.title}</span>
        <span className="text-[11px] tabular-nums text-ink-3">{g.items.length}</span>
        <ChevronDown className={cn("size-4 text-ink-2 transition-transform duration-[240ms] ease-expressive", open && "rotate-180")} />
      </button>
      <Collapse open={open}>
        <ul className="my-0.5 ms-[2.375rem] flex flex-col gap-px border-s border-line">
          {g.items.map((i) => (
            <ItemLink key={i.href} i={i} path={path} onNavigate={onNavigate} nested />
          ))}
        </ul>
      </Collapse>
    </li>
  );
}

function Section({ s, path, onNavigate }: { s: NavSection; path: string; onNavigate?: () => void }) {
  const Icon = icons[s.icon];
  const all = [...(s.items ?? []), ...(s.groups ?? []).flatMap((g) => g.items)];
  const containsActive = all.some((i) => isActive(i.href, path));
  const [open, setOpen] = useAutoOpen(containsActive, s.title === "Components");

  if (!s.items && !s.groups) {
    const active = s.href === path;
    return (
      <NextLink
        href={s.href!}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(row, "font-semibold", active ? "bg-hover text-heading" : "text-heading hover:bg-hover")}
      >
        <Icon className="size-4" strokeWidth={1.75} />
        {s.title}
      </NextLink>
    );
  }
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(row, "text-start font-semibold text-heading hover:bg-hover")}
      >
        <Icon className="size-4" strokeWidth={1.75} />
        <span className="flex-1">{s.title}</span>
        <ChevronDown className={cn("size-4 text-ink-2 transition-transform duration-[240ms] ease-expressive", open && "rotate-180")} />
      </button>
      <Collapse open={open}>
        <ul className="mb-1.5 mt-0.5 flex flex-col gap-px">
          {s.items?.map((i) => (
            <ItemLink key={i.href} i={i} path={path} onNavigate={onNavigate} />
          ))}
          {s.groups?.map((g) => (
            <Group key={g.id} g={g} path={path} onNavigate={onNavigate} />
          ))}
        </ul>
      </Collapse>
    </div>
  );
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && ref.current) {
      const r = el.getBoundingClientRect();
      const c = ref.current.getBoundingClientRect();
      if (r.top < c.top || r.bottom > c.bottom) el.scrollIntoView({ block: "center" });
    }
  }, [path]);
  const top = nav.filter((s) => !s.items && s.title !== "Changelog");
  const rest = nav.filter((s) => s.items || s.title === "Changelog");
  return (
    <nav ref={ref} aria-label="Documentation" className="scroll-slim flex h-full flex-col gap-0.5 overflow-y-auto p-2 pb-8 [&>*]:shrink-0">
      {top.map((s) => (
        <Section key={s.title} s={s} path={path} onNavigate={onNavigate} />
      ))}
      <hr className="mx-2.5 my-2 border-line" />
      {rest.map((s) => (
        <Section key={s.title} s={s} path={path} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-[72px] hidden h-[calc(100dvh-80px)] w-64 shrink-0 overflow-hidden rounded-box border border-line bg-bg lg:block">
      <SidebarNav />
    </aside>
  );
}
