import { byCategory, categorySlug, patterns } from "@/lib/registry";

export interface NavLink {
  title: string;
  href: string;
}
export interface NavGroup {
  id: string;
  title: string;
  items: NavLink[];
}
export interface NavSection {
  title: string;
  icon: "house" | "lightbulb" | "palette" | "grid" | "template" | "history";
  href?: string;
  items?: NavLink[];
  /** Collapsible sub-groups shown after `items`. */
  groups?: NavGroup[];
}

export const nav: NavSection[] = [
  { title: "Overview", icon: "house", href: "/" },
  { title: "Getting started", icon: "lightbulb", href: "/docs/getting-started" },
  {
    title: "Foundations",
    icon: "palette",
    items: [
      { title: "Colors", href: "/docs/foundations/colors" },
      { title: "Typography", href: "/docs/foundations/typography" },
      { title: "Spacing and shape", href: "/docs/foundations/spacing" },
      { title: "Chart colours", href: "/docs/foundations/charts" },
      { title: "Icons", href: "/docs/foundations/icons" },
    ],
  },
  {
    title: "Components",
    icon: "grid",
    items: [{ title: "All components", href: "/docs/components" }],
    groups: byCategory().map(({ category, items }) => ({
      id: categorySlug(category),
      title: category,
      items: [...items].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ title: c.name, href: `/docs/components/${c.slug}` })),
    })),
  },
  {
    title: "Patterns",
    icon: "template",
    items: patterns.map((p) => ({ title: p.name, href: `/docs/patterns/${p.slug}` })),
  },
  { title: "Changelog", icon: "history", href: "/docs/changelog" },
];
