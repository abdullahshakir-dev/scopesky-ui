import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge, taught the custom theme names from styles.css so it knows
 * e.g. `rounded-box` and `rounded-none` conflict. Colors need no entry: any
 * `bg-*` / `text-*` / `border-*` name is already treated as a color.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["box"],
      shadow: ["ui-1", "ui-2", "ui-3"],
      ease: ["standard", "entrance", "exit", "expressive", "spring"],
      animate: [
        "rise", "fade", "pop", "dialog", "toast", "slide-in", "slide-up", "msg-in",
        "shimmer", "float", "rise-up", "rise-item", "rise-scrim", "luma", "ai-shine",
        "step-pop", "dots", "bub-in", "caret", "shake",
      ],
    },
  },
});

/**
 * Joins class names, skipping anything that isn't a non-empty string, and lets
 * later Tailwind classes replace earlier conflicting ones. Components pass
 * `className` last, so `<UIShell className="h-dvh" />` replaces the default height.
 */
export function cn(...classes: unknown[]) {
  return twMerge(classes.filter((c): c is string => typeof c === "string" && c.length > 0));
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** An option for Select, Dropdown, ComboBox, MultiSelect, RadioGroup … A plain string is both value and label. */
export type SelectOption = string | { value: string; label: string; disabled?: boolean };
export interface NormalizedOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export function normalizeOptions(options: readonly SelectOption[]): NormalizedOption[] {
  return options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
}
