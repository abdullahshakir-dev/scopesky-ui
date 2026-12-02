"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { Menu, Search, X } from "@scopesky/ui/icons";
import { CommandMenu } from "./command-menu";
import { SidebarNav } from "./sidebar";
import { ThemeToggle } from "./theme";

export function Logo() {
  return (
    <NextLink href="/" className="flex min-w-0 items-center gap-3.5 rounded-md text-ink hover:text-ink" aria-label="ScopeSky UI home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/scopesky-logo.png" alt="" width={51} height={34} className="h-[34px] w-auto shrink-0" />
      <span className="truncate text-[13px] font-semibold uppercase tracking-[0.02em]">
        ScopeSky <span className="hidden sm:inline">Communications</span> UI <span className="hidden xl:inline">Dashboard</span>
      </span>
    </NextLink>
  );
}

export function SiteHeader() {
  const [cmd, setCmd] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmd((c) => !c);
      }
      if (e.key === "/" && !(e.target as HTMLElement).closest("input,textarea,select,[contenteditable]")) {
        e.preventDefault();
        setCmd(true);
      }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  return (
    <>
      {/* The canvas strip above the header keeps the gutter visible while content scrolls underneath. */}
      <div className="sticky top-0 z-50 -mx-2 -mt-2 bg-canvas px-2 pt-2">
        <header className="relative flex h-14 items-center gap-4 rounded-box border border-line bg-bg ps-2.5 pe-3">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={mobile}
            onClick={() => setMobile(true)}
            className="inline-flex size-9 items-center justify-center rounded-box text-ink transition-[background-color,transform] duration-[110ms] hover:bg-hover active:scale-[.94] active:bg-press lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <Logo />

          <button
            type="button"
            onClick={() => setCmd(true)}
            aria-label="Search components, patterns and tokens"
            className="ms-auto flex h-10 w-10 cursor-text items-center justify-center gap-2.5 rounded-full border border-line bg-layer text-sm text-ink-3 transition-[border-color,box-shadow] duration-[110ms] ease-standard hover:border-line-2 sm:w-72 sm:justify-start sm:ps-3.5 sm:pe-2 md:absolute md:start-1/2 md:ms-0 md:w-[min(35rem,40vw)] md:-translate-x-1/2 rtl:md:translate-x-1/2"
          >
            <Search className="size-4" strokeWidth={1.75} />
            <span className="hidden flex-1 truncate text-start sm:inline">Search components, patterns and tokens</span>
            <kbd className="hidden h-[22px] items-center gap-0.5 rounded-md border border-line-2 bg-bg px-1.5 font-sans text-[11px] font-medium leading-none text-ink-2 sm:inline-flex">Ctrl K</kbd>
          </button>

          <div className="flex items-center gap-1 md:ms-auto">
            <ThemeToggle />
          </div>
        </header>
      </div>

      {mobile && (
        <div className="fixed inset-0 z-[65] bg-overlay p-2 animate-fade lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && setMobile(false)}>
          <div className="flex h-full w-[min(280px,85vw)] flex-col overflow-hidden rounded-box border border-line bg-bg shadow-ui-3 animate-slide-in [animation-direction:reverse] rtl:[animation-direction:normal]">
            <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line px-2.5">
              <Logo />
              <button type="button" aria-label="Close menu" onClick={() => setMobile(false)} className="inline-flex size-9 items-center justify-center rounded-box text-ink transition-colors hover:bg-hover">
                <X className="size-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <SidebarNav onNavigate={() => setMobile(false)} />
            </div>
          </div>
        </div>
      )}

      <CommandMenu open={cmd} onOpenChange={setCmd} />
    </>
  );
}
