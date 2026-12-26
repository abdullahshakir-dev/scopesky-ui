# @scopesky/ui

The ScopeSky design system for React. 80+ hand-written components, styled with
Tailwind CSS and themed in ScopeSky blue, for building ScopeSky websites and
internal tools: forms, data tables, menus, dialogs, feedback and chat interfaces.

- **Hand-written React + Tailwind CSS.** No UI framework underneath: just React, the
  package's own CSS and `tailwind-merge`, so your `className` overrides the defaults.
- **Arabic and RTL first.** Components use logical properties and mirror on their own.
  Every text a component writes itself (labels, empty states, screen-reader text)
  comes in English and Arabic.
- **Light and dark themes** from one set of color tokens, which you can also use in
  your own markup (`bg-primary`, `text-ink`, `border-line` …).
- **Accessible by default.** Native elements where possible, ARIA roles and keyboard
  support where not, and colors checked against WCAG AA.
- **Works with any form setup.** Every input can be controlled or uncontrolled, takes a
  `name` for plain form submits and forwards its `ref` (react-hook-form ready).
- **Every Lucide icon** (2,500+) from [Lucide](https://lucide.dev), tree-shakable.
- **TypeScript** types for every component and prop.

## Contents

- [What's in the package](#whats-in-the-package)
- [Requirements](#requirements)
- [Installation](#installation)
- [Quick start: Next.js](#quick-start-nextjs)
- [Quick start: Vite](#quick-start-vite)
- [Core concepts](#core-concepts)
- [Theming](#theming)
- [Arabic and other languages](#arabic-and-other-languages)
- [Icons](#icons)
- [Component reference](#component-reference)
- [Hooks and utilities](#hooks-and-utilities)
- [Upgrading from 2.x](#upgrading-from-2x)
- [Developing the library](#developing-the-library)

## What's in the package

| Group        | Components                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Actions      | Button, ButtonGroup, CopyButton, ToggleButton, Link, MenuButton, OverflowMenu                                                                                            |
| Inputs       | TextInput, PasswordInput, TextArea, NumberInput, Search, ComboBox, MultiSelect, DatePicker, TimePicker, Slider, FileUploader, InputOTP, InputGroup, FormGroup, FluidForm |
| Selection    | Checkbox, RadioGroup, Toggle, Dropdown, Select, ContentSwitcher                                                                                                          |
| Feedback     | Notification, Modal, ProgressBar, ProgressIndicator, Loading, Skeleton, Tooltip, Toggletip, DefinitionTooltip, Popover, AILabel, Empty, Tag                              |
| Navigation   | UIShell, Tabs, Breadcrumb, Pagination, PaginationNav, Command, Menubar, NavigationMenu, ContextMenuArea                                                                  |
| Data display | DataTable, FilterBar, StructuredList, ContainedList, List, TreeView, Tile, Accordion, CodeSnippet, Attachment, Avatar, Carousel, Chart, Item, Kbd                         |
| Overlays     | AlertDialog, Sheet, Drawer, HoverCard                                                                                                                                    |
| Layout       | AspectRatio, Collapsible, Resizable, ScrollArea, Separator                                                                                                               |
| Conversation | Bubble, Message, MessageScroller, Marker, Trace, Typing                                                                                                                  |
| Charts       | LineChart, DonutChart, BarChart, BarList, ScatterChart, CorrelationMatrix, ChartCard, ChartLegend, ChartToggle |
| Workflow     | SearchDropdown, SearchableDropdown, DateRangePicker, UndoToast, DeletePrompt, ReasonDialog, ExportDialog, BatchBar, StatCard, ExpandableTable, CheckboxGroup, OptionCards, PageHeader, Timeline, SettingsRow, CustomFieldFilters, ReferenceChip |

Each group is also a module you can import on its own:

| Module                      | What it holds                                                |
| --------------------------- | ------------------------------------------------------------ |
| `@scopesky/ui`              | Everything below, from one entry point                       |
| `@scopesky/ui/button`       | Button, ButtonGroup, CopyButton, ToggleButton, Link          |
| `@scopesky/ui/fields`       | Every input and selection control                            |
| `@scopesky/ui/feedback`     | Notification, Modal, progress, loading, tooltips, Tag, Empty |
| `@scopesky/ui/navigation`   | Shell, tabs, menus, pagination, command palette              |
| `@scopesky/ui/charts`       | Line, donut, bar, scatter and correlation charts             |
| `@scopesky/ui/data`         | Tables, lists, tiles, accordion, charts, media               |
| `@scopesky/ui/filter-bar`   | FilterBar                                                    |
| `@scopesky/ui/overlays`     | Dialogs, sheets, drawers and layout helpers                  |
| `@scopesky/ui/conversation` | Chat and assistant parts                                     |
| `@scopesky/ui/workflow`     | Record management: search, ranges, undo, batch, dialogs      |
| `@scopesky/ui/icons`        | 2,500+ icon components and `<Icon name>`                     |
| `@scopesky/ui/locale`       | LocaleProvider, English and Arabic text                      |
| `@scopesky/ui/hooks`        | The hooks the components are built on                        |
| `@scopesky/ui/utils`        | `cn`, `copyText`, `normalizeOptions`                         |
| `@scopesky/ui/styles.css`   | Tokens and base styles for Tailwind CSS v4 apps              |
| `@scopesky/ui/ui.css`       | Ready-made stylesheet for apps without Tailwind v4           |

## Requirements

- React 18 or 19 (and React DOM).
- Tailwind CSS v4 is recommended but not required: apps on Tailwind v3, or with no
  Tailwind at all, use the ready-made stylesheet instead ([step 2](#2-add-the-styles)).
- TypeScript is optional; types ship with the package.

## Installation

### 1. Install the package

```bash
npm install @scopesky/ui
# or: pnpm add @scopesky/ui / yarn add @scopesky/ui
```

### 2. Add the styles

Pick **one** of the two options.

**Option A: your app uses Tailwind CSS v4 (recommended).** In your global stylesheet,
right after Tailwind:

```css
@import "tailwindcss";
@import "@scopesky/ui/styles.css";
```

That one import adds the ScopeSky color tokens, the 10px corner radius
(`rounded-box`), animations and base rules, and tells Tailwind to scan the package
for the classes it uses. You can then use the tokens in your own markup too:
`bg-primary`, `text-ink`, `text-ink-2`, `border-line`, `bg-layer`, `rounded-box`.

**Option B: Tailwind v3, or no Tailwind.** Import the ready-made stylesheet once, in
your entry file, **after** your own CSS:

```tsx
// main.tsx
import "./index.css";
import "@scopesky/ui/ui.css";
```

It holds every class the components use plus the tokens as CSS variables
(`var(--primary)`, `var(--text)` …). It has no CSS reset of its own, so your app's
reset stays as it is. Don't use Option A's import as well.

### 3. Load the fonts

Text uses **Vazirmatn** (Arabic and Latin) and code uses **JetBrains Mono**. The
package doesn't bundle them: load them in your app as the CSS variables
`--font-vazirmatn` and `--font-jetbrains-mono`.

Self-host Vazirmatn with the metric overrides shown below. Vazirmatn's ascent is
nearly twice its descent, so without them text sits about 0.09em high and looks
off-center beside icons in buttons, tags and tabs. Take `Vazirmatn[wght].woff2` from
the [`vazirmatn` package](https://www.npmjs.com/package/vazirmatn)
(`fonts/webfonts/`, OFL license) and save it in your app, for example as
`app/fonts/Vazirmatn-Variable.woff2`.

With Next.js:

```tsx
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";

const sans = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "111.33%" },
    { prop: "descent-override", value: "44.92%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});
const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});
// <html className={`${sans.variable} ${mono.variable}`}>
```

Without Next.js, declare the font yourself. The styles also look for the family names
"Vazirmatn" and "JetBrains Mono":

```css
@font-face {
  font-family: "Vazirmatn";
  src: url("/fonts/Vazirmatn-Variable.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
  ascent-override: 111.33%;
  descent-override: 44.92%;
  line-gap-override: 0%;
}
```

Without the fonts, the components fall back to system fonts.

### 4. Set the theme and direction

On the `<html>` element:

```html
<!-- English, light -->
<html lang="en" data-theme="light"></html>

<!-- English, dark -->
<html lang="en" data-theme="dark"></html>

<!-- Arabic, right to left -->
<html lang="ar" dir="rtl" data-theme="light"></html>
```

### 5. Use the components

```tsx
import { Button } from "@scopesky/ui/button";
import { TextInput } from "@scopesky/ui/fields";
import { Tag } from "@scopesky/ui/feedback";
import { Plus, Search } from "@scopesky/ui/icons";

export function Toolbar() {
  return (
    <div className="flex items-end gap-3">
      <TextInput
        label="Search letters"
        placeholder="Subject or reference"
        leading={<Search />}
      />
      <Button size="md" icon={<Plus />}>
        New letter
      </Button>
      <Tag type="green">Active</Tag>
    </div>
  );
}
```

Interactive components are marked `"use client"`, so you can use them straight from
Next.js Server Components.

## Quick start: Next.js

A complete App Router setup, Tailwind CSS v4 included.

```bash
npx create-next-app@latest my-app --typescript --tailwind --app
cd my-app
npm install @scopesky/ui
```

Save `Vazirmatn[wght].woff2` as `app/fonts/Vazirmatn-Variable.woff2` (see
[step 3](#3-load-the-fonts)), then:

```css
/* app/globals.css */
@import "tailwindcss";
@import "@scopesky/ui/styles.css";
```

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "111.33%" },
    { prop: "descent-override", value: "44.92%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});
const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = { title: "My ScopeSky app" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${sans.variable} ${mono.variable}`}
    >
      <body className="min-h-dvh bg-canvas text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
```

```tsx
// app/page.tsx
import { Button } from "@scopesky/ui/button";
import { TextInput } from "@scopesky/ui/fields";

export default function Page() {
  return (
    <main className="mx-auto grid max-w-md gap-4 p-10">
      <h1 className="text-2xl text-heading">Sign in</h1>
      <TextInput
        label="Email address"
        type="email"
        name="email"
        placeholder="name@scopesky.iq"
      />
      <Button full>Continue</Button>
    </main>
  );
}
```

For an Arabic app, use `<html lang="ar" dir="rtl">` and wrap `{children}` in
`<LocaleProvider messages={arMessages}>` (see
[Arabic and other languages](#arabic-and-other-languages)).

## Quick start: Vite

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install @scopesky/ui tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
```

```css
/* src/index.css */
@import "tailwindcss";
@import "@scopesky/ui/styles.css";
```

Declare the fonts with `@font-face` as in [step 3](#3-load-the-fonts), and set
`lang`, `dir` and `data-theme` on `<html>` in `index.html`. Then use the components
anywhere in your app. Without Tailwind, skip the Tailwind packages and import
`@scopesky/ui/ui.css` in `main.tsx` instead.

## Core concepts

### Imports

Import from the package root or from a module. Both give the same components; modules
keep your bundler's module graph smaller.

```tsx
import { Button, DataTable } from "@scopesky/ui"; // from the root
import { TextInput } from "@scopesky/ui/fields"; // from one module
import { Plus } from "@scopesky/ui/icons"; // icons live in their own module
```

### Controlled and uncontrolled

Every input works both ways:

- **Uncontrolled:** pass `defaultValue` (or `defaultChecked`) and let the component
  keep its own state.
- **Controlled:** pass `value` + `onValueChange` (`checked` + `onCheckedChange` for
  checkboxes and switches) and keep the state yourself.

```tsx
import { useState } from "react";
import { Dropdown } from "@scopesky/ui/fields";

const plans = [
  { value: "home-100", label: "Home 100 Mbps" },
  { value: "biz-500", label: "Business 500 Mbps" },
];

<Dropdown label="Plan" name="plan" options={plans} defaultValue="home-100" />; // uncontrolled

export function PlanPicker() {
  const [plan, setPlan] = useState<string | null>("home-100");
  return (
    <Dropdown
      label="Plan"
      name="plan"
      options={plans}
      value={plan}
      onValueChange={setPlan}
    />
  ); // controlled
}
```

Menus, tabs, tiles, tags, accordions, trees, dialogs and pagination follow the same
pattern (`open` / `defaultOpen` / `onOpenChange`, `selected` / `onSelectedChange` …).

### Forms

Inputs take `name`, so a plain `<form>` submit includes them, and forward their `ref`.
Fields built on a native element (`TextInput`, `TextArea`, `Select`, `Checkbox` …)
pass every other prop (`required`, `autoComplete`, `onBlur` …) through to it.

```tsx
import { Controller, useForm } from "react-hook-form";
import { DatePicker, TextInput } from "@scopesky/ui/fields";

export function LetterForm() {
  const { register, control, handleSubmit } = useForm<{
    subject: string;
    date: string;
  }>();
  return (
    <form onSubmit={handleSubmit(console.log)} className="grid gap-4">
      {/* register works on native-backed fields */}
      <TextInput label="Subject" {...register("subject", { required: true })} />
      {/* Controller works on the rest */}
      <Controller
        name="date"
        control={control}
        render={({ field }) => (
          <DatePicker
            label="Date"
            value={field.value}
            onValueChange={field.onChange}
            ref={field.ref}
          />
        )}
      />
    </form>
  );
}
```

### Naming

- Callbacks: `onValueChange`, `onCheckedChange`, `onOpenChange`, `onSelectedChange`,
  `onPressedChange`, `onItemSelect` (menus). `onChange` is always the native event.
- Options: `options` takes strings or `{ value, label, disabled? }` objects.
- Labels: fields take `label`, and `hideLabel` keeps it for screen readers only.
  Icon-only buttons take their label as `children`.
- Validation: `invalid` takes the error message to show; `helper` shows hint text.
- Most components take `className` for layout tweaks.

## Theming

### Light and dark

Set `data-theme="dark"` on `<html>` for dark mode. Any element can also carry its own
theme with `data-ui-theme`: `white` and `g10` are light, `g90` and `g100` are dark.
That's useful for previews or a dark panel inside a light page.

```tsx
<section data-ui-theme="g100" className="rounded-box bg-bg p-6 text-ink">
  Dark panel inside a light page
</section>
```

### Color tokens

Each token is a CSS variable, and a Tailwind color with Option A
(`bg-primary`, `text-ink`, `border-line-2` …). The main ones:

| Tailwind  | CSS variable      | Light     | Dark      | Use                           |
| --------- | ----------------- | --------- | --------- | ----------------------------- |
| `canvas`  | `--canvas`        | `#eef1f5` | `#06121a` | Page background behind panels |
| `bg`      | `--background`    | `#ffffff` | `#0b1a24` | Panels, cards, dialogs        |
| `layer`   | `--layer`         | `#f4f7fa` | `#10222e` | Surfaces on top of `bg`       |
| `ink`     | `--text`          | `#0f172a` | `#eaf1f6` | Body text                     |
| `heading` | `--heading`       | `#1e293b` | `#ffffff` | Headings                      |
| `ink-2`   | `--text-2`        | `#475569` | `#b4c4cf` | Secondary text                |
| `ink-3`   | `--text-3`        | `#64748b` | `#8da2b1` | Hints, captions               |
| `line`    | `--border-subtle` | `#e4edf4` | `#1c3242` | Dividers, card borders        |
| `line-2`  | `--border`        | `#d3e2ec` | `#264052` | Control borders               |
| `primary` | `--primary`       | `#006b9b` | `#006b9b` | Primary buttons, selection    |
| `link`    | `--link`          | `#006b9b` | `#65c0e9` | Links, icons on dark          |
| `focus`   | `--focus`         | `#0183be` | `#65c0e9` | Focus rings                   |
| `accent`  | `--accent`        | `#0094da` | `#2ba7df` | Progress, highlights          |
| `tint`    | `--tint`          | `#eaf7fd` | `#0a2c3d` | Soft blue backgrounds         |
| `success` | `--success`       | `#24a148` | `#42be65` | Success states                |
| `warning` | `--warning`       | `#f1c21b` | `#f1c21b` | Warning states                |
| `danger`  | `--danger`        | `#da1e28` | `#fa4d56` | Errors, destructive actions   |
| `info`    | `--info`          | `#006b9b` | `#65c0e9` | Information                   |

Status colors also come as `-bg` and `-text` pairs (`bg-danger-bg text-danger-text`),
and the brand scale as `ss-blue-50` … `ss-blue-950`. Override a token by setting its
variable after the import:

```css
:root {
  --primary: #00547b;
}
[data-theme="dark"] {
  --link: #9dd8f3;
}
```

## Arabic and other languages

1. Set `lang="ar"` and `dir="rtl"` on `<html>` (or on any container). Components use
   logical properties (`start` / `end`), so they mirror on their own.
2. Switch the text the components write themselves (button labels, empty states,
   screen-reader text):

```tsx
import type { ReactNode } from "react";
import { LocaleProvider, arMessages } from "@scopesky/ui/locale";

export function Providers({ children }: { children: ReactNode }) {
  return <LocaleProvider messages={arMessages}>{children}</LocaleProvider>;
}

// Or change single strings, in any language:
export function InvoiceText({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider messages={{ noData: "No invoices yet." }}>
      {children}
    </LocaleProvider>
  );
}
```

`enMessages` and `arMessages` are exported if you want to build your own translation
from one of them.

## Icons

```tsx
import { Icon, Search } from "@scopesky/ui/icons";

<Search className="size-5" strokeWidth={1.5} />
<Icon name="search" className="size-4 text-ink-2" />
```

Icons take the current text color and are tree-shakable: importing one doesn't bundle
the others. `iconNames` lists every name, and the raw SVG files ship too:
`@scopesky/ui/icons/search.svg`.

The icons are from [Lucide](https://lucide.dev) and are used under Lucide's ISC
license (part of it is MIT, from Feather). They are not covered by ScopeSky's
LICENSE. See [THIRD_PARTY_NOTICES.md](./packages/ui/THIRD_PARTY_NOTICES.md), and keep that
notice with the icons if you copy them elsewhere.

## Component reference

Every component with a description, an example and its props. Props marked `?` are
optional. Components that render a native element (`<button>`, `<input>`, `<select>`
…) also pass other HTML attributes through to it.

- **Actions:** [Button](#button), [Button group](#button-group), [Copy button](#copy-button), [Icon button](#icon-button), [Link](#link), [Menu button](#menu-button), [Overflow menu](#overflow-menu), [Toggle button](#toggle-button)
- **Inputs:** [Combo box](#combo-box), [Date picker](#date-picker), [File uploader](#file-uploader), [Fluid form](#fluid-form), [Form group](#form-group), [Input group](#input-group), [Input OTP](#input-otp), [Multiselect](#multiselect), [Number input](#number-input), [Password input](#password-input), [Questionnaire](#questionnaire), [Search](#search), [Slider](#slider), [Text area](#text-area), [Text input](#text-input), [Time picker](#time-picker)
- **Selection:** [Checkbox](#checkbox), [Content switcher](#content-switcher), [Dropdown](#dropdown), [Radio button](#radio-button), [Select](#select), [Toggle](#toggle)
- **Feedback:** [AI label](#ai-label), [Definition tooltip](#definition-tooltip), [Empty](#empty), [Loading](#loading), [Modal](#modal), [Notification](#notification), [Popover](#popover), [Progress bar](#progress-bar), [Progress indicator](#progress-indicator), [Skeleton](#skeleton), [Toggletip](#toggletip), [Tooltip](#tooltip)
- **Navigation:** [Breadcrumb](#breadcrumb), [Command](#command), [Context menu](#context-menu), [Menubar](#menubar), [Navigation menu](#navigation-menu), [Pagination](#pagination), [Pagination nav](#pagination-nav), [Tabs](#tabs), [UI shell](#ui-shell)
- **Data display:** [Accordion](#accordion), [Attachment](#attachment), [Avatar](#avatar), [Carousel](#carousel), [Chart](#chart), [Code snippet](#code-snippet), [Contained list](#contained-list), [Data table](#data-table), [Filter bar](#filter-bar), [Item](#item), [Kbd](#kbd), [List](#list), [Structured list](#structured-list), [Tag](#tag), [Tile](#tile), [Tree view](#tree-view)
- **Overlays:** [Alert dialog](#alert-dialog), [Drawer](#drawer), [Hover card](#hover-card), [Sheet](#sheet)
- **Layout:** [Aspect ratio](#aspect-ratio), [Collapsible](#collapsible), [Resizable](#resizable), [Scroll area](#scroll-area), [Separator](#separator)
- **Conversation:** [Bubble](#bubble), [Marker](#marker), [Message](#message), [Message scroller](#message-scroller), [Trace](#trace)

### Actions

#### Button

Triggers an action: submit a form, save, open a dialog. Buttons start an action. Use one primary button per view for the main action, and secondary, tertiary or ghost buttons for everything else. Primary uses Blue 700 so white labels meet WCAG AA.

**Use it for:** Primary: the single most important action in a view (Save, Submit, Continue); Secondary: an alternative next to the primary (Cancel, Back); Tertiary / ghost: low-emphasis actions, toolbars, table rows.

**Import:** `import { Button } from "@scopesky/ui/button";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";

<Button>Save changes</Button>;
```

**Props** (`Button`)

| Prop        | Type                                                                                                     | Default     | Description                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| `kind?`     | `'primary' \| 'secondary' \| 'tertiary' \| 'ghost' \| 'danger' \| 'danger--tertiary' \| 'danger--ghost'` | `"primary"` | Visual emphasis.                                                                                 |
| `size?`     | `'sm' \| 'md' \| 'lg' \| 'xl'`                                                                           | `"lg"`      | Height: 32 / 40 / 48 / 64px. Icon-only buttons are square at that size.                          |
| `icon?`     | `ReactNode`                                                                                              |             | Icon shown after the label, or alone when iconOnly is set.                                       |
| `iconOnly?` | `boolean`                                                                                                |             | Square icon-only button. Pass the label as children: it becomes the tooltip and accessible name. |
| `full?`     | `boolean`                                                                                                |             | Stretches the button to the full width of its container.                                         |
| `badge?`    | `number`                                                                                                 |             | Count shown in a red badge on the corner (icon buttons). Hidden at 0.                            |

#### Button group

Joins related buttons into one control. Groups buttons that act on the same thing, with shared borders. Supports split buttons, icon groups, text addons and inputs, horizontally or vertically.

**Use it for:** Toolbars, split buttons, view switchers.

**Import:** `import { ButtonGroup } from "@scopesky/ui/button";`

**Example**

```tsx
import { useState } from "react";
import { ButtonGroup } from "@scopesky/ui/button";

export function ViewSwitch() {
  const [view, setView] = useState("list");
  return (
    <ButtonGroup
      label="View"
      options={[
        { value: "list", label: "List" },
        { value: "grid", label: "Grid" },
        { value: "board", label: "Board" },
      ]}
      value={view}
      onValueChange={setView}
    />
  );
}
```

**Props** (`ButtonGroup`)

| Prop             | Type                        | Default | Description                                          |
| ---------------- | --------------------------- | ------- | ---------------------------------------------------- |
| `options`        | `readonly SelectOption[]`   |         | Labels of the buttons in the group.                  |
| `label`          | `string`                    |         | Accessible name of the group.                        |
| `value?`         | `string`                    |         | The pressed option.                                  |
| `defaultValue?`  | `string`                    |         | Starting value when you don't control it.            |
| `onValueChange?` | `((value: string) => void)` |         | Called with the new value when the user changes it.  |
| `size?`          | `'sm' \| 'md' \| 'lg'`      | `"md"`  | Size of the component.                               |
| `className?`     | `string`                    |         | Extra Tailwind classes, for example to set the size. |

#### Copy button

Copies a value to the clipboard and confirms it. Copy buttons sit next to values people often paste elsewhere: reference numbers, API keys, account IDs. They show brief “Copied” feedback.

**Use it for:** IDs, reference numbers, codes and links people paste elsewhere.

**Import:** `import { CopyButton } from "@scopesky/ui/button";`

**Example**

```tsx
import { CopyButton } from "@scopesky/ui/button";
import { TextInput } from "@scopesky/ui/fields";

<div className="w-full max-w-[360px]">
  <TextInput
    label="Request number"
    readOnly
    value="REQ-2026-00481"
    dir="ltr"
    className="[&_input]:font-mono"
    trailing={
      <CopyButton value="REQ-2026-00481" className="me-1" label="Copy" />
    }
  />
</div>;
```

**Props** (`CopyButton`)

| Prop         | Type                      | Default | Description                                          |
| ------------ | ------------------------- | ------- | ---------------------------------------------------- |
| `value`      | `string`                  |         | Text copied to the clipboard.                        |
| `label?`     | `string`                  |         | Tooltip and accessible name before copying.          |
| `onCopy?`    | `((ok: boolean) => void)` |         |                                                      |
| `className?` | `string`                  |         | Extra Tailwind classes, for example to set the size. |

#### Icon button

Square icon-only button with a tooltip label. Icon buttons save space in toolbars and table rows. The label is required: it becomes the tooltip and the accessible name.

**Use it for:** Toolbars, table rows and headers where space is tight; Universally understood actions (edit, delete, share, close).

**Import:** `import { Button } from "@scopesky/ui/button";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";
import { Tooltip } from "@scopesky/ui/feedback";
import { Bell } from "@scopesky/ui/icons";

<Tooltip label="Notifications">
  <Button kind="ghost" size="md" iconOnly icon={<Bell />} badge={3}>
    Notifications
  </Button>
</Tooltip>;
```

**Props:** same as [Button](#button).

#### Link

Navigates to another page or resource. Links move people to another page, section or resource. Use them inline inside text or on their own. Links use Blue 700 (5.9:1 on white).

**Use it for:** Navigating to another page or an external resource; Inline references inside body text.

**Import:** `import { Link } from "@scopesky/ui/button";`

**Example**

```tsx
import { Link } from "@scopesky/ui/button";

<p className="m-0 max-w-[420px] text-ink-2 text-sm">
  By continuing you agree to our terms.
  <Link href="#" className="text-sm">
    Read the privacy policy
  </Link>
  before you send the request.
</p>;
```

**Props** (`Link`)

| Prop      | Type        | Default | Description                         |
| --------- | ----------- | ------- | ----------------------------------- |
| `inline?` | `boolean`   |         | Underlined link inside a paragraph. |
| `icon?`   | `ReactNode` |         | Icon shown after the link text.     |

#### Menu button

A button that opens a menu, or a split combo button. action with a menu of alternatives (“Save” + “Save as draft”).

**Use it for:** Menu button: a set of related actions under one label (Export, Add); Combo button: one main action plus close alternatives.

**Import:** `import { MenuButton } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { MenuButton } from "@scopesky/ui/navigation";

<MenuButton
  kind="tertiary"
  label="Export"
  items={[
    { label: "Export as PDF" },
    { label: "Export as Excel" },
    { label: "Print" },
  ]}
/>;
```

**Props** (`MenuButton`)

| Prop            | Type                                 | Default     | Description                                                       |
| --------------- | ------------------------------------ | ----------- | ----------------------------------------------------------------- |
| `label`         | `string`                             |             | Button text.                                                      |
| `items`         | `readonly MenuItem[]`                |             | Menu entries: { label, shortcut?, danger?, disabled?, divider? }. |
| `kind?`         | `'primary' \| 'tertiary' \| 'ghost'` | `"primary"` | Visual emphasis of the button.                                    |
| `onItemSelect?` | `((item: MenuItem) => void)`         |             | Called with the menu item the user chooses.                       |
| `className?`    | `string`                             |             | Extra Tailwind classes, for example to set the size.              |

#### Overflow menu

A “⋯” menu for row and card actions. Overflow menus hold secondary actions that don’t need to be visible all the time, such as row actions in a table. Put destructive actions last, with a divider.

**Use it for:** Row and card actions beyond the main one; Up to ~7 related actions.

**Import:** `import { OverflowMenu } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { OverflowMenu } from "@scopesky/ui/navigation";
import { FileText } from "@scopesky/ui/icons";

<div className="w-full max-w-[520px] rounded-box border border-line bg-bg">
  <div className="flex items-center gap-3 py-3 pe-2 ps-4 ">
    <FileText className="size-5 shrink-0 text-ink-2" />
    <div className="min-w-0 flex-1">
      <div className="text-sm text-ink">Annual report 2026.pdf</div>
      <div className="text-xs text-ink-3">Edited 2 hours ago</div>
    </div>
    <OverflowMenu
      items={[
        { label: "Edit" },
        { label: "Duplicate" },
        { label: "Share" },
        { label: "div", divider: true },
        { label: "Delete", danger: true },
      ]}
      label="More actions"
    />
  </div>
  <div className="flex items-center gap-3 py-3 pe-2 ps-4 border-t border-line">
    <FileText className="size-5 shrink-0 text-ink-2" />
    <div className="min-w-0 flex-1">
      <div className="text-sm text-ink">Supply contract.docx</div>
      <div className="text-xs text-ink-3">Edited yesterday</div>
    </div>
    <OverflowMenu
      items={[
        { label: "Edit" },
        { label: "Duplicate" },
        { label: "Share" },
        { label: "div", divider: true },
        { label: "Delete", danger: true },
      ]}
      label="More actions"
    />
  </div>
</div>;
```

**Props** (`OverflowMenu`)

| Prop            | Type                         | Default | Description                                                       |
| --------------- | ---------------------------- | ------- | ----------------------------------------------------------------- |
| `items`         | `readonly MenuItem[]`        |         | Menu entries: { label, shortcut?, danger?, disabled?, divider? }. |
| `label?`        | `string`                     |         | Accessible name of the trigger button.                            |
| `onItemSelect?` | `((item: MenuItem) => void)` |         | Called with the menu item the user chooses.                       |
| `align?`        | `'end' \| 'start'`           | `"end"` | Which edge of the trigger the menu lines up with.                 |
| `vertical?`     | `boolean`                    | `true`  | Shows a vertical (⋮) icon instead of a horizontal (⋯) one.        |
| `className?`    | `string`                     |         | Extra Tailwind classes, for example to set the size.              |

#### Toggle button

A button that stays pressed or unpressed. A two-state button for options such as bold or pin. On shows the Blue 50 fill and Deep Navy icon. ToggleGroup joins several, single or multiple.

**Use it for:** Formatting, pinning, view options.

**Import:** `import { ToggleButton } from "@scopesky/ui/button";`

**Example**

```tsx
import { useState } from "react";
import { ToggleButton } from "@scopesky/ui/button";
import { Separator } from "@scopesky/ui/overlays";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Underline,
} from "@scopesky/ui/icons";

export function Example() {
  const [format, setFormat] = useState({
    b: true,
    i: false,
    u: false,
    align: "start",
  });

  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="inline-flex gap-1 rounded-box border border-line bg-bg p-1"
    >
      <ToggleButton
        label="Bold"
        pressed
        onPressedChange={(value) => setFormat({ ...format, b: value })}
      >
        <Bold />
      </ToggleButton>
      <ToggleButton
        label="Italic"
        pressed={false}
        onPressedChange={(value) => setFormat({ ...format, i: value })}
      >
        <Italic />
      </ToggleButton>
      <ToggleButton
        label="Underline"
        pressed={false}
        onPressedChange={(value) => setFormat({ ...format, u: value })}
      >
        <Underline />
      </ToggleButton>
      <Separator orientation="vertical" className="mx-0.5 my-1 h-auto" />
      <ToggleButton
        label="Align start"
        pressed
        onPressedChange={() =>
          setFormat({ b: true, i: false, u: false, align: "start" })
        }
      >
        <AlignLeft />
      </ToggleButton>
      <ToggleButton
        label="Center"
        pressed={false}
        onPressedChange={() =>
          setFormat({ b: true, i: false, u: false, align: "center" })
        }
      >
        <AlignCenter />
      </ToggleButton>
      <ToggleButton
        label="Align end"
        pressed={false}
        onPressedChange={() =>
          setFormat({ b: true, i: false, u: false, align: "end" })
        }
      >
        <AlignRight />
      </ToggleButton>
    </div>
  );
}
```

**Props** (`ToggleButton`)

| Prop               | Type                           | Default | Description                                                  |
| ------------------ | ------------------------------ | ------- | ------------------------------------------------------------ |
| `label`            | `string`                       |         | Tooltip and accessible name (the button shows only an icon). |
| `children`         | `ReactNode`                    |         | The icon to show.                                            |
| `pressed?`         | `boolean`                      |         | Controlled state.                                            |
| `defaultPressed?`  | `boolean`                      | `false` |                                                              |
| `onPressedChange?` | `((pressed: boolean) => void)` |         | Called with the new pressed state.                           |

### Inputs

#### Combo box

Dropdown with type-ahead for long lists. Combo boxes let people type to filter a long list, then pick one option. Use them when a Dropdown would have more than ~15 items, such as cities or branches.

**Use it for:** Long lists (15+): cities, branches, countries; When people know what they’re looking for and want to type it.

**Import:** `import { ComboBox } from "@scopesky/ui/fields";`

**Example**

```tsx
import { ComboBox } from "@scopesky/ui/fields";

<div className="w-full max-w-[320px]">
  <ComboBox
    label="Governorate"
    placeholder="Type or choose"
    options={[
      "Baghdad",
      "Basra",
      "Erbil",
      "Mosul",
      "Najaf",
      "Karbala",
      "Kirkuk",
      "Sulaymaniyah",
      "Duhok",
      "Ramadi",
      "Hillah",
      "Nasiriyah",
    ]}
    helper="Where the request will be handled."
  />
</div>;
```

**Props** (`ComboBox`)

| Prop             | Type                                | Default | Description                                                                  |
| ---------------- | ----------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `options`        | `readonly SelectOption[]`           |         | Choices to filter as the user types.                                         |
| `onInputChange?` | `((query: string) => void)`         |         | Called as the user types, for example to load options from a server.         |
| `filter?`        | `boolean`                           | `true`  | Set to false when you filter `options` yourself (for example on the server). |
| `label?`         | `ReactNode`                         |         | Visible label, also used as the accessible name.                             |
| `value?`         | `string \| null`                    |         | The current value (controlled).                                              |
| `defaultValue?`  | `string \| null`                    | `null`  | Starting value when you don't control it.                                    |
| `onValueChange?` | `((value: string \| null) => void)` |         | Called with the new value when the user changes it.                          |
| `name?`          | `string`                            |         | Adds a hidden input so the value is sent with a plain form submit.           |
| `placeholder?`   | `string`                            |         | Placeholder text.                                                            |
| `helper?`        | `ReactNode`                         |         | Helper text shown under the control.                                         |
| `invalid?`       | `ReactNode`                         |         | Error message. When set, the field shows the error state.                    |
| `disabled?`      | `boolean`                           |         | Prevents interaction and dims the control.                                   |
| `required?`      | `boolean`                           |         | Marks the field as required.                                                 |
| `hideLabel?`     | `boolean`                           |         | Hides the label visually but keeps it for screen readers.                    |
| `className?`     | `string`                            |         | Extra Tailwind classes, for example to set the size.                         |
| `id?`            | `string`                            |         |                                                                              |

#### Date picker

Pick a single date or a date range from a calendar. Date pickers let people type a date or pick one from a calendar. Use the range type for start and end dates. Press the month or the year in the calendar header to jump straight to another one. In RTL the calendar switches to Arabic month names.

**Use it for:** Dates close to today: appointments, bookings, deadlines; Ranges: report periods, leave requests.

**Import:** `import { DatePicker } from "@scopesky/ui/fields";`

**Example**

```tsx
import { DatePicker } from "@scopesky/ui/fields";

<div className="w-[260px]">
  <DatePicker label="Letter date" helper="Format: dd/mm/yyyy" />
</div>;
```

**Props** (`DatePicker`)

| Prop             | Type                             | Default    | Description                                               |
| ---------------- | -------------------------------- | ---------- | --------------------------------------------------------- |
| `label?`         | `ReactNode`                      |            | Visible label, also used as the accessible name.          |
| `helper?`        | `ReactNode`                      |            | Helper text shown under the control.                      |
| `invalid?`       | `ReactNode`                      |            | Error message. When set, the field shows the error state. |
| `value?`         | `Date \| null`                   |            | The current value (controlled).                           |
| `defaultValue?`  | `Date \| null`                   | `null`     | Starting value when you don't control it.                 |
| `onValueChange?` | `((date: Date \| null) => void)` |            | Called with the new value when the user changes it.       |
| `name?`          | `string`                         |            | Adds a hidden input with the date as yyyy-mm-dd.          |
| `placeholder?`   | `string`                         |            | Hint text shown while the field is empty.                 |
| `formatDate?`    | `((date: Date) => string)`       | `ddmmyyyy` | How the chosen date is shown. Defaults to dd/mm/yyyy.     |
| `min?`           | `Date`                           |            |                                                           |
| `max?`           | `Date`                           |            |                                                           |
| `disabled?`      | `boolean`                        |            | Prevents interaction and dims the control.                |
| `required?`      | `boolean`                        |            | Marks the field as required.                              |
| `hideLabel?`     | `boolean`                        |            | Hides the label visually but keeps it for screen readers. |
| `className?`     | `string`                         |            | Extra Tailwind classes, for example to set the size.      |
| `id?`            | `string`                         |            |                                                           |

#### File uploader

Upload documents with a button or drop zone. File uploaders collect documents such as ID scans and bills. Show each file with its status (uploading, complete, error) and state limits up front.

**Use it for:** Documents attached to an application or request.

**Import:** `import { FileUploader } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";
import { FileUploader } from "@scopesky/ui/fields";

<FileUploader
  title="File Upload"
  note="Recommended max. size: 10 MB, Accepted file types: .pdf, .jpg, .png, .docx, .xlsx"
  accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx"
  maxSize={10000000}
  name="documents"
  footer={
    <>
      <Button kind="tertiary" size="sm">
        Cancel
      </Button>
      <Button size="sm">Upload</Button>
    </>
  }
/>;
```

**Props** (`FileUploader`)

| Prop             | Type                              | Default | Description                                                                               |
| ---------------- | --------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| `title?`         | `ReactNode`                       |         | Heading above the drop zone.                                                              |
| `note?`          | `ReactNode`                       |         | Rules for the files, shown under the title.                                               |
| `accept?`        | `string`                          |         | Allowed types, like the native accept attribute: ".pdf,image/\*".                         |
| `maxSize?`       | `number`                          |         | Largest allowed file, in bytes.                                                           |
| `multiple?`      | `boolean`                         | `true`  |                                                                                           |
| `disabled?`      | `boolean`                         |         | Prevents interaction and dims the control.                                                |
| `name?`          | `string`                          |         | Sends the valid files with a plain form submit (multipart/form-data).                     |
| `value?`         | `UploadItem[]`                    |         | Listed files: { id, file, status, error?, progress? }. Update status as your upload runs. |
| `defaultValue?`  | `UploadItem[]`                    | empty   | Starting value when you don't control it.                                                 |
| `onValueChange?` | `((items: UploadItem[]) => void)` |         | Called with the new value when the user changes it.                                       |
| `onFilesAdded?`  | `((items: UploadItem[]) => void)` |         | Called with the files that passed the checks. Start your uploads here.                    |
| `onRemove?`      | `((item: UploadItem) => void)`    |         |                                                                                           |
| `footer?`        | `ReactNode`                       |         | Buttons at the foot of the card, such as Cancel and Upload.                               |
| `className?`     | `string`                          |         | Extra Tailwind classes, for example to set the size.                                      |

#### Fluid form

Compact form with labels inside the fields. Fluid forms place labels inside the fields and stack inputs with 1px dividers. Use them for dense, focused tasks such as sign-in or checkout, not long forms.

**Use it for:** Short, focused forms (2–5 fields); Layouts where vertical space matters.

**Import:** `import { FluidForm } from "@scopesky/ui/fields";`

**Example**

```tsx
import { FluidForm, FluidInput } from "@scopesky/ui/fields";

<FluidForm onSubmit={() => {}}>
  <FluidInput label="First name" />
  <FluidInput label="Last name" />
  <FluidInput wide type="email" dir="ltr" label="Work email" />
  <FluidInput type="tel" dir="ltr" label="Phone" />
  <FluidInput type="tel" dir="ltr" label="Extension" />
</FluidForm>;
```

**Props** (`FluidForm`)

| Prop         | Type        | Default | Description                                          |
| ------------ | ----------- | ------- | ---------------------------------------------------- |
| `children`   | `ReactNode` |         | Content shown inside the component.                  |
| `columns?`   | `2 \| 1`    | `2`     | Column definitions.                                  |
| `className?` | `string`    |         | Extra Tailwind classes, for example to set the size. |

#### Form group

Groups related fields under a legend. Form and FormGroup structure a form: FormGroup renders a fieldset with a legend, so related fields (contact details, address) are announced together. Stack controls the spacing.

**Use it for:** Any form with more than a few fields; Grouping related fields: contact, address, payment.

**Import:** `import { FormGroup } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";
import { FormGroup, TextInput } from "@scopesky/ui/fields";

<form
  className="w-full max-w-[480px] rounded-box border border-line bg-bg p-5"
  onSubmit={() => {}}
>
  <FormGroup legend="Sender details">
    <TextInput required label="Full name" placeholder="Ahmed Kareem" />
    <TextInput
      required
      label="Organisation"
      placeholder="Ministry of Interior"
    />
    <TextInput
      required
      type="email"
      dir="ltr"
      label="Email"
      placeholder="name@scopesky.iq"
    />
  </FormGroup>
  <div className="mt-[18px] flex justify-end gap-2">
    <Button kind="tertiary" size="md" type="reset">
      Clear
    </Button>
    <Button size="md" type="submit">
      Send
    </Button>
  </div>
</form>;
```

**Props** (`FormGroup`)

| Prop         | Type        | Default | Description                                          |
| ------------ | ----------- | ------- | ---------------------------------------------------- |
| `legend`     | `ReactNode` |         | Group label, rendered as the fieldset legend.        |
| `children`   | `ReactNode` |         | The fields in the group.                             |
| `helper?`    | `ReactNode` |         | Helper text shown under the control.                 |
| `className?` | `string`    |         | Extra Tailwind classes, for example to set the size. |

#### Input group

An input with icons, text, buttons or a toolbar attached. Adds content around an input or textarea: a search icon, a result count, prefixes like https://, a Copy button, or a toolbar under a message box. Addons can sit at the start, end, top or bottom.

**Use it for:** Search, URLs, codes to copy, chat composers.

**Import:** `import { InputGroup } from "@scopesky/ui/fields";`

**Example**

```tsx
import { InputGroup } from "@scopesky/ui/fields";

<div className="w-full max-w-[440px]">
  <p className="mb-2 text-sm font-medium text-heading">Website address</p>
  <InputGroup
    prefix="https://"
    suffix=".scopesky.iq"
    className="[direction:ltr]"
  >
    <input
      aria-label="Website address"
      placeholder="portal"
      className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink placeholder:text-placeholder focus:outline-none"
    />
  </InputGroup>
  <p className="mt-1.5 text-xs text-ink-3">Letters, numbers and dashes only.</p>
</div>;
```

**Props** (`InputGroup`)

| Prop         | Type        | Default | Description                                                    |
| ------------ | ----------- | ------- | -------------------------------------------------------------- |
| `children`   | `ReactNode` |         | The input element, for example <input className="…" />.        |
| `prefix?`    | `ReactNode` |         | Element or text attached before the input, such as a currency. |
| `suffix?`    | `ReactNode` |         | Element or text attached after the input, such as a unit.      |
| `className?` | `string`    |         | Extra Tailwind classes, for example to set the size.           |

#### Input OTP

One-time code entry, one digit per box. Enter a verification code sent by SMS or email. Digits move to the next box as you type, paste fills every box, and the code always reads left to right, also in Arabic.

**Use it for:** Sign-in and payment verification.

**Import:** `import { InputOTP } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Link } from "@scopesky/ui/button";
import { InputOTP } from "@scopesky/ui/fields";

<InputOTP
  label="Enter the code we sent to +964 770 ••• 4567"
  helper="Didn’t get it?"
  footer={
    <Link href="#" className="text-xs">
      Resend code
    </Link>
  }
/>;
```

**Props** (`InputOTP`)

| Prop             | Type                       | Default | Description                                               |
| ---------------- | -------------------------- | ------- | --------------------------------------------------------- |
| `length?`        | `number`                   | `6`     | Number of digit boxes.                                    |
| `label?`         | `ReactNode`                |         | Visible label, also used as the accessible name.          |
| `helper?`        | `ReactNode`                |         | Helper text shown under the control.                      |
| `invalid?`       | `ReactNode`                |         | Error message. When set, the field shows the error state. |
| `value?`         | `string`                   |         | The current value (controlled).                           |
| `defaultValue?`  | `string`                   | `""`    | Starting value when you don't control it.                 |
| `onValueChange?` | `((code: string) => void)` |         | Called with the new value when the user changes it.       |
| `onComplete?`    | `((code: string) => void)` |         | Called once every digit is filled in.                     |
| `name?`          | `string`                   |         | Adds a hidden input with the code.                        |
| `disabled?`      | `boolean`                  |         | Prevents interaction and dims the control.                |
| `masked?`        | `boolean`                  |         | Shows the digits as dots.                                 |
| `footer?`        | `ReactNode`                |         | Extra content under the boxes, such as a resend link.     |
| `className?`     | `string`                   |         | Extra Tailwind classes, for example to set the size.      |

#### Multiselect

Pick several options, optionally filterable. Multiselects let people pick several options from a list. The filterable version adds type-ahead. Selected items show as a count tag that clears all.

**Use it for:** Filters with several values (status, city, service); Forms where several options can apply.

**Import:** `import { MultiSelect } from "@scopesky/ui/fields";`

**Example**

```tsx
import { MultiSelect } from "@scopesky/ui/fields";

<div className="w-full max-w-[420px]">
  <MultiSelect
    label="Departments"
    placeholder="Choose departments"
    options={[
      { value: "archive", label: "Archive" },
      { value: "finance", label: "Finance" },
      { value: "legal", label: "Legal" },
      { value: "hr", label: "Human resources" },
      { value: "it", label: "IT" },
      { value: "procurement", label: "Procurement" },
      { value: "pr", label: "Public relations" },
      { value: "planning", label: "Planning" },
    ]}
    defaultValue={["finance", "legal"]}
    helper="Choose every department that should see this letter."
  />
</div>;
```

**Props** (`MultiSelect`)

| Prop             | Type                          | Default | Description                                                        |
| ---------------- | ----------------------------- | ------- | ------------------------------------------------------------------ |
| `options`        | `readonly SelectOption[]`     |         | Choices the user can tick.                                         |
| `label?`         | `ReactNode`                   |         | Visible label above the field, also the accessible name.           |
| `value?`         | `string[]`                    |         | The current value (controlled).                                    |
| `defaultValue?`  | `string[]`                    | empty   | Starting value when you don't control it.                          |
| `onValueChange?` | `((value: string[]) => void)` |         | Called with the new value when the user changes it.                |
| `name?`          | `string`                      |         | Adds a hidden input so the value is sent with a plain form submit. |
| `placeholder?`   | `string`                      |         | Hint text shown while the field is empty.                          |
| `helper?`        | `ReactNode`                   |         | Helper text shown under the control.                               |
| `invalid?`       | `ReactNode`                   |         | Error message. When set, the field shows the error state.          |
| `disabled?`      | `boolean`                     |         | Prevents interaction and dims the control.                         |
| `required?`      | `boolean`                     |         | Marks the field as required.                                       |
| `hideLabel?`     | `boolean`                     |         | Hides the label visually but keeps it for screen readers.          |
| `className?`     | `string`                      |         | Extra Tailwind classes, for example to set the size.               |
| `id?`            | `string`                      |         |                                                                    |

#### Number input

Numeric entry with stepper buttons and min/max limits. Number inputs collect a numeric value within a range. The stepper buttons help with small adjustments; typing still works.

**Use it for:** Quantities and counts within a known range.

**Import:** `import { NumberInput } from "@scopesky/ui/fields";`

**Example**

```tsx
import { NumberInput } from "@scopesky/ui/fields";

<div className="w-full max-w-[240px]">
  <NumberInput
    label="Number of copies"
    min={1}
    max={20}
    defaultValue={2}
    helper="Between 1 and 20."
  />
</div>;
```

**Props** (`NumberInput`)

| Prop             | Type                                | Default | Description                                               |
| ---------------- | ----------------------------------- | ------- | --------------------------------------------------------- |
| `label?`         | `ReactNode`                         |         | Visible label.                                            |
| `helper?`        | `ReactNode`                         |         | Helper text shown under the control.                      |
| `invalid?`       | `ReactNode`                         |         | Error message. When set, the field shows the error state. |
| `hideLabel?`     | `boolean`                           |         | Hides the label visually but keeps it for screen readers. |
| `min?`           | `number`                            |         | Minimum value.                                            |
| `max?`           | `number`                            |         | Maximum value.                                            |
| `step?`          | `number`                            | `1`     | Stepper increment.                                        |
| `value?`         | `number \| null`                    |         | null when the field is empty.                             |
| `defaultValue?`  | `number \| null`                    | `null`  | Starting number.                                          |
| `onValueChange?` | `((value: number \| null) => void)` |         | Called with the new value when the user changes it.       |

#### Password input

Masked field with a show / hide toggle. Password inputs mask what people type and include a button to reveal it. Pass Arabic labels for the toggle in RTL pages.

**Use it for:** Sign-in, sign-up and password change forms.

**Import:** `import { PasswordInput } from "@scopesky/ui/fields";`

**Example**

```tsx
import { PasswordInput } from "@scopesky/ui/fields";

<div className="w-full max-w-[360px]">
  <PasswordInput
    label="New password"
    size="md"
    autoComplete="new-password"
    showStrength
  />
</div>;
```

**Props** (`PasswordInput`)

| Prop            | Type                   | Default | Description                                                                  |
| --------------- | ---------------------- | ------- | ---------------------------------------------------------------------------- |
| `showStrength?` | `boolean`              |         | For new passwords: shows the rules being met and a four-step strength meter. |
| `size?`         | `'sm' \| 'md' \| 'lg'` |         | Height.                                                                      |
| `label?`        | `ReactNode`            |         | Visible label, also used as the accessible name.                             |
| `helper?`       | `ReactNode`            |         | Helper text shown under the control.                                         |
| `invalid?`      | `ReactNode`            |         | Error text. Shows the field in its error state.                              |
| `warn?`         | `ReactNode`            |         | Warning text.                                                                |
| `hideLabel?`    | `boolean`              |         | Hides the label visually but keeps it for screen readers.                    |
| `leading?`      | `ReactNode`            |         | Element shown before the text, such as an icon.                              |
| `showCount?`    | `boolean`              |         | With maxLength: shows a "12/60" counter beside the label.                    |

#### Questionnaire

Asks questions one at a time, with progress and navigation. A multi-step form for surveys and onboarding. Each item is a fieldset with single or multiple choices, a free-text answer, validation and Previous, Skip and Next.

**Use it for:** Surveys, onboarding and service questions.

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { ArrowLeft, ArrowRight } from "@scopesky/ui/icons";

export function Example() {
  const [survey, setSurvey] = useState({ i: 0, a: {} });

  return (
    <div className="w-full max-w-[500px] rounded-box border border-line bg-bg p-[22px]">
      <h3 className="mb-3 text-lg font-normal text-heading">
        How was the new portal?
      </h3>
      <div className="h-1.5 overflow-hidden rounded-full bg-layer-hover">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300 ease-standard"
          style={{ width: "0%" }}
        />
      </div>
      <p className="mt-1.5 text-xs text-ink-3">Question 1 of 4</p>
      <div className="min-h-[170px]" aria-live="polite">
        <h4 id="qz-h" className="mb-3 mt-4 text-base font-medium text-heading">
          How easy was it to find what you needed?
        </h4>
        <div role="group" aria-labelledby="qz-h" className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSurvey({ i: 0, a: { "0": "1" } })}
            className="h-11 flex-1 rounded-box border text-[15px] transition-all duration-[110ms] border-line-2 bg-bg text-ink hover:bg-hover"
          >
            1
          </button>
          <button
            type="button"
            onClick={() => setSurvey({ i: 0, a: { "0": "2" } })}
            className="h-11 flex-1 rounded-box border text-[15px] transition-all duration-[110ms] border-line-2 bg-bg text-ink hover:bg-hover"
          >
            2
          </button>
          <button
            type="button"
            onClick={() => setSurvey({ i: 0, a: { "0": "3" } })}
            className="h-11 flex-1 rounded-box border text-[15px] transition-all duration-[110ms] border-line-2 bg-bg text-ink hover:bg-hover"
          >
            3
          </button>
          <button
            type="button"
            onClick={() => setSurvey({ i: 0, a: { "0": "4" } })}
            className="h-11 flex-1 rounded-box border text-[15px] transition-all duration-[110ms] border-line-2 bg-bg text-ink hover:bg-hover"
          >
            4
          </button>
          <button
            type="button"
            onClick={() => setSurvey({ i: 0, a: { "0": "5" } })}
            className="h-11 flex-1 rounded-box border text-[15px] transition-all duration-[110ms] border-line-2 bg-bg text-ink hover:bg-hover"
          >
            5
          </button>
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-ink-3">
          <span>Very hard</span>
          <span>Very easy</span>
        </div>
      </div>
      <div className="mt-[18px] flex justify-between">
        <Button
          kind="ghost"
          size="md"
          disabled
          onClick={() => setSurvey({ i: -1, a: {} })}
        >
          <span className="inline-flex items-center gap-2">
            <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
            Back
          </span>
        </Button>
        <Button
          size="md"
          icon={<ArrowRight className="rtl:-scale-x-100" />}
          onClick={() => setSurvey({ i: 1, a: {} })}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
```

Not a single export: build it from the components shown in the example.

#### Search

Search field with clear button; expandable version. Search lets people find content by keyword. It includes a search icon and a clear button. Use it at the top of lists, tables and help centers. The expandable version starts as an icon and opens on click, for tight toolbars.

**Use it for:** Finding items in large lists, tables or help content.

**Import:** `import { Search } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Search } from "@scopesky/ui/fields";

<div className="w-full max-w-[360px]">
  <Search placeholder="Search cities" />
</div>;
```

**Props** (`Search`)

| Prop             | Type                        | Default | Description                                                     |
| ---------------- | --------------------------- | ------- | --------------------------------------------------------------- |
| `value?`         | `string`                    |         | The current value (controlled).                                 |
| `defaultValue?`  | `string`                    | `""`    | Starting value when you don't control it.                       |
| `onValueChange?` | `((value: string) => void)` |         | Called with the new value when the user changes it.             |
| `onSearch?`      | `((value: string) => void)` |         | Called when the user presses Enter.                             |
| `size?`          | `'sm' \| 'md' \| 'lg'`      | `"md"`  | Height.                                                         |
| `expandable?`    | `boolean`                   |         | Starts as an icon button and expands into a field when clicked. |

#### Slider

Pick a value in a range by dragging or typing. Sliders pick a number in a range, such as a speed or a budget. The paired number field lets people type an exact value.

**Use it for:** Approximate values in a known range: speed, budget, quantity.

**Import:** `import { Slider } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Slider } from "@scopesky/ui/fields";

<div className="w-full max-w-[440px]">
  <Slider label="Storage limit (GB)" step={5} defaultValue={40} />
</div>;
```

**Props** (`Slider`)

| Prop             | Type                        | Default | Description                                                     |
| ---------------- | --------------------------- | ------- | --------------------------------------------------------------- |
| `label`          | `string`                    |         | Visible label, also used as the accessible name.                |
| `min?`           | `number`                    | `0`     | Minimum.                                                        |
| `max?`           | `number`                    | `100`   | Maximum.                                                        |
| `step?`          | `number`                    | `1`     |                                                                 |
| `value?`         | `number`                    |         | The current value (controlled).                                 |
| `defaultValue?`  | `number`                    |         | Starting value.                                                 |
| `onValueChange?` | `((value: number) => void)` |         | Called with the new value when the user changes it.             |
| `name?`          | `string`                    |         | Form field name, so the value is sent with a plain form submit. |
| `unit?`          | `ReactNode`                 |         | Unit shown after the number, such as "%".                       |
| `disabled?`      | `boolean`                   |         | Prevents interaction and dims the control.                      |
| `className?`     | `string`                    |         | Extra Tailwind classes, for example to set the size.            |
| `id?`            | `string`                    |         |                                                                 |

#### Text area

Multi-line text entry with an optional character counter. Text areas collect longer answers such as messages, descriptions and feedback. Turn on the counter when there’s a limit.

**Use it for:** Messages, descriptions, comments, feedback.

**Import:** `import { TextArea } from "@scopesky/ui/fields";`

**Example**

```tsx
import { TextArea } from "@scopesky/ui/fields";

<div className="w-full max-w-[440px]">
  <TextArea
    label="Notes for the reviewer"
    placeholder="Add anything the reviewer should know"
    maxCount={280}
    helper="Visible to the reviewer only."
  />
</div>;
```

**Props** (`TextArea`)

| Prop         | Type        | Default | Description                                               |
| ------------ | ----------- | ------- | --------------------------------------------------------- |
| `label?`     | `ReactNode` |         | Visible label, also used as the accessible name.          |
| `helper?`    | `ReactNode` |         | Helper text shown under the control.                      |
| `invalid?`   | `ReactNode` |         | Shows the error state.                                    |
| `hideLabel?` | `boolean`   |         | Hides the label visually but keeps it for screen readers. |
| `maxCount?`  | `number`    |         | Shows a "12/300" counter and limits the length.           |

#### Text input

Single-line text entry: names, emails, phone numbers. Text inputs collect short, single-line answers. Pair every input with a label, and use helper text for format hints.

**Use it for:** Short free-text answers: name, email, phone, ID numbers; When the answer can’t be picked from a short list.

**Import:** `import { TextInput } from "@scopesky/ui/fields";`

**Example**

```tsx
import { TextInput } from "@scopesky/ui/fields";
import { Mail } from "@scopesky/ui/icons";

<div className="w-full max-w-[360px]">
  <TextInput
    label="Email address"
    placeholder="name@scopesky.iq"
    type="email"
    dir="ltr"
    leading={<Mail />}
    required
    maxLength={60}
    showCount
    helper="We’ll send the receipt here."
  />
</div>;
```

**Props** (`TextInput`)

| Prop         | Type                   | Default | Description                                               |
| ------------ | ---------------------- | ------- | --------------------------------------------------------- |
| `label?`     | `ReactNode`            |         | Visible label, also used as the accessible name.          |
| `helper?`    | `ReactNode`            |         | Helper text shown under the control.                      |
| `invalid?`   | `ReactNode`            |         | Error text. Shows the field in its error state.           |
| `warn?`      | `ReactNode`            |         | Warning text.                                             |
| `size?`      | `'sm' \| 'md' \| 'lg'` | `"md"`  | Height: 32 / 40 / 48px.                                   |
| `hideLabel?` | `boolean`              |         | Hides the label visually but keeps it for screen readers. |
| `trailing?`  | `ReactNode`            |         | Element shown after the text, such as a button.           |
| `leading?`   | `ReactNode`            |         | Element shown before the text, such as an icon.           |
| `showCount?` | `boolean`              |         | With maxLength: shows a "12/60" counter beside the label. |

#### Time picker

Time field with AM/PM and time zone. AM / PM.

**Use it for:** Appointment and booking times; Scheduling notifications or maintenance windows.

**Import:** `import { TimePicker } from "@scopesky/ui/fields";`

**Example**

```tsx
import { TimePicker } from "@scopesky/ui/fields";

<TimePicker label="Meeting time" defaultValue="09:30" helper="hh:mm" />;
```

**Props** (`TimePicker`)

| Prop                | Type                                | Default | Description                                                                        |
| ------------------- | ----------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `label?`            | `ReactNode`                         |         | Visible label, also used as the accessible name.                                   |
| `helper?`           | `ReactNode`                         |         | Helper text shown under the control.                                               |
| `value?`            | `string \| null`                    |         | 24-hour "HH:mm", or null.                                                          |
| `defaultValue?`     | `string \| null`                    | `null`  | Starting value when you don't control it.                                          |
| `onValueChange?`    | `((value: string \| null) => void)` |         | Called with the new value when the user changes it.                                |
| `hour12?`           | `boolean`                           | `true`  | Show hh:mm with AM / PM (default) or a 24-hour clock. The value is always 24-hour. |
| `name?`             | `string`                            |         | Adds a hidden input with the 24-hour value.                                        |
| `timeZones?`        | `readonly SelectOption[]`           |         | Shows a time-zone select when given.                                               |
| `timeZone?`         | `string`                            |         |                                                                                    |
| `defaultTimeZone?`  | `string`                            |         |                                                                                    |
| `onTimeZoneChange?` | `((timeZone: string) => void)`      |         |                                                                                    |
| `disabled?`         | `boolean`                           |         | Prevents interaction and dims the control.                                         |
| `required?`         | `boolean`                           |         | Marks the field as required.                                                       |
| `className?`        | `string`                            |         | Extra Tailwind classes, for example to set the size.                               |
| `id?`               | `string`                            |         |                                                                                    |

### Selection

#### Checkbox

Select zero, one or several options. Checkboxes let people turn options on or off independently. Group related checkboxes with a legend. A single checkbox works for consent (“I agree to the terms”).

**Use it for:** Multiple independent choices; A single opt-in such as accepting terms.

**Import:** `import { Checkbox } from "@scopesky/ui/fields";`

**Example**

```tsx
import { useState } from "react";
import { Checkbox } from "@scopesky/ui/fields";

const topics = [
  "New letters",
  "Replies to my letters",
  "Approvals waiting for me",
];

export function NotifyMe() {
  const [on, setOn] = useState<string[]>(["New letters"]);
  const all = on.length === topics.length;
  return (
    <fieldset className="m-0 grid gap-3 border-0 p-0">
      <legend className="mb-2.5 p-0 text-sm font-medium text-heading">
        Notify me about
      </legend>
      <Checkbox
        label="Select all"
        checked={all}
        indeterminate={on.length > 0 && !all}
        onCheckedChange={(c) => setOn(c ? topics : [])}
      />
      <div className="grid gap-3 ps-7">
        {topics.map((t) => (
          <Checkbox
            key={t}
            label={t}
            checked={on.includes(t)}
            onCheckedChange={(c) =>
              setOn((p) => (c ? [...p, t] : p.filter((x) => x !== t)))
            }
          />
        ))}
        <Checkbox label="Weekly summary" disabled />
      </div>
    </fieldset>
  );
}
```

**Props** (`Checkbox`)

| Prop               | Type                           | Default | Description                                               |
| ------------------ | ------------------------------ | ------- | --------------------------------------------------------- |
| `label`            | `ReactNode`                    |         | Visible label, also used as the accessible name.          |
| `checked?`         | `boolean`                      |         | Whether it is ticked (controlled).                        |
| `defaultChecked?`  | `boolean`                      | `false` | Starting state when you don't control it.                 |
| `onCheckedChange?` | `((checked: boolean) => void)` |         | Called with the new checked state.                        |
| `indeterminate?`   | `boolean`                      |         | Mixed state for “select all”.                             |
| `hideLabel?`       | `boolean`                      |         | Hides the label visually but keeps it for screen readers. |

#### Content switcher

Switch between views of the same content. Content switchers swap between alternate views of the same data, like Day / Week / Month on a usage chart. Unlike tabs, the content stays the same, only its presentation changes.

**Use it for:** Alternate views of the same content (list / grid, day / week).

**Import:** `import { ContentSwitcher } from "@scopesky/ui/fields";`

**Example**

```tsx
import { useState } from "react";
import { ContentSwitcher } from "@scopesky/ui/fields";
import { FileText } from "@scopesky/ui/icons";

export function Example() {
  const [view, setView] = useState("list");

  return (
    <div className="flex flex-col items-start">
      <ContentSwitcher
        label="View"
        options={[
          { value: "list", label: "List" },
          { value: "grid", label: "Grid" },
          { value: "chart", label: "Chart" },
        ]}
        value="list"
        onValueChange={setView}
      />
      <div
        role="tabpanel"
        className="mt-3.5 w-full max-w-[440px] animate-msg-in"
      >
        <ul className="m-0 list-none overflow-hidden rounded-box border border-line bg-bg p-0">
          <li className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink ">
            <FileText className="size-4 text-ink-2" />
            Annual report
          </li>
          <li className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink border-t border-line">
            <FileText className="size-4 text-ink-2" />
            Budget 2027
          </li>
          <li className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink border-t border-line">
            <FileText className="size-4 text-ink-2" />
            Staff list
          </li>
        </ul>
      </div>
    </div>
  );
}
```

**Props** (`ContentSwitcher`)

| Prop             | Type                        | Default | Description                                                                           |
| ---------------- | --------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `options`        | `readonly SelectOption[]`   |         | Labels of the segments.                                                               |
| `label`          | `string`                    |         | Accessible name of the switcher.                                                      |
| `value?`         | `string`                    |         | The selected segment.                                                                 |
| `defaultValue?`  | `string`                    |         | Starting value when you don't control it.                                             |
| `onValueChange?` | `((value: string) => void)` |         | Called with the new value when the user changes it.                                   |
| `size?`          | `'sm' \| 'md' \| 'lg'`      | `"md"`  | 28 / 34 / 42px tall.                                                                  |
| `fill?`          | `boolean`                   |         | Stretch the options to fill the width.                                                |
| `icons?`         | `Record<string, ReactNode>` |         | Icon per option value. With iconOnly the label becomes the tooltip / accessible name. |
| `iconOnly?`      | `boolean`                   |         |                                                                                       |
| `className?`     | `string`                    |         | Extra Tailwind classes, for example to set the size.                                  |

#### Dropdown

Pick one option from a styled list. Dropdowns let people choose one option from a list of 4–15 items. For forms that must work without JavaScript or on mobile-native pickers, use Select.

**Use it for:** Choosing one option from 4–15 items; Filters and settings where space is tight.

**Import:** `import { Dropdown } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Dropdown } from "@scopesky/ui/fields";

<div className="w-full max-w-[280px]">
  <Dropdown
    label="Priority"
    placeholder="Choose a priority"
    options={[
      { value: "low", label: "Low" },
      { value: "normal", label: "Normal" },
      { value: "high", label: "High" },
      { value: "urgent", label: "Urgent" },
    ]}
  />
</div>;
```

**Props** (`Dropdown`)

| Prop             | Type                                | Default | Description                                                        |
| ---------------- | ----------------------------------- | ------- | ------------------------------------------------------------------ |
| `options`        | `readonly SelectOption[]`           |         | The choices to show.                                               |
| `label?`         | `ReactNode`                         |         | Visible label above the field, also the accessible name.           |
| `value?`         | `string \| null`                    |         | The current value (controlled).                                    |
| `defaultValue?`  | `string \| null`                    | `null`  | Starting value when you don't control it.                          |
| `onValueChange?` | `((value: string \| null) => void)` |         | Called with the new value when the user changes it.                |
| `name?`          | `string`                            |         | Adds a hidden input so the value is sent with a plain form submit. |
| `placeholder?`   | `string`                            |         | Hint text shown while the field is empty.                          |
| `helper?`        | `ReactNode`                         |         | Helper text shown under the control.                               |
| `invalid?`       | `ReactNode`                         |         | Error message. When set, the field shows the error state.          |
| `disabled?`      | `boolean`                           |         | Prevents interaction and dims the control.                         |
| `required?`      | `boolean`                           |         | Marks the field as required.                                       |
| `hideLabel?`     | `boolean`                           |         | Hides the label visually but keeps it for screen readers.          |
| `className?`     | `string`                            |         | Extra Tailwind classes, for example to set the size.               |
| `id?`            | `string`                            |         |                                                                    |

#### Radio button

Pick exactly one option, with all choices visible. Radio buttons show every option at once and allow exactly one selection. Preselect the most common option when it’s safe to do so.

**Use it for:** 2–5 mutually exclusive options that people should compare.

**Import:** `import { RadioGroup } from "@scopesky/ui/fields";`

**Example**

```tsx
import { useState } from "react";
import { RadioGroup } from "@scopesky/ui/fields";

export function Example() {
  const [delivery, setDelivery] = useState("office");

  return (
    <RadioGroup
      legend="Delivery method"
      options={[
        { value: "office", label: "Collect from the office" },
        { value: "courier", label: "Courier to my address" },
        { value: "email", label: "Email a PDF copy" },
      ]}
      value="office"
      onValueChange={setDelivery}
    />
  );
}
```

**Props** (`RadioGroup`)

| Prop             | Type                         | Default      | Description                                                     |
| ---------------- | ---------------------------- | ------------ | --------------------------------------------------------------- |
| `legend`         | `ReactNode`                  |              | Group label, rendered as the fieldset legend.                   |
| `options`        | `readonly SelectOption[]`    |              | The choices to show.                                            |
| `value?`         | `string \| null`             |              | The selected option.                                            |
| `defaultValue?`  | `string \| null`             | `null`       | Starting value when you don't control it.                       |
| `onValueChange?` | `((value: string) => void)`  |              | Called with the new value when the user changes it.             |
| `name?`          | `string`                     |              | Form field name, so the value is sent with a plain form submit. |
| `required?`      | `boolean`                    |              | Marks the field as required.                                    |
| `disabled?`      | `boolean`                    |              | Prevents interaction and dims the control.                      |
| `orientation?`   | `'vertical' \| 'horizontal'` | `"vertical"` | Layout of the options.                                          |
| `className?`     | `string`                     |              | Extra Tailwind classes, for example to set the size.            |

#### Select

Native select for picking one option in forms. Select wraps the native <select> element. It works everywhere, opens the platform picker on phones and needs no JavaScript to submit with a form.

**Use it for:** Form fields with a known list of options; Mobile-heavy pages: phones show their native picker.

**Import:** `import { Select } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Select } from "@scopesky/ui/fields";

<div className="w-full max-w-[300px]">
  <Select
    label="Document type"
    placeholder="Choose a type"
    options={[
      "Incoming letter",
      "Outgoing letter",
      "Memo",
      "Contract",
      "Invoice",
      "Report",
    ]}
  />
</div>;
```

**Props** (`Select`)

| Prop             | Type                        | Default | Description                                                  |
| ---------------- | --------------------------- | ------- | ------------------------------------------------------------ |
| `options`        | `readonly SelectOption[]`   |         | The choices to show.                                         |
| `label?`         | `ReactNode`                 |         | Visible label, also used as the accessible name.             |
| `helper?`        | `ReactNode`                 |         | Helper text shown under the control.                         |
| `invalid?`       | `ReactNode`                 |         | Error message. When set, the field shows the error state.    |
| `hideLabel?`     | `boolean`                   |         | Hides the label visually but keeps it for screen readers.    |
| `placeholder?`   | `string`                    |         | Shown while nothing is chosen; the user can't pick it again. |
| `onValueChange?` | `((value: string) => void)` |         | Called with the new value when the user changes it.          |

#### Toggle

Switch a setting on or off, taking effect immediately. Toggles switch a single setting on or off and apply the change right away, like a light switch. If the change needs a Save button, use a Checkbox.

**Use it for:** Settings that apply instantly: notifications, dark mode, auto-renew.

**Import:** `import { Toggle } from "@scopesky/ui/fields";`

**Example**

```tsx
import { Toggle } from "@scopesky/ui/fields";

<div className="flex flex-wrap gap-2.5">
  <Toggle layout="chip" label="Needs a reply" onText="On" offText="Off" />
  <Toggle
    layout="chip"
    label="Urgent"
    defaultChecked
    onText="On"
    offText="Off"
  />
  <Toggle layout="chip" label="Important" onText="On" offText="Off" />
</div>;
```

**Props** (`Toggle`)

| Prop               | Type                              | Default     | Description                                                                                    |
| ------------------ | --------------------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `label`            | `ReactNode`                       |             | Visible label, also used as the accessible name.                                               |
| `layout?`          | `'inline' \| 'stacked' \| 'chip'` | `"stacked"` | stacked: label above. inline: label beside the switch. chip: inline inside a pill-shaped cell. |
| `checked?`         | `boolean`                         |             | Whether it is on (controlled).                                                                 |
| `defaultChecked?`  | `boolean`                         | `false`     | Starting state when you don't control it.                                                      |
| `onCheckedChange?` | `((checked: boolean) => void)`    |             | Called with the new checked state.                                                             |
| `onText?`          | `ReactNode`                       |             | Text shown next to the switch when on.                                                         |
| `offText?`         | `ReactNode`                       |             | Text shown next to the switch when off.                                                        |
| `size?`            | `'sm' \| 'md'`                    | `"md"`      | Switch size.                                                                                   |
| `disabled?`        | `boolean`                         |             | Disables the toggle.                                                                           |
| `hideLabel?`       | `boolean`                         |             | Hides the label visually but keeps it for screen readers.                                      |
| `name?`            | `string`                          |             | Sends `value` with the form while the switch is on, like a checkbox.                           |
| `value?`           | `string`                          | `"on"`      | The current value (controlled).                                                                |
| `className?`       | `string`                          |             | Extra Tailwind classes, for example to set the size.                                           |

### Feedback

#### AI label

Marks AI-generated content and explains it. A small “AI” button placed next to content that the ScopeSky assistant wrote or changed. Selecting it opens a popover that says what the AI did, which data it used and how sure it is, with actions to review or revert. Use the same label everywhere AI is involved so people learn to recognise it.

**Use it for:** Text, values or suggestions that AI wrote or changed; Fields the assistant filled in for the user.

**Import:** `import { AILabel } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { AILabel } from "@scopesky/ui/feedback";

<div className="w-full max-w-[460px] rounded-box border border-line bg-bg p-4">
  <div className="flex items-center justify-between gap-4">
    <b className="font-semibold text-heading">Smart summary</b>
    <AILabel title="Written by AI">
      <p className="text-[13px] text-ink-2">
        This summary was generated from the letter and its replies. Check it
        before acting on it.
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12.5px]">
        <dt className="text-ink-3">Model</dt>
        <dd>ScopeSky Assist</dd>
        <dt className="text-ink-3">Sources</dt>
        <dd>Letter + 3 replies</dd>
        <dt className="text-ink-3">Confidence</dt>
        <dd>High</dd>
      </dl>
    </AILabel>
  </div>
  <p className="mt-2.5 text-ink-2">
    The sender asks for the 2027 budget figures by 15 December. Finance has
    already replied with a draft; Legal still needs to approve the contract
    clause in section 4.
  </p>
</div>;
```

**Props** (`AILabel`)

| Prop       | Type                           | Default | Description                                          |
| ---------- | ------------------------------ | ------- | ---------------------------------------------------- |
| `children` | `ReactNode`                    |         | The explanation shown when the user opens it.        |
| `size?`    | `'sm' \| 'md' \| 'lg' \| 'xs'` | `"md"`  | 20 / 26 / 32px tall. "xs" is kept as an alias of sm. |
| `inline?`  | `boolean`                      |         | Plain violet text instead of the gradient pill.      |
| `title?`   | `ReactNode`                    |         | Heading text.                                        |
| `label?`   | `string`                       |         | Visible label, also used as the accessible name.     |

#### Definition tooltip

Explains a term inline. Definition tooltips explain jargon inline, such as “FTTH” or “static IP”, without sending people elsewhere.

**Use it for:** Technical terms and abbreviations in body text.

**Import:** `import { DefinitionTooltip } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { DefinitionTooltip } from "@scopesky/ui/feedback";

<p className="max-w-[440px] text-[15px] leading-[1.7] text-ink">
  Each archive box has a
  <DefinitionTooltip
    term="retention period"
    definition="How long a record must be kept before it can be destroyed."
  />
  printed on its label. Boxes past it go to review.
</p>;
```

**Props** (`DefinitionTooltip`)

| Prop         | Type        | Default | Description                                    |
| ------------ | ----------- | ------- | ---------------------------------------------- |
| `term`       | `ReactNode` |         | The underlined term that shows the definition. |
| `definition` | `ReactNode` |         | Explanation shown in the tooltip.              |

#### Empty

Tells people there is nothing here yet, and what to do next. An empty state with an icon, a title, one sentence and the next step. Use it for first use, cleared filters and no search results.

**Use it for:** First use, empty tables, no search results.

**Import:** `import { Empty } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";
import { Empty } from "@scopesky/ui/feedback";
import { Inbox, Plus } from "@scopesky/ui/icons";

<Empty
  icon={<Inbox />}
  title="No letters yet"
  body="Letters you archive will appear here. Start by archiving the first one."
  action={
    <Button size="md">
      <span className="inline-flex items-center gap-2">
        <Plus aria-hidden className="size-4" />
        Archive a letter
      </span>
    </Button>
  }
/>;
```

**Props** (`Empty`)

| Prop         | Type                   | Default     | Description                                          |
| ------------ | ---------------------- | ----------- | ---------------------------------------------------- |
| `title`      | `ReactNode`            |             | Heading text.                                        |
| `icon?`      | `ReactNode`            |             | Icon shown in the circle above the title.            |
| `body?`      | `ReactNode`            |             | Explains why it is empty and what to do next.        |
| `action?`    | `ReactNode`            |             | Button or link that helps the user get started.      |
| `tone?`      | `'default' \| 'error'` | `"default"` | "error" tints the picture red.                       |
| `className?` | `string`               |             | Extra Tailwind classes, for example to set the size. |

#### Loading

Spinner and inline loading states for short waits. Loading indicators show that something is happening. Use InlineLoading next to the button or field that started the action, and the spinner for page or section loads.

**Use it for:** InlineLoading: after submitting a form or saving a setting; Spinner: loading a section whose layout is unknown.

**Import:** `import { Loading } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { Loading } from "@scopesky/ui/feedback";

<Loading variant="luma" size="md" label="Loading your services…" showLabel />;
```

**Props** (`Loading`)

| Prop         | Type                                         | Default     | Description                                                         |
| ------------ | -------------------------------------------- | ----------- | ------------------------------------------------------------------- |
| `size?`      | `'sm' \| 'md' \| 'lg' \| 'small' \| 'large'` | `"large"`   | 'large' for page loads, 'small' inside controls.                    |
| `variant?`   | `'spinner' \| 'luma' \| 'dots'`              | `"spinner"` | Visual variant.                                                     |
| `label?`     | `string`                                     |             | Text announced to screen readers.                                   |
| `showLabel?` | `boolean`                                    |             | Shows the label under the loader instead of only to screen readers. |
| `className?` | `string`                                     |             | Extra Tailwind classes, for example to set the size.                |

#### Modal

A calm glass prompt that interrupts to confirm a decision. The card is glass over a softly blurred page, with an icon badge, a small close button and compact 36px buttons (`ModalButton`) at the bottom end. Keep them rare: every modal blocks the page. Danger modals confirm destructive actions; success modals confirm something is done.

**Use it for:** Confirming destructive or irreversible actions; Short, focused input that must happen before continuing.

**Import:** `import { Modal, ModalButton } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { TextArea, TextInput } from "@scopesky/ui/fields";
import { Modal } from "@scopesky/ui/feedback";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button size="md" onClick={() => setOpen(true)}>
        Open modal
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        onPrimaryClick={() => setOpen(false)}
        label="Archive"
        heading="New folder"
        primaryText="Create folder"
        secondaryText="Cancel"
      >
        <div className="grid gap-3.5">
          <TextInput label="Folder name" defaultValue="Contracts 2027" />
          <TextArea label="Description" placeholder="Optional" rows={3} />
        </div>
      </Modal>
    </>
  );
}
```

**Props** (`Modal`)

| Prop                | Type                      | Default | Description                                                                                        |
| ------------------- | ------------------------- | ------- | -------------------------------------------------------------------------------------------------- |
| `open`              | `boolean`                 |         | Controls visibility.                                                                               |
| `onOpenChange`      | `(open: boolean) => void` |         | Called with false when the user closes the modal (Escape, overlay, close or secondary button).     |
| `heading`           | `ReactNode`               |         | Title of the modal.                                                                                |
| `children`          | `ReactNode`               |         | Body content.                                                                                      |
| `label?`            | `ReactNode`               |         | Small label above the heading, such as the section name.                                           |
| `primaryText?`      | `ReactNode`               |         | Label of the main footer button.                                                                   |
| `secondaryText?`    | `ReactNode`               |         | Label of the secondary footer button. It closes the modal.                                         |
| `onPrimaryClick?`   | `(() => void)`            |         | Runs the main action. Close the modal yourself when it's done. Without it, the button just closes. |
| `onSecondaryClick?` | `(() => void)`            |         | Runs before the modal closes from the secondary button.                                            |
| `primaryDisabled?`  | `boolean`                 |         |                                                                                                    |
| `primaryLoading?`   | `boolean`                 |         | Shows a spinner on the primary button and disables both buttons.                                   |
| `formId?`           | `string`                  |         | Makes the primary button submit the form with this id.                                             |
| `danger?`           | `boolean`                 |         | Same as tone="danger": a red action and a red icon badge.                                          |
| `tone?`             | `'default' \| 'danger' \| 'success'` |  | Colours the icon badge (and the action, for danger).                                          |
| `icon?`             | `ReactNode \| false`      |         | The icon in the badge above the heading. Danger and success get one by default; false for none.   |
| `size?`             | `'sm' \| 'md' \| 'xs'`    | `"sm"`  | Width: 400 / 480 / 680px.                                                                          |
| `footer?`           | `ReactNode`               |         | Replace the footer, or pass null for none. Build custom footers from `ModalButton`.               |
| `inline?`           | `boolean`                 |         | Renders the card in place, without the overlay: for previews and docs.                            |
| `className?`        | `string`                  |         | Extra Tailwind classes, for example to set the size.                                               |

**`ModalButton`**: the smaller, quieter button for prompts. `kind`: `"primary" | "secondary" | "danger" | "ghost"` (default secondary); `size`: `"md"` (36px, default) or `"sm"` (32px); `loading` shows a spinner. Put the main action last.

#### Notification

Inline, toast and actionable status messages. Notifications tell people about system status: success, errors, warnings and information. Inline notifications sit in the page near the related content; toasts float briefly; actionable notifications offer a next step.

**Use it for:** Inline: form-level errors, page status, info related to nearby content; Toast: confirmation of a completed background action (“Settings saved”); Actionable: when there’s an obvious next step (“Update payment method”).

**Import:** `import { Notification } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { useState } from "react";
import { Link } from "@scopesky/ui/button";
import { Notification } from "@scopesky/ui/feedback";

export function Example() {
  const [shown, setShown] = useState(true);

  return (
    <div className="w-full max-w-[560px]">
      <Notification
        title="Scheduled maintenance"
        subtitle={
          <>
            The archive will be read-only on Friday from 10 pm.
            <Link href="#">View details</Link>
          </>
        }
        onClose={() => setShown(false)}
      />
    </div>
  );
}
```

**Props** (`Notification`)

| Prop           | Type                                          | Default    | Description                                                          |
| -------------- | --------------------------------------------- | ---------- | -------------------------------------------------------------------- |
| `title`        | `ReactNode`                                   |            | Short, bold message.                                                 |
| `kind?`        | `'info' \| 'error' \| 'success' \| 'warning'` | `"info"`   | Status type (icon and color).                                        |
| `subtitle?`    | `ReactNode`                                   |            | Supporting detail.                                                   |
| `children?`    | `ReactNode`                                   |            | Extra content under the subtitle.                                    |
| `variant?`     | `'inline' \| 'toast'`                         | `"inline"` | 'inline' sits in the page flow; 'toast' floats with a time stamp.    |
| `actionText?`  | `ReactNode`                                   |            | Label of an action button, such as "Try again". Shown with onAction. |
| `onAction?`    | `(() => void)`                                |            | Called when the user presses the action button.                      |
| `onClose?`     | `(() => void)`                                |            | Shows a close button and calls this when it is pressed.              |
| `timestamp?`   | `ReactNode`                                   |            | Toasts: when it happened.                                            |
| `lowContrast?` | `boolean`                                     | `true`     | Light background style. Use inside pages.                            |
| `className?`   | `string`                                      |            | Extra Tailwind classes, for example to set the size.                 |

#### Popover

Floating panel anchored to a trigger. Popover is the building block behind tooltips and toggletips. Use it for custom floating content such as a small settings panel. You control when it opens.

**Use it for:** Custom floating panels: settings, filters, previews.

**Import:** `import { Popover } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";
import { Toggle } from "@scopesky/ui/fields";
import { Popover } from "@scopesky/ui/feedback";
import { Settings } from "@scopesky/ui/icons";

<Popover
  label="Display settings"
  trigger={(props) => (
    <Button size="md" kind="tertiary" {...props}>
      <span className="inline-flex items-center gap-2">
        <Settings aria-hidden className="size-4" />
        Display settings
      </span>
    </Button>
  )}
>
  <p className="font-semibold text-heading">Display</p>
  <div className="mt-3 grid gap-3">
    <Toggle
      layout="inline"
      size="sm"
      label="Show row numbers"
      defaultChecked
      onText=""
      offText=""
      className="justify-between"
    />
    <Toggle
      layout="inline"
      size="sm"
      label="Compact rows"
      onText=""
      offText=""
      className="justify-between"
    />
    <Toggle
      layout="inline"
      size="sm"
      label="Highlight unread"
      defaultChecked
      onText=""
      offText=""
      className="justify-between"
    />
  </div>
</Popover>;
```

**Props** (`Popover`)

| Prop            | Type                                                                                                | Default   | Description                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------- |
| `trigger`       | `(props: { onClick: () => void; 'aria-expanded': boolean; 'aria-controls': string; }) => ReactNode` |           | Render function for the trigger. Spread the given props onto your button.          |
| `children`      | `ReactNode`                                                                                         |           | Content of the popover.                                                            |
| `label`         | `string`                                                                                            |           | Accessible name of the popover dialog.                                             |
| `align?`        | `'end' \| 'start'`                                                                                  | `"start"` | Position.                                                                          |
| `caret?`        | `boolean`                                                                                           | `true`    | Shows the pointer.                                                                 |
| `open?`         | `boolean`                                                                                           |           | Whether it is shown (controlled).                                                  |
| `defaultOpen?`  | `boolean`                                                                                           | `false`   | Starts open when you don't control it.                                             |
| `onOpenChange?` | `((open: boolean) => void)`                                                                         |           | Called with false when the user closes it (Escape, overlay click or close button). |
| `className?`    | `string`                                                                                            |           | Extra Tailwind classes, for example to set the size.                               |

#### Progress bar

Shows progress of uploads and long tasks. Progress bars show how far along a task is. Use a value when progress is known; leave it empty for an animated indeterminate bar.

**Use it for:** Uploads, downloads, imports and other tasks over ~2 seconds.

**Import:** `import { ProgressBar } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { ProgressBar } from "@scopesky/ui/feedback";

<ProgressBar label="Uploading archive" value={64} helper="64 of 100 files" />
<ProgressBar label="Upload failed" value={40} status="error" helper="The connection dropped. Try again." />
<ProgressBar label="Upload complete" value={100} status="finished" />
```

**Props** (`ProgressBar`)

| Prop         | Type                                       | Default    | Description                                                                   |
| ------------ | ------------------------------------------ | ---------- | ----------------------------------------------------------------------------- |
| `label`      | `string`                                   |            | What is in progress.                                                          |
| `value?`     | `number`                                   |            | Leave out for an indeterminate bar.                                           |
| `max?`       | `number`                                   | `100`      | Value that counts as complete.                                                |
| `helper?`    | `ReactNode`                                |            | Helper text shown under the control.                                          |
| `status?`    | `'error' \| 'active' \| 'finished'`        | `"active"` | Finished and error show an icon.                                              |
| `size?`      | `'sm' \| 'md' \| 'lg' \| 'big' \| 'small'` | `"md"`     | Bar height: 4 / 8 / 12px. "big" and "small" are kept as aliases of md and sm. |
| `showValue?` | `boolean`                                  | `true`     | Shows the percentage beside the label.                                        |
| `className?` | `string`                                   |            | Extra Tailwind classes, for example to set the size.                          |

#### Progress indicator

Steps of a multi-step process. Progress indicators show progress through a multi-step flow such as a subscription request. Completed steps show a check; the current step is highlighted.

**Use it for:** Multi-step forms with 3–6 steps.

**Import:** `import { ProgressIndicator } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { ProgressIndicator } from "@scopesky/ui/feedback";
import { ArrowLeft, ArrowRight } from "@scopesky/ui/icons";

export function Example() {
  const [step, setStep] = useState(1);

  return (
    <div className="flex w-full flex-col items-center gap-[22px]">
      <ProgressIndicator
        current={1}
        onStepClick={setStep}
        steps={[
          { label: "Choose plan", note: "Speed and data" },
          { label: "Your details", note: "Name and contact" },
          { label: "Documents", note: "Optional" },
          { label: "Review", note: "Confirm and submit" },
        ]}
      />
      <div className="flex gap-2">
        <Button kind="tertiary" size="md" onClick={() => setStep(0)}>
          <span className="inline-flex items-center gap-2">
            <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
            Back
          </span>
        </Button>
        <Button
          size="md"
          icon={<ArrowRight className="rtl:-scale-x-100" />}
          onClick={() => setStep(2)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
```

**Props** (`ProgressIndicator`)

| Prop           | Type                                                                                        | Default | Description                                          |
| -------------- | ------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------- |
| `steps`        | `readonly { label: ReactNode; note?: ReactNode; invalid?: boolean; disabled?: boolean; }[]` |         | Steps: { label, note?, invalid? }.                   |
| `current`      | `number`                                                                                    |         | Index of the current step, starting at 0.            |
| `vertical?`    | `boolean`                                                                                   |         | Vertical layout.                                     |
| `size?`        | `'sm' \| 'lg'`                                                                              | `"sm"`  | 24px or 32px circles.                                |
| `onStepClick?` | `((index: number) => void)`                                                                 |         | Lets people jump back to a finished step.            |
| `className?`   | `string`                                                                                    |         | Extra Tailwind classes, for example to set the size. |

#### Skeleton

Grey placeholders while content loads. Skeletons show the shape of content while it loads, so the page doesn’t jump when data arrives. Every main component has a skeleton version.

**Use it for:** First load of pages, cards and tables; Content whose layout is known in advance.

**Import:** `import { Skeleton } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { Skeleton } from "@scopesky/ui/feedback";

// Size and shape come from className.
<div className="grid w-full max-w-sm gap-3 rounded-box border border-line p-4">
  <Skeleton className="h-5 w-2/3" />
  <Skeleton className="h-4 w-full" />
  <Skeleton className="h-4 w-5/6" />
</div>;
```

**Props** (`Skeleton`)

| Prop         | Type     | Default | Description                                                                    |
| ------------ | -------- | ------- | ------------------------------------------------------------------------------ |
| `className?` | `string` |         | Tailwind classes for the placeholder's size and shape, for example "h-4 w-40". |

#### Toggletip

Click-to-open bubble with links and buttons. Toggletips open on click and stay open, so they can hold a link or a button. Use them instead of a Tooltip when the extra information is interactive.

**Use it for:** Extra information with a link or action; Definitions people may want to keep open while reading.

**Import:** `import { Toggletip } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { Toggletip } from "@scopesky/ui/feedback";

<div className="flex items-center gap-2 text-sm text-ink">
  <span className="font-medium">Retention class</span>
  <Toggletip label="More information">
    <p className="text-[13px]">
      Class A records are kept for 10 years, class B for 5 years, class C for 1
      year.
    </p>
    <a
      href="#"
      onClick={() => {}}
      className="mt-2.5 inline-block text-[13px] text-[#65c0e9] underline"
    >
      Read the retention schedule
    </a>
  </Toggletip>
</div>;
```

**Props** (`Toggletip`)

| Prop       | Type        | Default | Description                           |
| ---------- | ----------- | ------- | ------------------------------------- |
| `label`    | `string`    |         | Accessible name of the info button.   |
| `children` | `ReactNode` |         | Content shown when the user opens it. |

#### Tooltip

Short helper text on hover or focus. Tooltips show brief, supplementary text when a control is hovered or focused. Never hide information people need to complete a task inside a tooltip.

**Use it for:** Labels for icon-only controls; Short definitions of unfamiliar terms.

**Import:** `import { Tooltip } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";
import { Tooltip } from "@scopesky/ui/feedback";
import { Download, Grid3x3 } from "@scopesky/ui/icons";

<div className="flex gap-4">
  <Tooltip label="Download as PDF">
    <Button kind="ghost" iconOnly icon={<Download />}>
      Download as PDF
    </Button>
  </Tooltip>
  <Tooltip label="Download as Excel">
    <Button kind="ghost" iconOnly icon={<Grid3x3 />}>
      Download as Excel
    </Button>
  </Tooltip>
</div>;
```

**Props** (`Tooltip`)

| Prop         | Type                | Default | Description                                           |
| ------------ | ------------------- | ------- | ----------------------------------------------------- |
| `label`      | `ReactNode`         |         | Tooltip text (also the trigger’s accessible label).   |
| `children`   | `ReactNode`         |         | The element that shows the tooltip on hover or focus. |
| `side?`      | `'top' \| 'bottom'` | `"top"` | Whether the tooltip shows above or below.             |
| `className?` | `string`            |         | Extra Tailwind classes, for example to set the size.  |

### Navigation

#### Breadcrumb

Shows where a page sits in the site hierarchy. Breadcrumbs show the path to the current page and let people jump back up the hierarchy. Place them above the page title.

**Use it for:** Sites with 3+ levels of hierarchy.

**Import:** `import { Breadcrumb } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { Breadcrumb } from "@scopesky/ui/navigation";

<Breadcrumb
  maxItems={4}
  items={[
    { label: "Archive", href: "#" },
    { label: "2026", href: "#" },
    { label: "Incoming", href: "#" },
    { label: "Ministry of Finance", href: "#" },
    "Attachments",
  ]}
/>;
```

**Props** (`Breadcrumb`)

| Prop               | Type                        | Default | Description                                                                                    |
| ------------------ | --------------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `items`            | `readonly BreadcrumbItem[]` |         | Path from the top level to the current page: strings or { label, href?, onClick? }.            |
| `noTrailingSlash?` | `boolean`                   | `true`  | Removes the slash after the last item.                                                         |
| `maxItems?`        | `number`                    |         | When there are more items than this, the middle ones fold into a "…" button that expands them. |
| `size?`            | `'sm' \| 'md'`              | `"md"`  | Size of the component.                                                                         |
| `label?`           | `string`                    |         | Visible label, also used as the accessible name.                                               |
| `className?`       | `string`                    |         | Extra Tailwind classes, for example to set the size.                                           |

#### Command

A searchable list of commands and places. A fast, filterable menu. Type to narrow the list, move with the arrow keys and press Enter. Open it in a dialog with Ctrl + K to give power users a shortcut to everything.

**Use it for:** Global search, quick actions, switching accounts.

**Import:** `import { Command } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { Command } from "@scopesky/ui/navigation";
import {
  Download,
  Inbox,
  LogOut,
  Moon,
  Plus,
  Search,
  Settings,
  Users,
} from "@scopesky/ui/icons";

<div className="w-full max-w-[480px]">
  <Command
    groups={[
      {
        heading: "Suggestions",
        items: [
          { label: "Archive a new letter", icon: <Plus />, shortcut: "N" },
          { label: "Search letters", icon: <Search />, shortcut: "/" },
        ],
      },
      {
        heading: "Go to",
        items: [
          { label: "Incoming letters", icon: <Inbox />, shortcut: "G I" },
          { label: "Users", icon: <Users />, shortcut: "G U" },
          { label: "Settings", icon: <Settings />, shortcut: "G S" },
        ],
      },
      {
        heading: "Actions",
        items: [
          { label: "Switch theme", icon: <Moon /> },
          { label: "Export report", icon: <Download /> },
          { label: "Sign out", icon: <LogOut /> },
        ],
      },
    ]}
    placeholder="Type a command or search…"
    emptyText="No commands match."
  />
</div>;
```

**Props** (`Command`)

| Prop            | Type                                                             | Default | Description                                                                                  |
| --------------- | ---------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `groups`        | `readonly { heading: string; items: readonly CommandItem[]; }[]` |         | Groups of commands: { heading, items: { label, icon?, shortcut?, keywords?, onSelect? }[] }. |
| `onItemSelect?` | `((item: CommandItem) => void)`                                  |         | Called with the menu item the user chooses.                                                  |
| `placeholder?`  | `string`                                                         |         | Hint text shown while the field is empty.                                                    |
| `emptyText?`    | `ReactNode`                                                      |         |                                                                                              |
| `className?`    | `string`                                                         |         | Extra Tailwind classes, for example to set the size.                                         |

#### Context menu

A menu that opens on right-click or long-press. Shows actions for the thing under the pointer. Supports shortcuts, sub menus, checkbox and radio items, labels and separators. Always offer the same actions elsewhere too.

**Use it for:** Power-user shortcuts on rows, files and maps.

**Import:** `import { ContextMenuArea } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { ContextMenuArea } from "@scopesky/ui/navigation";
import { FileText } from "@scopesky/ui/icons";

<ContextMenuArea
  label="File actions"
  className="flex h-[200px] w-full max-w-[520px] select-none flex-col items-center justify-center gap-2 rounded-box border-[1.5px] border-dashed border-line-2 bg-bg p-4 text-center text-sm text-ink-2"
  items={[
    { label: "Open", shortcut: "Enter" },
    { label: "Open in new tab", shortcut: "Ctrl Enter" },
    { label: "Copy link", shortcut: "Ctrl C" },
    { label: "d1", divider: true },
    { label: "Rename", shortcut: "F2" },
    { label: "Move to…" },
    { label: "d2", divider: true },
    { label: "Delete", danger: true, shortcut: "Del" },
  ]}
>
  <FileText aria-hidden className="size-6" />
  <span>Right-click or long-press here</span>
</ContextMenuArea>;
```

**Props** (`ContextMenuArea`)

| Prop            | Type                         | Default | Description                                                       |
| --------------- | ---------------------------- | ------- | ----------------------------------------------------------------- |
| `items`         | `readonly MenuItem[]`        |         | Menu entries: { label, shortcut?, danger?, disabled?, divider? }. |
| `children`      | `ReactNode`                  |         | The area that opens the menu on right-click or Shift + F10.       |
| `onItemSelect?` | `((item: MenuItem) => void)` |         | Called with the menu item the user chooses.                       |
| `label?`        | `string`                     |         | Visible label, also used as the accessible name.                  |
| `className?`    | `string`                     |         | Extra Tailwind classes, for example to set the size.              |

#### Menubar

A horizontal bar of menus, like a desktop app. A persistent row of menus (File, Edit, View) for tool-like screens. Supports shortcuts, sub menus, checkbox and radio items.

**Use it for:** Editors and admin tools with many commands.

**Import:** `import { Menubar } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { Menubar } from "@scopesky/ui/navigation";

<Menubar
  label="Editor"
  menus={[
    {
      label: "File",
      items: [
        { label: "New letter", shortcut: "Ctrl N" },
        { label: "Open…", shortcut: "Ctrl O" },
        { label: "d", divider: true },
        { label: "Print", shortcut: "Ctrl P" },
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Undo", shortcut: "Ctrl Z" },
        { label: "Redo", shortcut: "Ctrl Y" },
        { label: "d", divider: true },
        { label: "Find", shortcut: "Ctrl F" },
      ],
    },
    {
      label: "View",
      items: [
        { label: "Row numbers" },
        { label: "Grid lines" },
        { label: "d", divider: true },
        { label: "Zoom in", shortcut: "Ctrl +" },
      ],
    },
    {
      label: "Help",
      items: [
        { label: "Keyboard shortcuts", shortcut: "?" },
        { label: "About" },
      ],
    },
  ]}
/>;
```

**Props** (`Menubar`)

| Prop            | Type                                                        | Default | Description                                          |
| --------------- | ----------------------------------------------------------- | ------- | ---------------------------------------------------- |
| `menus`         | `readonly { label: string; items: readonly MenuItem[]; }[]` |         | Top-level menus: { label, items }.                   |
| `onItemSelect?` | `((item: MenuItem, menu: string) => void)`                  |         | Called with the menu item the user chooses.          |
| `label?`        | `string`                                                    |         | Visible label, also used as the accessible name.     |
| `className?`    | `string`                                                    |         | Extra Tailwind classes, for example to set the size. |

#### Navigation menu

Top navigation with rich drop-down panels. A website header menu. Triggers open panels with featured content and links with descriptions. Plain links sit beside them.

**Use it for:** Public website headers.

**Import:** `import { NavigationMenu } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { NavigationMenu } from "@scopesky/ui/navigation";

<NavigationMenu
  label="Main"
  items={[
    {
      label: "Plans",
      links: [
        {
          title: "Home plans",
          body: "Fiber and wireless plans for every home.",
          href: "#",
        },
        {
          title: "Business plans",
          body: "Dedicated lines with a service agreement.",
          href: "#",
        },
        {
          title: "Compare plans",
          body: "Speeds, prices and data side by side.",
          href: "#",
        },
      ],
    },
    {
      label: "Support",
      links: [
        { title: "Help center", body: "Guides and answers.", href: "#" },
        {
          title: "Report an outage",
          body: "Tell us what stopped working.",
          href: "#",
        },
        {
          title: "Track a request",
          body: "See where your request is.",
          href: "#",
        },
        {
          title: "Contact us",
          body: "Call, chat or visit an office.",
          href: "#",
        },
      ],
    },
    { label: "Coverage map", href: "#" },
    { label: "Business", href: "#" },
  ]}
/>;
```

**Props** (`NavigationMenu`)

| Prop         | Type                            | Default | Description                                                                                             |
| ------------ | ------------------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `items`      | `readonly NavigationMenuItem[]` |         | Top-level entries: { label, href?, links? }. Entries with links open a panel of { title, body?, href }. |
| `label?`     | `string`                        |         | Visible label, also used as the accessible name.                                                        |
| `className?` | `string`                        |         | Extra Tailwind classes, for example to set the size.                                                    |

#### Pagination

Splits long lists and tables into pages. Pagination splits large data sets into pages and lets people change the page size. It usually sits directly under a data table.

**Use it for:** Tables and lists with more than one page of results.

**Import:** `import { Pagination } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { Pagination } from "@scopesky/ui/navigation";

<div className="w-full">
  <Pagination total={248} defaultPageSize={10} pageSizes={[10, 25, 50, 100]} />
</div>;
```

**Props** (`Pagination`)

| Prop                | Type                       | Default | Description                                          |
| ------------------- | -------------------------- | ------- | ---------------------------------------------------- |
| `total`             | `number`                   |         | Total number of items.                               |
| `page?`             | `number`                   |         | 1-based.                                             |
| `defaultPage?`      | `number`                   | `1`     |                                                      |
| `onPageChange?`     | `((page: number) => void)` |         |                                                      |
| `pageSize?`         | `number`                   |         |                                                      |
| `defaultPageSize?`  | `number`                   |         |                                                      |
| `onPageSizeChange?` | `((size: number) => void)` |         |                                                      |
| `pageSizes?`        | `readonly number[]`        | empty   | Choices for items per page.                          |
| `className?`        | `string`                   |         | Extra Tailwind classes, for example to set the size. |

#### Pagination nav

Numbered page links for results and articles. Pagination nav shows numbered pages, like search results or news listings. Use Pagination (with page size) for data tables instead.

**Use it for:** Search results, news and article listings.

**Import:** `import { PaginationNav } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { useState } from "react";
import { PaginationNav } from "@scopesky/ui/navigation";

export function Example() {
  const [page, setPage] = useState(1);

  return (
    <div className="flex flex-col items-center gap-4">
      <PaginationNav variant="dots" pages={6} page={1} onPageChange={setPage} />
      <p className="text-sm text-ink-2">Page 1 of 6</p>
    </div>
  );
}
```

**Props** (`PaginationNav`)

| Prop            | Type                       | Default     | Description                                             |
| --------------- | -------------------------- | ----------- | ------------------------------------------------------- |
| `pages`         | `number`                   |             | Total number of pages.                                  |
| `page?`         | `number`                   |             |                                                         |
| `defaultPage?`  | `number`                   | `1`         |                                                         |
| `onPageChange?` | `((page: number) => void)` |             |                                                         |
| `variant?`      | `'dots' \| 'numbers'`      | `"numbers"` | "dots" suits carousels and onboarding with a few pages. |
| `label?`        | `string`                   |             | Visible label, also used as the accessible name.        |
| `className?`    | `string`                   |             | Extra Tailwind classes, for example to set the size.    |

#### Tabs

Switch between related views on the same page. Tabs organize related content into views at the same level. Line tabs suit page sections; contained tabs suit panels and cards.

**Use it for:** 2–6 related views of the same subject; Content people switch between without losing context.

**Import:** `import { Tabs } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { Tag } from "@scopesky/ui/feedback";
import { Tabs } from "@scopesky/ui/navigation";

<div className="w-full max-w-[560px]">
  <Tabs
    label="Letter sections"
    tabs={[
      {
        label: <>Details</>,
        content:
          "Letter 2026/1184 from the Ministry of Finance, received 24 November.",
      },
      {
        label: (
          <>
            Attachments
            <Tag type="blue" size="sm">
              3
            </Tag>
          </>
        ),
        content:
          "3 files: the letter scan, the budget table and a signed annex.",
      },
      {
        label: <>Routing</>,
        content: "Sent to Finance and Legal for action.",
      },
      {
        label: <>History</>,
        content: "Created, routed, replied — 3 events.",
      },
    ]}
  />
</div>;
```

**Props** (`Tabs`)

| Prop             | Type                     | Default  | Description                                                            |
| ---------------- | ------------------------ | -------- | ---------------------------------------------------------------------- |
| `tabs`           | `readonly TabItem[]`     |          | Tabs: { id?, label, content, disabled? }.                              |
| `label`          | `string`                 |          | Accessible name of the tab list.                                       |
| `variant?`       | `'line' \| 'contained'`  | `"line"` | 'line' underlines the selected tab; 'contained' uses a filled segment. |
| `value?`         | `string`                 |          | Id of the open tab (a tab's id, or its index as text).                 |
| `defaultValue?`  | `string`                 |          | Starting value when you don't control it.                              |
| `onValueChange?` | `((id: string) => void)` |          | Called with the new value when the user changes it.                    |
| `className?`     | `string`                 |          | Extra Tailwind classes, for example to set the size.                   |

#### UI shell

Header, top nav and side nav for a portal. The UI shell is the frame of a product: a header with the product name, top navigation and global actions, plus an optional side navigation. This dashboard itself is built with it.

**Use it for:** Every ScopeSky portal and admin site; Side nav for apps with many sections; top nav for marketing sites with few.

**Import:** `import { UIShell } from "@scopesky/ui/navigation";`

**Example**

```tsx
import { UIShell, UIShellAction } from "@scopesky/ui/navigation";
import {
  Bell,
  House,
  Inbox,
  Layers,
  Search,
  Settings,
  Users,
} from "@scopesky/ui/icons";

<UIShell
  product="SCOPESKY DMS"
  homeHref="#"
  actions={
    <>
      <UIShellAction label="Search" icon={<Search />} />
      <UIShellAction label="Notifications" icon={<Bell />} />
    </>
  }
  defaultActiveItem="dashboard"
  navItems={[
    { id: "dashboard", label: "Dashboard", icon: <House /> },
    {
      id: "archive",
      label: "Archive",
      icon: <Inbox />,
      defaultOpen: true,
      children: [
        { id: "incoming", label: "Incoming" },
        { id: "outgoing", label: "Outgoing" },
        { id: "minutes", label: "Minutes" },
      ],
    },
    {
      id: "users",
      label: "Users",
      icon: <Users />,
      children: [
        { id: "all-users", label: "All users" },
        { id: "roles", label: "Roles" },
      ],
    },
    { id: "values", label: "Values", icon: <Layers /> },
    { id: "settings", label: "Settings", icon: <Settings /> },
  ]}
>
  <h4 className="mb-1.5 text-xl font-normal text-heading">Dashboard</h4>
  <p className="text-ink-2">Choose an item in the side menu.</p>
</UIShell>;
```

**Props** (`UIShell`)

| Prop                  | Type                                             | Default      | Description                                          |
| --------------------- | ------------------------------------------------ | ------------ | ---------------------------------------------------- |
| `product?`            | `ReactNode`                                      | `"ScopeSky"` | Product name shown in bold in the header.            |
| `portal?`             | `ReactNode`                                      |              | Portal or section name shown after the product.      |
| `homeHref?`           | `string`                                         | `"/"`        | Where the product name links to.                     |
| `headerLinks?`        | `readonly { label: ReactNode; href: string; }[]` |              |                                                      |
| `actions?`            | `ReactNode`                                      |              | Header buttons, for example <UIShellAction>.         |
| `navItems?`           | `readonly UIShellNavItem[]`                      |              | Side navigation entries: { id?, label, href? }.      |
| `activeItem?`         | `string`                                         |              | Id of the current side-nav item.                     |
| `defaultActiveItem?`  | `string`                                         |              |                                                      |
| `onActiveItemChange?` | `((id: string) => void)`                         |              |                                                      |
| `navOpen?`            | `boolean`                                        |              | false collapses the side menu to an icon rail.       |
| `defaultNavOpen?`     | `boolean`                                        | `true`       |                                                      |
| `onNavOpenChange?`    | `((open: boolean) => void)`                      |              |                                                      |
| `hideHeader?`         | `boolean`                                        |              | Hide the top bar.                                    |
| `children?`           | `ReactNode`                                      |              | The page content.                                    |
| `className?`          | `string`                                         |              | Extra Tailwind classes, for example to set the size. |

### Data display

#### Accordion

Expandable sections for FAQs and long content. Accordions stack collapsible sections so people can scan headings and open only what they need. Ideal for FAQs and help content.

**Use it for:** FAQs, help articles, optional detail.

**Import:** `import { Accordion } from "@scopesky/ui/data";`

**Example**

```tsx
import { Accordion } from "@scopesky/ui/data";

<Accordion
  items={[
    {
      title: "What can I archive?",
      body: "Incoming and outgoing letters, minutes, contracts and any scanned document with a reference number.",
    },
    {
      title: "Who can see an archived letter?",
      body: "The departments it was routed to, plus the archive team. Access can be changed in the letter’s Access tab.",
    },
    {
      title: "How long are letters kept?",
      body: "It depends on the retention class: A is 10 years, B is 5 years, C is 1 year.",
    },
    {
      title: "Can I undo a deletion?",
      body: "Yes, for 30 days from the recycle bin.",
    },
  ]}
  defaultValue={["0"]}
/>;
```

**Props** (`Accordion`)

| Prop             | Type                        | Default | Description                                                      |
| ---------------- | --------------------------- | ------- | ---------------------------------------------------------------- |
| `items`          | `readonly AccordionItem[]`  |         | Sections: { id?, title, body, disabled? }.                       |
| `value?`         | `string[]`                  |         | Ids of the open sections (an item's id, or its index as text).   |
| `defaultValue?`  | `string[]`                  | empty   | Starting value when you don't control it.                        |
| `onValueChange?` | `((ids: string[]) => void)` |         | Called with the new value when the user changes it.              |
| `multiple?`      | `boolean`                   | `true`  | Allow more than one open item. Defaults to true.                 |
| `align?`         | `'end' \| 'start'`          | `"end"` | Chevron position.                                                |
| `size?`          | `'sm' \| 'md' \| 'lg'`      | `"md"`  | Header height.                                                   |
| `flush?`         | `boolean`                   |         | Removes the side padding so it lines up with the text around it. |
| `headingLevel?`  | `2 \| 6 \| 3 \| 4 \| 5`     | `4`     |                                                                  |
| `className?`     | `string`                    |         | Extra Tailwind classes, for example to set the size.             |

#### Attachment

Shows a file or image with its name, details and upload state. Displays an attached file with media, name, metadata and actions. It has idle, uploading, processing, error and done states, in three sizes, horizontal or vertical. Group several in an AttachmentGroup.

**Use it for:** Files in chat, tickets and upload lists.

**Import:** `import { Attachment } from "@scopesky/ui/data";`

**Example**

```tsx
import { useState } from "react";
import { Attachment } from "@scopesky/ui/data";

export function Example() {
  const [files, setFiles] = useState([
    ["Letter_1184.pdf", "1.2 MB"],
    ["Budget_2027.xlsx", "340 KB"],
    ["Scan_0042.jpg", "820 KB"],
  ]);

  return (
    <div className="flex flex-wrap justify-center gap-2.5">
      <Attachment
        name="Letter_1184.pdf"
        meta="1.2 MB"
        onDownload={() => {}}
        onRemove={() =>
          setFiles([
            ["Budget_2027.xlsx", "340 KB"],
            ["Scan_0042.jpg", "820 KB"],
          ])
        }
      />
      <Attachment
        name="Budget_2027.xlsx"
        meta="340 KB"
        onDownload={() => {}}
        onRemove={() =>
          setFiles([
            ["Letter_1184.pdf", "1.2 MB"],
            ["Scan_0042.jpg", "820 KB"],
          ])
        }
      />
      <Attachment
        name="Scan_0042.jpg"
        meta="820 KB"
        onDownload={() => {}}
        onRemove={() =>
          setFiles([
            ["Letter_1184.pdf", "1.2 MB"],
            ["Budget_2027.xlsx", "340 KB"],
          ])
        }
      />
    </div>
  );
}
```

**Props** (`Attachment`)

| Prop          | Type                | Default  | Description                                               |
| ------------- | ------------------- | -------- | --------------------------------------------------------- |
| `name`        | `string`            |          | File name.                                                |
| `meta?`       | `ReactNode`         |          | Size or type, shown under the name.                       |
| `kind?`       | `'file' \| 'image'` |          | 'image' shows an image thumbnail; 'file' a document icon. |
| `progress?`   | `number`            |          | Upload progress from 0 to 100. Hidden when done.          |
| `onRemove?`   | `(() => void)`      |          | Shows a remove button.                                    |
| `onDownload?` | `(() => void)`      |          | Shows a download button.                                  |
| `layout?`     | `'chip' \| 'card'`  | `"card"` | card: badge, name and size. chip: a small pill.           |
| `className?`  | `string`            |          | Extra Tailwind classes, for example to set the size.      |

#### Avatar

An image or initials that stand for a person or team. Shows a profile image, or initials when there is no image. Sizes run from 24 to 48. A status dot can show presence, and AvatarGroup stacks people with a count for the rest.

**Use it for:** People in tables, comments, chat and menus.

**Import:** `import { Avatar } from "@scopesky/ui/data";`

**Example**

```tsx
import { Avatar, AvatarGroup } from "@scopesky/ui/data";

<div className="flex flex-wrap items-center justify-center gap-6">
  <Avatar name="Ahmed Kareem" initials="AK" status="online" />
  <AvatarGroup
    names={[
      "Ahmed Kareem",
      "Sara Ali",
      "Omar Hassan",
      "Noor Jaber",
      "Huda Saleh",
      "Yusuf Nouri",
      "Layla Abbas",
      "Mustafa Adel",
      "Zainab Kadhim",
    ]}
    max={4}
  />
</div>;
```

**Props** (`Avatar`)

| Prop         | Type                                        | Default    | Description                                                   |
| ------------ | ------------------------------------------- | ---------- | ------------------------------------------------------------- |
| `name`       | `string`                                    |            | Person's name. Used for the initials and the accessible name. |
| `initials?`  | `string`                                    |            | Defaults to the first letters of the first two words.         |
| `size?`      | `'sm' \| 'md' \| 'lg'`                      | `"md"`     | 28, 36 or 48 px.                                              |
| `status?`    | `'online' \| 'away' \| 'busy' \| 'offline'` |            | Presence dot in the corner.                                   |
| `shape?`     | `'circle' \| 'square'`                      | `"circle"` |                                                               |
| `src?`       | `string`                                    |            | Photo URL. Initials show when missing.                        |
| `className?` | `string`                                    |            | Extra Tailwind classes, for example to set the size.          |

#### Carousel

Shows a row of cards one view at a time. A slider built on Embla. Swipe or use the previous and next buttons to move between items. Dots show the position. Works horizontally or vertically and flips in right-to-left.

**Use it for:** Plans, offers and featured content.

**Import:** `import { Carousel } from "@scopesky/ui/data";`

**Example**

```tsx
import { Carousel } from "@scopesky/ui/data";

<Carousel
  label="Announcements"
  slides={[
    {
      title: "New archive rules",
      body: "Letters older than five years move to cold storage.",
    },
    {
      title: "Scanning service",
      body: "Send paper letters to the registry for scanning.",
    },
    {
      title: "Holiday hours",
      body: "The registry closes at 1 pm on Thursday.",
    },
  ]}
/>;
```

**Props** (`Carousel`)

| Prop             | Type                                                                      | Default | Description                                          |
| ---------------- | ------------------------------------------------------------------------- | ------- | ---------------------------------------------------- |
| `slides`         | `readonly { title: ReactNode; body?: ReactNode; background?: string; }[]` |         | Slides: { title, body? }.                            |
| `label?`         | `string`                                                                  |         | Visible label, also used as the accessible name.     |
| `index?`         | `number`                                                                  |         |                                                      |
| `defaultIndex?`  | `number`                                                                  | `0`     |                                                      |
| `onIndexChange?` | `((index: number) => void)`                                               |         |                                                      |
| `perView?`       | `number`                                                                  | `1`     | Slides visible at once.                              |
| `className?`     | `string`                                                                  |         | Extra Tailwind classes, for example to set the size. |

#### Chart

Line, donut, bar, scatter and correlation charts in glass cards. Hand-built SVG, no chart library. Series take the five chart colours (`--chart-1` … `--chart-5`: Sky Blue, Coral, Green, Violet, Amber) in a fixed order, with their own steps in dark mode. Every chart has a hover state, arrow-key navigation and a table of its numbers: hidden for screen readers, or on screen with `tableToggle`.

**Use it for:** Trends (`LineChart`), parts of a whole (`DonutChart`), comparisons (`BarChart`), ranked lists (`BarList`), two measures (`ScatterChart`) and many measures (`CorrelationMatrix`).

**Import:** `import { LineChart, DonutChart, BarChart, BarList, ScatterChart, CorrelationMatrix } from "@scopesky/ui/charts";` (also exported from `@scopesky/ui/data`)

**Example**

```tsx
import { LineChart, BarChart, ChartToggle } from "@scopesky/ui/charts";

<LineChart
  title="Network traffic"
  description="Terabytes per month, last 12 months"
  data={rows} // [{ month: "Dec", downloads: 760, uploads: 205 }, …]
  xKey="month"
  series={[
    { key: "downloads", label: "Downloads" },
    { key: "uploads", label: "Uploads" },
  ]}
  valueFormatter={(n) => `${n.toLocaleString()} TB`}
  actions={<ChartToggle label="Period" value={range} onValueChange={setRange} options={[{ value: "6", label: "6M" }, { value: "12", label: "12M" }]} />}
/>;

<BarChart
  title="New business by governorate"
  tableToggle
  showChange // tooltip: "+22% on 2025"
  data={[{ name: "Baghdad", y2026: 512, y2025: 420 }, …]}
  categoryKey="name"
  series={[{ key: "y2026", label: "2026" }, { key: "y2025", label: "2025" }]}
/>;
```

Every chart takes `title`, `description?`, `actions?` (controls at the top end), `footer?` (a one-line takeaway), `tableToggle?` and `className?`. `ChartCard`, `ChartLegend` and `ChartToggle` are exported for custom figures, and `chartColors`, `divergingColors` and `chartPalette` (hex values) for your own marks. `BarChart`'s old `label` prop still works as an alias of `title`.

| Component           | Key props                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `LineChart`         | `data`, `xKey`, `series`, `area` (wash under the first series), `endLabels`, `defaultActiveIndex`, `valueFormatter`      |
| `DonutChart`        | `data`, `nameKey`, `valueKey`, `colors?`, `centerValue?`, `centerLabel?`, `size?`                                        |
| `BarChart`          | `data`, `categoryKey`, `series`, `showChange?`, `defaultActiveIndex?`                                                    |
| `BarList`           | `data`, `nameKey`, `valueKey`, `color?`, `sort?`                                                                         |
| `ScatterChart`      | `data`, `xKey`, `yKey`, `groupKey?` + `groups?`, `trendLine?`, `showCorrelation?`, `xLabel?`, `yLabel?`, `x/yDomain?`    |
| `CorrelationMatrix` | `labels`, `values` (n×n r values; the lower triangle is drawn)                                                           |

#### Code snippet

Monospace code with a copy button. Code snippets show commands and code with one-click copy. Single-line for commands, multi- line for blocks (with expand), inline for code inside a sentence.

**Use it for:** Install commands, API keys, configuration, code samples.

**Import:** `import { CodeSnippet } from "@scopesky/ui/data";`

**Example**

```tsx
import { CodeSnippet } from "@scopesky/ui/data";

const usage = `import { Button } from "@scopesky/ui/button";

export function Save() {
  return <Button>Save changes</Button>;
}`;

<CodeSnippet type="single" code="npm i @scopesky/ui" />
<CodeSnippet type="multi" code={usage} />
```

**Props** (`CodeSnippet`)

| Prop         | Type                              | Default   | Description                                          |
| ------------ | --------------------------------- | --------- | ---------------------------------------------------- |
| `code`       | `string`                          |           | The code to show and copy.                           |
| `type?`      | `'inline' \| 'single' \| 'multi'` | `"multi"` | Layout.                                              |
| `wrap?`      | `boolean`                         |           |                                                      |
| `className?` | `string`                          |           | Extra Tailwind classes, for example to set the size. |

#### Contained list

Titled list of simple items with actions. Contained lists group simple items under a label, such as recent requests in a side panel. Items can be clickable and the list can have an action in its header.

**Use it for:** Short lists in panels: recent items, attachments, team members.

**Import:** `import { ContainedList } from "@scopesky/ui/data";`

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { ContainedList } from "@scopesky/ui/data";
import { Folder, Plus } from "@scopesky/ui/icons";

export function Recipients() {
  const [recipients, setRecipients] = useState([
    "Finance",
    "Legal",
    "Human resources",
    "IT",
  ]);
  return (
    <ContainedList
      label="Recipients"
      items={recipients}
      icon={<Folder />}
      searchable
      // Plain string items use the string itself as the id.
      onRemove={(id) => setRecipients((p) => p.filter((r) => r !== id))}
      emptyText="No recipients. Add a department."
      action={
        <Button
          kind="ghost"
          size="sm"
          onClick={() => setRecipients((p) => ["Planning", ...p])}
        >
          <span className="inline-flex items-center gap-1.5">
            <Plus className="size-4" /> Add
          </span>
        </Button>
      }
    />
  );
}
```

**Props** (`ContainedList`)

| Prop          | Type                           | Default | Description                                                              |
| ------------- | ------------------------------ | ------- | ------------------------------------------------------------------------ |
| `label`       | `ReactNode`                    |         | List title.                                                              |
| `items`       | `readonly ContainedListItem[]` |         | Entries in the list.                                                     |
| `action?`     | `ReactNode`                    |         | Element in the list header, such as an Add button.                       |
| `onRemove?`   | `((id: string) => void)`       |         | Shows a remove button on each row. Remove the item from `items` in here. |
| `emptyText?`  | `ReactNode`                    |         |                                                                          |
| `icon?`       | `ReactNode`                    |         | Icon shown before every row that has none of its own.                    |
| `searchable?` | `boolean`                      |         | Adds a search button to the header that filters the rows.                |
| `disclosed?`  | `boolean`                      |         | No border or background: the list sits straight on the page.             |
| `className?`  | `string`                       |         | Extra Tailwind classes, for example to set the size.                     |

#### Data table

Sortable, filterable, selectable tables of records. Data tables display records in rows and columns. Add a toolbar for search and actions, sorting for comparison, and selection for batch actions. Pair with Pagination for large data sets.

**Use it for:** Records people scan, compare, sort or act on; Admin and back-office screens.

**Import:** `import { DataTable } from "@scopesky/ui/data";`

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { DataTable, type DataTableColumn } from "@scopesky/ui/data";
import { Tag } from "@scopesky/ui/feedback";
import { Download, Plus } from "@scopesky/ui/icons";

type Letter = {
  id: string;
  ref: string;
  subject: string;
  date: string;
  urgent: boolean;
};

const columns: DataTableColumn<Letter>[] = [
  { key: "ref", header: "Ref no." },
  { key: "subject", header: "Subject" },
  { key: "date", header: "Date" },
  {
    key: "urgent",
    header: "Type",
    value: (r) => (r.urgent ? "Urgent" : "Normal"),
    cell: (r) => (
      <Tag type={r.urgent ? "red" : "gray"} size="sm">
        {r.urgent ? "Urgent" : "Normal"}
      </Tag>
    ),
  },
];

export function LettersTable({
  letters,
  onExport,
}: {
  letters: Letter[];
  onExport: (rows: Letter[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      title="Incoming letters"
      description="All letters received this month"
      label="Incoming letters"
      columns={columns}
      data={letters}
      getRowId={(r) => r.id}
      selectable
      selectedIds={selected}
      onSelectionChange={setSelected}
      // Plain <button>s here get the toolbar styling.
      batchActions={(rows, clear) => (
        <button
          type="button"
          onClick={() => {
            onExport(rows);
            clear();
          }}
        >
          <Download className="size-4" /> Export
        </button>
      )}
      toolbar={
        <Button size="md">
          <span className="inline-flex items-center gap-2">
            <Plus className="size-4" /> Archive a letter
          </span>
        </Button>
      }
      filterPlaceholder="Search letters"
      pageSize={10}
      itemNoun="letters"
      zebra
    />
  );
}

// Server-side data: pass manual, then fetch on onFilterChange / onSortChange and show loading meanwhile.
```

**Props** (`DataTable`)

| Prop                  | Type                                                         | Default  | Description                                                                                          |
| --------------------- | ------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------- |
| `columns`             | `readonly DataTableColumn<T>[]`                              |          | Columns: { key, header, value?, cell?, sortable?, align? }. value is what sorting and filtering use. |
| `data`                | `readonly T[]`                                               |          | Rows of any shape.                                                                                   |
| `getRowId?`           | `((row: T, index: number) => string)`                        |          | A stable id per row. Defaults to row.id, then the row's index.                                       |
| `title?`              | `ReactNode`                                                  |          | Title above the table.                                                                               |
| `description?`        | `ReactNode`                                                  |          | Supporting text under the title.                                                                     |
| `label?`              | `string`                                                     |          | Accessible name when there is no title.                                                              |
| `selectable?`         | `boolean`                                                    | `false`  | Adds row checkboxes and a batch action bar.                                                          |
| `selectedIds?`        | `string[]`                                                   |          |                                                                                                      |
| `defaultSelectedIds?` | `string[]`                                                   | empty    |                                                                                                      |
| `onSelectionChange?`  | `((ids: string[]) => void)`                                  |          |                                                                                                      |
| `batchActions?`       | `((selected: T[], clearSelection: () => void) => ReactNode)` |          | Buttons shown while rows are selected. Gets the selected rows and a clear function.                  |
| `filterable?`         | `boolean`                                                    | `true`   | Shows the filter box. Defaults to true.                                                              |
| `filter?`             | `string`                                                     |          |                                                                                                      |
| `defaultFilter?`      | `string`                                                     | `""`     |                                                                                                      |
| `onFilterChange?`     | `((filter: string) => void)`                                 |          |                                                                                                      |
| `filterPlaceholder?`  | `string`                                                     |          |                                                                                                      |
| `sort?`               | `SortState`                                                  |          |                                                                                                      |
| `defaultSort?`        | `SortState`                                                  | `null`   |                                                                                                      |
| `onSortChange?`       | `((sort: SortState) => void)`                                |          |                                                                                                      |
| `manual?`             | `boolean`                                                    | `false`  | Shows data as given and only reports filter / sort changes, for server-side tables.                  |
| `toolbar?`            | `ReactNode`                                                  |          | Extra controls at the end of the toolbar, such as an Export or Add button.                           |
| `loading?`            | `boolean`                                                    | `false`  | Shows placeholder rows.                                                                              |
| `emptyState?`         | `ReactNode`                                                  |          | Shown when there are no rows and no filter is set.                                                   |
| `onRowClick?`         | `((row: T) => void)`                                         |          |                                                                                                      |
| `pageSize?`           | `number`                                                     |          | Splits the rows into pages of this size, with a footer to move between them.                         |
| `itemNoun?`           | `string`                                                     |          | Words for the footer count, e.g. "letters" in "Showing 1–5 of 42 letters".                           |
| `size?`               | `'sm' \| 'md' \| 'lg' \| 'xl'`                               | `"lg"`   | Row height.                                                                                          |
| `zebra?`              | `boolean`                                                    | `false`  | Shades every other row.                                                                              |
| `tone?`               | `'grey' \| 'sky'`                                            | `"grey"` | Header color: 'grey' or ScopeSky 'sky' blue.                                                         |
| `className?`          | `string`                                                     |          | Extra Tailwind classes, for example to set the size.                                                 |

#### Filter bar

Search box, filter chips and applied filters above a table of records. The filter bar sits above a data table or a list of records. A search box takes numbers or words, each chip opens a short list (one value, or several confirmed with Apply), and Filters opens a panel for less common fields. Everything that is set shows again in the Applied filters band, where each one can be removed.

**Use it for:** Tables and record lists people narrow down often: letters, requests, invoices; Three or four everyday filters as chips; the rest under Filters.

**Import:** `import { FilterBar } from "@scopesky/ui/filter-bar";`

**Example**

```tsx
import { useState } from "react";
import {
  FilterBar,
  type FilterBarFilter,
  type FilterBarValues,
} from "@scopesky/ui/filter-bar";

const filters: FilterBarFilter[] = [
  {
    id: "type",
    label: "Type",
    allLabel: "All types",
    options: [
      { value: "incoming", label: "Incoming", count: 24 },
      { value: "outgoing", label: "Outgoing", count: 18 },
    ],
  },
  {
    id: "status",
    label: "Status",
    multiple: true,
    options: [
      { value: "urgent", label: "Urgent" },
      { value: "replied", label: "Replied" },
      { value: "reviewed", label: "Reviewed" },
    ],
  },
];

export function LetterFilters() {
  const [values, setValues] = useState<FilterBarValues>({});
  const [query, setQuery] = useState("");
  return (
    <FilterBar
      filters={filters}
      values={values}
      onValuesChange={setValues}
      query={query}
      onQueryChange={setQuery}
      placeholder="Search letters"
      onSearch={(q, v) => console.log("search", q, v)}
    />
  );
}
```

**Props** (`FilterBar`)

| Prop              | Type                                                                                   | Default | Description                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `filters`         | `readonly FilterBarFilter[]`                                                           |         |                                                                                                          |
| `values?`         | `FilterBarValues`                                                                      |         |                                                                                                          |
| `defaultValues?`  | `FilterBarValues`                                                                      | empty   |                                                                                                          |
| `onValuesChange?` | `((values: FilterBarValues) => void)`                                                  |         |                                                                                                          |
| `query?`          | `string`                                                                               |         |                                                                                                          |
| `defaultQuery?`   | `string`                                                                               | `""`    |                                                                                                          |
| `onQueryChange?`  | `((query: string) => void)`                                                            |         |                                                                                                          |
| `placeholder?`    | `string`                                                                               |         | Hint text shown while the field is empty.                                                                |
| `onSearch?`       | `((query: string, values: FilterBarValues) => void)`                                   |         | The Search button, or Enter in the search box.                                                           |
| `more?`           | `ReactNode`                                                                            |         | Extra fields shown in a panel under the bar when "Filters" is pressed.                                   |
| `moreCount?`      | `number`                                                                               | `0`     | Number of extra filters set inside `more`, shown on the Filters button.                                  |
| `onReset?`        | `(() => void)`                                                                         |         | Called by Reset and "Clear all", after the bar's own filters are cleared. Clear your `more` fields here. |
| `extraApplied?`   | `readonly { id: string; label: ReactNode; icon?: ReactNode; onRemove: () => void; }[]` | `[]`    | Extra chips for filters set inside `more`, shown in the applied band.                                    |
| `resultText?`     | `ReactNode`                                                                            |         | Shown at the end of the applied band, e.g. "12 letters".                                                 |
| `slashShortcut?`  | `boolean`                                                                              | `true`  | Pressing "/" anywhere on the page focuses the search box. Defaults to true.                              |
| `className?`      | `string`                                                                               |         | Extra Tailwind classes, for example to set the size.                                                     |

#### Item

A row with media, a title, a description and actions. A flexible row for lists of devices, people or settings. Three variants (default, outline, muted) and two sizes. The whole row can be a link.

**Use it for:** Devices, team members, settings lists.

**Import:** `import { Item } from "@scopesky/ui/data";`

**Example**

```tsx
import { Item } from "@scopesky/ui/data";
import { Bell, Globe, Lock } from "@scopesky/ui/icons";

<div className="grid w-full max-w-[460px] gap-2">
  <Item
    variant="outline"
    icon={<Bell />}
    title="Notifications"
    description="Email and in-app alerts"
    onClick={() => {}}
  />
  <Item
    variant="outline"
    icon={<Lock />}
    title="Security"
    description="Password and two-step sign-in"
    onClick={() => {}}
  />
  <Item
    variant="outline"
    icon={<Globe />}
    title="Language"
    description="Arabic"
    onClick={() => {}}
  />
</div>;
```

**Props** (`Item`)

| Prop           | Type                                | Default     | Description                                             |
| -------------- | ----------------------------------- | ----------- | ------------------------------------------------------- |
| `title`        | `ReactNode`                         |             | Heading text.                                           |
| `media?`       | `ReactNode`                         |             | Icon or avatar at the start.                            |
| `icon?`        | `ReactNode`                         |             | An icon in a tinted 40px tile, used instead of `media`. |
| `description?` | `ReactNode`                         |             | Supporting text under the title.                        |
| `actions?`     | `ReactNode`                         |             | Buttons at the end.                                     |
| `variant?`     | `'default' \| 'outline' \| 'muted'` | `"default"` | Surface style.                                          |
| `size?`        | `'sm' \| 'md'`                      | `"md"`      | Size of the component.                                  |
| `href?`        | `string`                            |             | Makes the whole row a link, with a trailing arrow.      |
| `onClick?`     | `(() => void)`                      |             | Makes the whole row a button, with a trailing arrow.    |
| `className?`   | `string`                            |             | Extra Tailwind classes, for example to set the size.    |

#### Kbd

Shows a keyboard key or shortcut. Styles keys like Ctrl, Shift and K so shortcuts are easy to scan. KbdGroup joins keys with a plus sign. Works inline in text, in tooltips and in menus.

**Use it for:** Shortcut hints in menus, tooltips and help.

**Import:** `import { Kbd } from "@scopesky/ui/data";`

**Example**

```tsx
import { Kbd } from "@scopesky/ui/data";

<p className="text-sm text-ink-2">
  Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search.
</p>;
```

**Props** (`Kbd`)

| Prop         | Type        | Default | Description                                          |
| ------------ | ----------- | ------- | ---------------------------------------------------- |
| `children`   | `ReactNode` |         | Key name, such as "Ctrl" or "K".                     |
| `pressed?`   | `boolean`   |         |                                                      |
| `className?` | `string`    |         | Extra Tailwind classes, for example to set the size. |

#### List

Ordered and unordered text lists. Lists group related text items. Use ordered lists for steps that happen in sequence and unordered lists for everything else.

**Use it for:** Steps, requirements, features.

**Import:** `import { List } from "@scopesky/ui/data";`

**Example**

```tsx
import { List } from "@scopesky/ui/data";

<List
  items={[
    "Scan the letter",
    "Enter its details",
    { text: "Route it to departments", children: ["Finance", "Legal"] },
    "Archive it",
  ]}
/>;
```

**Props** (`List`)

| Prop         | Type                  | Default | Description                                          |
| ------------ | --------------------- | ------- | ---------------------------------------------------- |
| `items`      | `readonly ListItem[]` |         | Entries. Use { text, children } for a nested list.   |
| `ordered?`   | `boolean`             |         | Numbers the entries instead of using bullets.        |
| `className?` | `string`              |         | Extra Tailwind classes, for example to set the size. |

#### Structured list

Simple read-only comparison table. Structured lists compare a small set of items across a few attributes, such as plans. They’re lighter than a data table: no sorting, filtering or pagination.

**Use it for:** Comparing 2–6 items: plans, packages, specifications.

**Import:** `import { StructuredList } from "@scopesky/ui/data";`

**Example**

```tsx
import { StructuredList } from "@scopesky/ui/data";

<StructuredList
  selectable
  label="Plan"
  getRowId={(row, index) => String(index)}
  defaultValue="Standard"
  columns={[
    { key: "plan", header: "Plan" },
    { key: "storage", header: "Storage" },
    { key: "support", header: "Support" },
    { key: "price", header: "Price" },
  ]}
  rows={[
    { plan: "Basic", storage: "5 GB", support: "Email", price: "Free" },
    {
      plan: "Standard",
      storage: "50 GB",
      support: "Email and chat",
      price: "25,000 IQD",
    },
    {
      plan: "Enterprise",
      storage: "1 TB",
      support: "24/7 phone",
      price: "Contact us",
    },
  ]}
/>;
```

**Props** (`StructuredList`)

| Prop             | Type                                  | Default | Description                                                                  |
| ---------------- | ------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `columns`        | `readonly StructuredListColumn<T>[]`  |         | Columns: { key, header, cell? }.                                             |
| `rows`           | `readonly T[]`                        |         | Rows of any shape; each column reads row[key] unless it has a cell function. |
| `getRowId?`      | `((row: T, index: number) => string)` |         | Returns a stable id for a row. Defaults to row.id, then the index.           |
| `selectable?`    | `boolean`                             |         | Lets the user pick one row, like a radio group.                              |
| `value?`         | `string \| null`                      |         | The current value (controlled).                                              |
| `defaultValue?`  | `string \| null`                      | `null`  | Starting value when you don't control it.                                    |
| `onValueChange?` | `((id: string) => void)`              |         | Called with the new value when the user changes it.                          |
| `name?`          | `string`                              |         | Radio name, so the chosen row id is sent with a form.                        |
| `label?`         | `string`                              |         | Visible label, also used as the accessible name.                             |
| `className?`     | `string`                              |         | Extra Tailwind classes, for example to set the size.                         |

#### Tag

Status labels plus dismissible and selectable tags. Tags label items with a status, category or attribute. Dismissible tags show applied filters; selectable tags work like filter chips; operational tags open more information. Keep color meanings consistent across ScopeSky sites (green = live, red = failed).

**Use it for:** Read-only: status labels in tables and cards; Dismissible: applied filters; Selectable: filter chips people toggle.

**Import:** `import { Tag } from "@scopesky/ui/feedback";`

**Example**

```tsx
import { Tag } from "@scopesky/ui/feedback";

<div className="flex flex-wrap justify-center gap-2">
  <Tag type="green">Active</Tag>
  <Tag type="warm">In progress</Tag>
  <Tag type="red">On hold</Tag>
  <Tag type="blue">New</Tag>
  <Tag>Draft</Tag>
</div>;
```

**Props** (`Tag`)

| Prop                | Type                                                                    | Default  | Description                                                 |
| ------------------- | ----------------------------------------------------------------------- | -------- | ----------------------------------------------------------- |
| `children`          | `ReactNode`                                                             |          | Tag text.                                                   |
| `type?`             | `'gray' \| 'blue' \| 'green' \| 'red' \| 'warm' \| 'cyan' \| 'outline'` | `"gray"` | Color of the tag.                                           |
| `onDismiss?`        | `(() => void)`                                                          |          | Shows a close button and calls this when it is pressed.     |
| `dismissLabel?`     | `string`                                                                |          | Name for the dismiss button when children isn't plain text. |
| `size?`             | `'sm' \| 'md' \| 'lg'`                                                  | `"md"`   | Height.                                                     |
| `solid?`            | `boolean`                                                               |          | Solid badge: white text on the strong colour.               |
| `dot?`              | `boolean`                                                               |          | A small leading status dot.                                 |
| `selected?`         | `boolean`                                                               | `false`  | Selected state for filter tags (with onSelectedChange).     |
| `onSelectedChange?` | `((selected: boolean) => void)`                                         |          | Makes the tag a toggle button for filtering.                |
| `className?`        | `string`                                                                |          | Extra Tailwind classes, for example to set the size.        |

#### Tile

Card container: clickable, selectable, expandable, radio. Tiles group related content in a card. Clickable tiles link to a page; selectable and radio tiles act like large checkboxes or radio buttons (e.g. choosing a plan); expandable tiles reveal more detail.

**Use it for:** Plan or product choices (radio or selectable); Entry points to sections (clickable); Summaries with optional detail (expandable).

**Import:** `import { Tile } from "@scopesky/ui/data";`

**Example**

```tsx
import { useState } from "react";
import { Tile } from "@scopesky/ui/data";
import { Archive, FileText, Users } from "@scopesky/ui/icons";

const types = [
  {
    id: "letter",
    title: "Letter",
    body: "Incoming or outgoing",
    icon: <FileText />,
  },
  { id: "minute", title: "Minute", body: "Meeting record", icon: <Users /> },
  {
    id: "contract",
    title: "Contract",
    body: "Signed agreement",
    icon: <Archive />,
  },
];

export function DocumentType() {
  const [type, setType] = useState("letter");
  return (
    <div
      role="radiogroup"
      aria-label="Document type"
      className="grid w-full max-w-[560px] grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-2.5"
    >
      {types.map((t) => (
        <Tile
          key={t.id}
          icon={t.icon}
          title={t.title}
          body={t.body}
          variant="selectable"
          radio
          selected={type === t.id}
          onSelectedChange={(on) => on && setType(t.id)}
        />
      ))}
    </div>
  );
}

// Other variants: "base" (static), "clickable" (href or onClick) and "expandable" (children shown on open).
```

**Props** (`Tile`)

| Prop                | Type                                                    | Default  | Description                                                                        |
| ------------------- | ------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------- |
| `title`             | `ReactNode`                                             |          | Heading text.                                                                      |
| `body?`             | `ReactNode`                                             |          | Supporting text under the title.                                                   |
| `icon?`             | `ReactNode`                                             |          | A large icon above the title.                                                      |
| `variant?`          | `'expandable' \| 'base' \| 'clickable' \| 'selectable'` | `"base"` | 'base', 'clickable' (a link), 'selectable' or 'expandable'.                        |
| `href?`             | `string`                                                |          | Link target for the clickable variant.                                             |
| `target?`           | `string`                                                |          |                                                                                    |
| `onClick?`          | `(() => void)`                                          |          | clickable: renders a button when there is no href.                                 |
| `selected?`         | `boolean`                                               |          | Selected state for the selectable variant.                                         |
| `defaultSelected?`  | `boolean`                                               | `false`  |                                                                                    |
| `onSelectedChange?` | `((selected: boolean) => void)`                         |          | Called when the selectable tile is pressed.                                        |
| `radio?`            | `boolean`                                               |          | selectable: behave as one radio in a group (role="radio") instead of a toggle.     |
| `open?`             | `boolean`                                               |          | expandable                                                                         |
| `defaultOpen?`      | `boolean`                                               | `false`  | Starts open when you don't control it.                                             |
| `onOpenChange?`     | `((open: boolean) => void)`                             |          | Called with false when the user closes it (Escape, overlay click or close button). |
| `children?`         | `ReactNode`                                             |          | Content shown when the expandable tile is open.                                    |
| `className?`        | `string`                                                |          | Extra Tailwind classes, for example to set the size.                               |

#### Tree view

Expandable hierarchy of folders and items. Tree views show nested hierarchies, like a site map or document folders, that people expand and select.

**Use it for:** Hierarchies 3+ levels deep: site maps, folders, categories.

**Import:** `import { TreeView } from "@scopesky/ui/data";`

**Example**

```tsx
import { TreeView } from "@scopesky/ui/data";

<TreeView
  label="Archive"
  defaultExpanded={["archive", "minutes"]}
  nodes={[
    {
      id: "archive",
      label: "Archive",
      children: [
        {
          label: "2026",
          children: [
            {
              label: "Incoming",
              children: [
                { label: "Letter 1184.pdf" },
                { label: "Letter 1183.pdf" },
              ],
            },
            { label: "Outgoing", children: [{ label: "Reply 0451.pdf" }] },
          ],
        },
        {
          label: "2025",
          children: [
            {
              label: "Contracts",
              children: [{ label: "Supply contract.docx" }],
            },
          ],
        },
      ],
    },
    {
      id: "minutes",
      label: "Minutes",
      children: [{ label: "Board meeting 11-20.pdf" }],
    },
  ]}
/>;
```

**Props** (`TreeView`)

| Prop                | Type                                     | Default | Description                                                                             |
| ------------------- | ---------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `nodes`             | `readonly TreeNode[]`                    |         | Tree data: { id?, label, children? }.                                                   |
| `label`             | `string`                                 |         | Tree label.                                                                             |
| `expanded?`         | `string[]`                               |         | Ids of open folders. A node's id is its `id`, or its labels joined with "/".            |
| `defaultExpanded?`  | `string[]`                               | empty   | Ids of folders open at the start. A node's id is its id, or its labels joined with "/". |
| `onExpandedChange?` | `((ids: string[]) => void)`              |         |                                                                                         |
| `selected?`         | `string \| null`                         |         | Shows the selected state.                                                               |
| `defaultSelected?`  | `string \| null`                         | `null`  |                                                                                         |
| `onSelectedChange?` | `((id: string, node: TreeNode) => void)` |         | Called with the new selected state.                                                     |
| `className?`        | `string`                                 |         | Extra Tailwind classes, for example to set the size.                                    |

### Overlays

#### Alert dialog

Asks to confirm an action that cannot be undone. A modal that interrupts the user and waits for an answer. Focus moves into the dialog and stays there until the user picks an action. Use it for destructive or irreversible steps.

**Use it for:** Deleting records, cancelling a subscription; Any step the user cannot take back.

**Import:** `import { AlertDialog } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { AlertDialog } from "@scopesky/ui/overlays";

export function DeleteLetter({ onDelete }: { onDelete: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button kind="danger" size="md" onClick={() => setOpen(true)}>
        Delete letter
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this letter?"
        description="The letter and its attachments are removed for everyone. This can't be undone."
        cancelText="Cancel"
        actionText="Delete"
        // Return a promise and the dialog waits for it, then closes.
        onAction={onDelete}
      />
    </>
  );
}
```

**Props** (`AlertDialog`)

| Prop              | Type                             | Default     | Description                                                                                        |
| ----------------- | -------------------------------- | ----------- | -------------------------------------------------------------------------------------------------- |
| `open`            | `boolean`                        |             | Controls whether the dialog is shown.                                                              |
| `onOpenChange`    | `(open: boolean) => void`        |             | Called when the dialog opens or closes.                                                            |
| `title`           | `ReactNode`                      |             | Heading text.                                                                                      |
| `description`     | `ReactNode`                      |             | Supporting text under the title.                                                                   |
| `onAction`        | `() => void \| Promise<unknown>` |             | Runs the confirmed action. If it returns a promise, the dialog waits and stays open if it rejects. |
| `onCancel?`       | `(() => void)`                   |             | Runs when the user cancels (button, Escape). The dialog closes either way.                         |
| `cancelText?`     | `ReactNode`                      |             | Label of the cancel button. It gets focus first.                                                   |
| `actionText?`     | `ReactNode`                      |             | Label of the confirm button.                                                                       |
| `tone?`           | `'primary' \| 'danger'`          | `"danger"`  | "danger" (default) for destructive actions.                                                        |
| `size?`           | `'sm' \| 'default'`              | `"default"` | default: 512px, text beside the icon. sm: 320px, centred, two equal buttons.                       |
| `media?`          | `ReactNode`                      |             | The icon tile. Pass false to hide it. Defaults to a warning or info icon.                          |
| `closeButton?`    | `boolean`                        |             | Shows a close (×) button in the corner.                                                            |
| `children?`       | `ReactNode`                      |             | Extra content under the text, such as a "type the name to confirm" field.                          |
| `actionDisabled?` | `boolean`                        |             | Disables the action button, e.g. until the confirmation text matches.                              |
| `inline?`         | `boolean`                        |             | Renders the card in place, without the overlay: for previews and docs.                             |
| `className?`      | `string`                         |             | Extra Tailwind classes, for example to set the size.                                               |

#### Drawer

A panel that slides up from the bottom of the screen. Built on Vaul. On phones it slides up from the bottom and can be dragged closed by its handle. Good for short tasks; on large screens prefer a Dialog or Sheet.

**Use it for:** Short mobile tasks: filters, limits, sharing.

**Import:** `import { Drawer } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { TextInput } from "@scopesky/ui/fields";
import { Drawer } from "@scopesky/ui/overlays";

export function EditContact() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="md" onClick={() => setOpen(true)}>
        Edit contact
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="Edit contact"
        description="Changes apply to every letter sent to this contact."
        footer={
          <>
            <Button kind="tertiary" size="md" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="md" onClick={() => setOpen(false)}>
              Save
            </Button>
          </>
        }
      >
        <TextInput label="Full name" defaultValue="Ahmed Kareem" />
      </Drawer>
    </>
  );
}
```

**Props** (`Drawer`)

| Prop           | Type                      | Default | Description                                                                        |
| -------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `open`         | `boolean`                 |         | Controlled state.                                                                  |
| `onOpenChange` | `(open: boolean) => void` |         | Called with false when the user closes it (Escape, overlay click or close button). |
| `title`        | `ReactNode`               |         | Heading text.                                                                      |
| `children`     | `ReactNode`               |         | Body content.                                                                      |
| `description?` | `ReactNode`               |         | Supporting text under the title.                                                   |
| `eyebrow?`     | `ReactNode`               |         | A small line above the title.                                                      |
| `footer?`      | `ReactNode`               |         | Content for the footer, usually the action buttons.                                |
| `size?`        | `'sm' \| 'md' \| 'lg'`    | `"sm"`  | Card width: 380 / 480 / 640px.                                                     |
| `className?`   | `string`                  |         | Extra Tailwind classes, for example to set the size.                               |

#### Hover card

A preview card that appears when hovering a link. Shows a quick preview of a person, account or page behind a link, after a short delay. It is for sighted mouse users only, so the same details must be reachable by following the link.

**Use it for:** Previews of people, accounts and links.

**Import:** `import { HoverCard } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { HoverCard } from "@scopesky/ui/overlays";
import { Calendar } from "@scopesky/ui/icons";

<p className="m-0 max-w-[440px] text-[15px] leading-[1.7] text-ink">
  Contact
  <HoverCard
    openDelay={400}
    closeDelay={200}
    trigger={
      <a href="#" onClick={() => {}} className="text-link hover:underline">
        @scopesky
      </a>
    }
  >
    <div className="flex gap-3">
      <span className="inline-grid size-10 shrink-0 place-items-center rounded-full bg-ss-navy font-semibold text-white">
        SS
      </span>
      <div>
        <b className="text-[15px] text-heading">ScopeSky Communications</b>
        <p className="text-[13px] text-ink-3">@scopesky</p>
        <p className="mb-1.5 mt-2 text-[13px] text-ink-2">
          Fast, reliable internet for every home and business.
        </p>
        <p className="flex items-center gap-1.5 text-xs text-ink-3">
          <Calendar className="size-3.5" />
          Joined December 2021
        </p>
      </div>
    </div>
  </HoverCard>
  or the
  <HoverCard
    openDelay={400}
    closeDelay={200}
    className="w-[280px]"
    trigger={
      <a href="#" onClick={() => {}} className="text-link hover:underline">
        Legal department
      </a>
    }
  >
    <b className="text-[15px] text-heading">Legal department</b>
    <p className="text-[13px] text-ink-3">7 people · 12 open letters</p>
    <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-layer-hover">
      <span className="block h-full w-[64%] rounded-full bg-primary" />
    </span>
    <p className="mt-1 text-[13px] text-ink-3">
      64% answered on time this month
    </p>
  </HoverCard>
  .
</p>;
```

**Props** (`HoverCard`)

| Prop          | Type        | Default | Description                                          |
| ------------- | ----------- | ------- | ---------------------------------------------------- |
| `trigger`     | `ReactNode` |         | The element that shows the card on hover or focus.   |
| `children`    | `ReactNode` |         | Card content.                                        |
| `openDelay?`  | `number`    | `300`   |                                                      |
| `closeDelay?` | `number`    | `150`   |                                                      |
| `className?`  | `string`    |         | Extra Tailwind classes, for example to set the size. |

#### Sheet

A side panel for tasks that keep the page in view. Slides in from an edge for editing or details without leaving the page. Opens from the end side: the right in English, the left in Arabic.

**Use it for:** Record details, editing, filters on data screens.

**Import:** `import { Sheet } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { useState } from "react";
import { Button } from "@scopesky/ui/button";
import { Sheet } from "@scopesky/ui/overlays";

export function LetterDetails() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="md" onClick={() => setOpen(true)}>
        View details
      </Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        side="right"
        size="md"
        eyebrow="Letter 2026/1184"
        title="Budget review"
        description="From the Ministry of Finance, received 24 November."
        footer={
          <Button size="md" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <p className="text-sm text-ink-2">
          Sent to Finance and Legal for action.
        </p>
      </Sheet>
    </>
  );
}
```

**Props** (`Sheet`)

| Prop           | Type                            | Default    | Description                                                                        |
| -------------- | ------------------------------- | ---------- | ---------------------------------------------------------------------------------- |
| `open`         | `boolean`                       |            | Controlled state.                                                                  |
| `onOpenChange` | `(open: boolean) => void`       |            | Called with false when the user closes it (Escape, overlay click or close button). |
| `title`        | `ReactNode`                     |            | Heading text.                                                                      |
| `children`     | `ReactNode`                     |            | Body content.                                                                      |
| `description?` | `ReactNode`                     |            | Supporting text under the title.                                                   |
| `eyebrow?`     | `ReactNode`                     |            | A small line above the title.                                                      |
| `footer?`      | `ReactNode`                     |            | Content for the footer, usually the action buttons.                                |
| `size?`        | `'sm' \| 'md' \| 'lg'`          |            | Card width: 380 / 480 / 640px.                                                     |
| `className?`   | `string`                        |            | Extra Tailwind classes, for example to set the size.                               |
| `side?`        | `'center' \| 'right' \| 'left'` | `"center"` | Edge the sheet slides in from.                                                     |

### Layout

#### Aspect ratio

Keeps media at a fixed width-to-height ratio. A wrapper that sizes its child to a ratio such as 16 / 9 or 1 / 1, so images and videos keep their shape while the layout resizes and nothing jumps while they load.

**Use it for:** Hero images, video, product photos and maps.

**Import:** `import { AspectRatio } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { useState } from "react";
import { Tag } from "@scopesky/ui/feedback";
import { AspectRatio } from "@scopesky/ui/overlays";

export function Example() {
  const [ar, setAr] = useState({ ratio: "", width: 70 });

  return (
    <div className="grid w-full justify-items-center gap-3">
      <div style={{ width: "70%" }} className="transition-[width] duration-150">
        <AspectRatio
          ratio={1.7777777777777777}
          className="transition-[aspect-ratio] duration-[240ms] ease-expressive"
        >
          <div className="grid size-full place-items-center bg-[linear-gradient(135deg,var(--ss-blue-300),var(--ss-navy))] text-[22px] font-semibold text-white">
            16:9
          </div>
        </AspectRatio>
      </div>
      <label className="flex items-center gap-2 text-xs text-ink-2">
        Width
        <input
          type="range"
          min={20}
          max={100}
          value={70}
          onChange={() => {}}
          className="accent-[var(--primary)]"
        />
      </label>
      <div className="flex flex-wrap justify-center gap-2">
        <Tag
          selected
          onSelectedChange={() => setAr({ ratio: "16:9", width: 70 })}
        >
          16:9
        </Tag>
        <Tag
          selected={false}
          onSelectedChange={() => setAr({ ratio: "4:3", width: 70 })}
        >
          4:3
        </Tag>
        <Tag
          selected={false}
          onSelectedChange={() => setAr({ ratio: "1:1", width: 70 })}
        >
          1:1
        </Tag>
        <Tag
          selected={false}
          onSelectedChange={() => setAr({ ratio: "3:4", width: 70 })}
        >
          3:4
        </Tag>
        <Tag
          selected={false}
          onSelectedChange={() => setAr({ ratio: "21:9", width: 70 })}
        >
          21:9
        </Tag>
      </div>
    </div>
  );
}
```

**Props** (`AspectRatio`)

| Prop         | Type        | Default | Description                                          |
| ------------ | ----------- | ------- | ---------------------------------------------------- |
| `ratio`      | `number`    |         | Width divided by height, for example 16 / 9.         |
| `children`   | `ReactNode` |         | Content to fit, such as an image or map.             |
| `className?` | `string`    |         | Extra Tailwind classes, for example to set the size. |

#### Collapsible

Shows and hides one section of content. A single expandable area with a trigger. Use it to keep secondary details out of the way until they are needed. For several sections, use Accordion.

**Use it for:** Order details, advanced filters, extra rows.

**Import:** `import { Collapsible } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { List } from "@scopesky/ui/data";
import { Collapsible } from "@scopesky/ui/overlays";

<Collapsible
  title="3 people can see this letter"
  showText="Show who"
  hideText="Hide"
>
  <List
    items={[
      "Sara Ali — Archive",
      "Omar Hassan — Finance",
      "Noor Jaber — Legal",
    ]}
  />
</Collapsible>;
```

**Props** (`Collapsible`)

| Prop            | Type                        | Default  | Description                                                                        |
| --------------- | --------------------------- | -------- | ---------------------------------------------------------------------------------- |
| `title`         | `ReactNode`                 |          | Heading text.                                                                      |
| `children`      | `ReactNode`                 |          | Content shown when expanded.                                                       |
| `preview?`      | `ReactNode`                 |          | Content that always shows.                                                         |
| `open?`         | `boolean`                   |          | Whether it is shown (controlled).                                                  |
| `defaultOpen?`  | `boolean`                   | `false`  | Starts open when you don't control it.                                             |
| `onOpenChange?` | `((open: boolean) => void)` |          | Called with false when the user closes it (Escape, overlay click or close button). |
| `showText?`     | `ReactNode`                 |          |                                                                                    |
| `hideText?`     | `ReactNode`                 |          |                                                                                    |
| `trigger?`      | `'icon' \| 'text'`          | `"text"` | text: a "Show" button under the title. icon: a chevron button beside it.           |
| `className?`    | `string`                    |          | Extra Tailwind classes, for example to set the size.                               |

#### Resizable

Panels people can resize by dragging a handle. Splits an area into panels with draggable handles, horizontally or vertically, and nested. Sizes are percentages with optional minimums.

**Use it for:** Admin tools, editors, map and list layouts.

**Import:** `import { Resizable } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { Resizable } from "@scopesky/ui/overlays";

<Resizable
  start={
    <>
      <h4 className="mb-1.5 text-sm font-semibold text-heading">Letters</h4>
      <div className="border-b border-line py-1.5 text-ink-2">2026/1184</div>
      <div className="border-b border-line py-1.5 text-ink-2">2026/1183</div>
      <div className="border-b border-line py-1.5 text-ink-2">2026/1182</div>
      <div className="border-b border-line py-1.5 text-ink-2">2026/1181</div>
    </>
  }
  end={
    <>
      <h4 className="mb-1.5 text-sm font-semibold text-heading">Preview</h4>
      <p className="text-ink-2">
        The selected letter shows here. Drag the handle to give it more room.
      </p>
    </>
  }
/>;
```

**Props** (`Resizable`)

| Prop            | Type                         | Default        | Description                                          |
| --------------- | ---------------------------- | -------------- | ---------------------------------------------------- |
| `start`         | `ReactNode`                  |                | Content of the first panel.                          |
| `end`           | `ReactNode`                  |                | Content of the second panel.                         |
| `size?`         | `number`                     |                | Size of the first panel, in percent.                 |
| `defaultSize?`  | `number`                     | `40`           |                                                      |
| `onSizeChange?` | `((size: number) => void)`   |                |                                                      |
| `min?`          | `number`                     | `15`           |                                                      |
| `max?`          | `number`                     | `85`           |                                                      |
| `direction?`    | `'vertical' \| 'horizontal'` | `"horizontal"` | horizontal: side by side. vertical: stacked.         |
| `label?`        | `string`                     |                | Visible label, also used as the accessible name.     |
| `className?`    | `string`                     |                | Extra Tailwind classes, for example to set the size. |

#### Scroll area

A scroll container with a slim, styled scrollbar. Adds a consistent scrollbar to a fixed-height or fixed-width area, vertical or horizontal, while keeping native scrolling.

**Use it for:** Lists inside cards and panels.

**Import:** `import { ScrollArea } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { ScrollArea } from "@scopesky/ui/overlays";

<ScrollArea className="w-full max-w-[380px]" maxHeight={220} label="Activity">
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1184</b>
    <p className="text-[13px] text-ink-3">Routed to Finance</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1183</b>
    <p className="text-[13px] text-ink-3">Reply received</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1182</b>
    <p className="text-[13px] text-ink-3">Archived</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1181</b>
    <p className="text-[13px] text-ink-3">Routed to Finance</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1180</b>
    <p className="text-[13px] text-ink-3">Reply received</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1179</b>
    <p className="text-[13px] text-ink-3">Archived</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1178</b>
    <p className="text-[13px] text-ink-3">Routed to Finance</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1177</b>
    <p className="text-[13px] text-ink-3">Reply received</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1176</b>
    <p className="text-[13px] text-ink-3">Archived</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1175</b>
    <p className="text-[13px] text-ink-3">Routed to Finance</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1174</b>
    <p className="text-[13px] text-ink-3">Reply received</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1173</b>
    <p className="text-[13px] text-ink-3">Archived</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1172</b>
    <p className="text-[13px] text-ink-3">Routed to Finance</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1171</b>
    <p className="text-[13px] text-ink-3">Reply received</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1170</b>
    <p className="text-[13px] text-ink-3">Archived</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1169</b>
    <p className="text-[13px] text-ink-3">Routed to Finance</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1168</b>
    <p className="text-[13px] text-ink-3">Reply received</p>
  </div>
  <div className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
    <b className="font-medium text-ink">Letter 2026/1167</b>
    <p className="text-[13px] text-ink-3">Archived</p>
  </div>
</ScrollArea>;
```

**Props** (`ScrollArea`)

| Prop         | Type               | Default | Description                                      |
| ------------ | ------------------ | ------- | ------------------------------------------------ |
| `children`   | `ReactNode`        |         | Content that scrolls.                            |
| `className?` | `string`           |         | Sets the size, for example h-72.                 |
| `label?`     | `string`           |         | Visible label, also used as the accessible name. |
| `maxHeight?` | `string \| number` |         |                                                  |
| `fades?`     | `boolean`          | `true`  |                                                  |

#### Separator

A thin line between groups of content. A 1 px line in Neutral 200 that separates content horizontally or vertically. Purely visual unless it marks a real section break.

**Use it for:** Between groups in menus, cards and toolbars.

**Import:** `import { Separator } from "@scopesky/ui/overlays";`

**Example**

```tsx
import { Separator } from "@scopesky/ui/overlays";

<div className="grid w-full max-w-[400px] gap-3.5 text-sm">
  <div>
    <b className="font-semibold text-heading">Account</b>
    <p className="text-[13px] text-ink-3">Name, email, password</p>
  </div>
  <Separator />
  <div>
    <b className="font-semibold text-heading">Notifications</b>
    <p className="text-[13px] text-ink-3">What we tell you about</p>
  </div>
</div>;
```

**Props** (`Separator`)

| Prop           | Type                         | Default        | Description                                          |
| -------------- | ---------------------------- | -------------- | ---------------------------------------------------- |
| `orientation?` | `'vertical' \| 'horizontal'` | `"horizontal"` | Line direction.                                      |
| `decorative?`  | `boolean`                    | `true`         | Hides it from assistive tech.                        |
| `label?`       | `ReactNode`                  |                | Visible label, also used as the accessible name.     |
| `className?`   | `string`                     |                | Extra Tailwind classes, for example to set the size. |

### Conversation

#### Bubble

The surface that holds a chat message. Displays conversational content in a bubble that sizes to its text, up to 80% of the row. Seven variants, start or end alignment, and an overlapping reactions row. Avatars and names belong to Message.

**Use it for:** Support chat, comments and AI replies.

**Import:** `import { Bubble } from "@scopesky/ui/conversation";`

**Example**

```tsx
import { Bubble } from "@scopesky/ui/conversation";

<div className="grid w-full max-w-md gap-2">
  <Bubble from="them" meta="10:02">
    Did the ministry reply to our letter?
  </Bubble>
  <Bubble from="me" meta="10:03" status="read">
    Yes, this morning. I'll forward it.
  </Bubble>
</div>;
```

**Props** (`Bubble`)

| Prop         | Type                            | Default  | Description                                                                   |
| ------------ | ------------------------------- | -------- | ----------------------------------------------------------------------------- |
| `children`   | `ReactNode`                     |          | Content shown inside the component.                                           |
| `from?`      | `'me' \| 'them'`                | `"them"` | Who sent it: 'me' aligns to the end in the brand color, 'them' to the start.  |
| `meta?`      | `ReactNode`                     |          | Small line under the text, usually the time.                                  |
| `status?`    | `'sending' \| 'sent' \| 'read'` |          | Delivery state for your own messages: one clock, one tick, or two blue ticks. |
| `reaction?`  | `ReactNode`                     |          | A reaction chip on the corner, such as "👍".                                  |
| `tone?`      | `'default' \| 'error'`          |          | 'error' marks a message that failed to send.                                  |
| `className?` | `string`                        |          | Extra Tailwind classes, for example to set the size.                          |

#### Marker

Inline notes in a thread: status, system events and dividers. Marks events between messages, such as an assignment, a status change or a day divider. Three variants: default, border and separator. Pair with a spinner and role="status" for live updates.

**Use it for:** Ticket timelines, chat history, activity logs.

**Import:** `import { Marker } from "@scopesky/ui/conversation";`

**Example**

```tsx
import { Bubble, Marker } from "@scopesky/ui/conversation";

<div className="flex w-full max-w-[480px] flex-col gap-2.5">
  <Bubble>Can you check the annex?</Bubble>
  <Marker variant="unread">2 new messages</Marker>
  <Bubble>The numbers in table 2 changed.</Bubble>
  <Bubble>Updated file attached.</Bubble>
</div>;
```

**Props** (`Marker`)

| Prop         | Type                                                       | Default     | Description                                                                          |
| ------------ | ---------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------ |
| `children`   | `ReactNode`                                                |             | Text of the marker, such as a date or status.                                        |
| `variant?`   | `'divider' \| 'unread' \| 'event' \| 'status' \| 'system'` | `"divider"` | 'divider' is a centred line with text, 'status' a green pill, 'system' a muted note. |
| `icon?`      | `ReactNode`                                                |             | Icon element, for example <Plus /> from @scopesky/ui/icons.                          |
| `className?` | `string`                                                   |             | Extra Tailwind classes, for example to set the size.                                 |

#### Message

One message in a conversation: avatar, header, bubble and footer. Lays out a single message with its avatar, sender, bubble and footer (time, delivery state, actions). Messages from the other side align to the start, yours to the end.

**Use it for:** Support chat and comment threads.

**Import:** `import { Message } from "@scopesky/ui/conversation";`

**Example**

```tsx
import { Button } from "@scopesky/ui/button";
import { Message } from "@scopesky/ui/conversation";

<Message
  ai
  collapsible
  name="Smart reply"
  time="10:21"
  actions={
    <Button size="sm" kind="tertiary">
      Use this reply
    </Button>
  }
>
  Suggested reply: Thank you for your letter. The Finance department has
  prepared the 2027 budget figures you requested and attached them in the table
  below. Legal will confirm the contract clause in section 4 by Thursday. Please
  let us know if you need the figures in another format.
</Message>;
```

**Props** (`Message`)

| Prop                | Type                                    | Default | Description                                                                             |
| ------------------- | --------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `name`              | `ReactNode`                             |         | Sender's name.                                                                          |
| `time`              | `ReactNode`                             |         | Time stamp, such as "09:30".                                                            |
| `children`          | `ReactNode`                             |         | The message content, usually a Bubble.                                                  |
| `ai?`               | `boolean`                               |         | Written by the assistant: gradient icon, an "AI" tag and helpful / not helpful buttons. |
| `icon?`             | `ReactNode`                             |         | Icon in the 32px tile. Defaults to a person, or sparkles for AI.                        |
| `collapsible?`      | `boolean`                               |         | Long text starts cut to two lines with a "Show more" button.                            |
| `text?`             | `string`                                |         | Text the copy button copies. Defaults to children when they are plain text.             |
| `feedback?`         | `boolean \| null`                       |         | AI only: was it helpful? true = up, false = down, null = no answer.                     |
| `defaultFeedback?`  | `boolean \| null`                       | `null`  |                                                                                         |
| `onFeedbackChange?` | `((feedback: boolean \| null) => void)` |         |                                                                                         |
| `actions?`          | `ReactNode`                             |         | Extra buttons in the footer, such as "Use this reply".                                  |
| `className?`        | `string`                                |         | Extra Tailwind classes, for example to set the size.                                    |

#### Message scroller

The scroll container for a chat transcript. Keeps a chat in the right place: opens at the latest message, follows streamed replies, keeps your position when older messages load, and shows a jump-to-latest button when you scroll up.

**Use it for:** Support chat and AI assistants.

**Import:** `import { MessageScroller } from "@scopesky/ui/conversation";`

**Example**

```tsx
import { Marker, Message, MessageScroller } from "@scopesky/ui/conversation";

<MessageScroller label="Conversation" height={320}>
  <Marker>Today</Marker>
  <Message name="Sara Ali" time="10:02">
    Can you find last year's budget letter?
  </Message>
  <Message name="Assistant" time="10:02" ai>
    Letter 2025/0931 from the Ministry of Finance, received 12 October.
  </Message>
</MessageScroller>;
```

**Props** (`MessageScroller`)

| Prop         | Type        | Default | Description                                                                |
| ------------ | ----------- | ------- | -------------------------------------------------------------------------- |
| `children`   | `ReactNode` |         | The messages. It scrolls to the newest and offers a jump-to-latest button. |
| `label?`     | `string`    |         | Visible label, also used as the accessible name.                           |
| `height?`    | `number`    | `280`   |                                                                            |
| `className?` | `string`    |         | Extra Tailwind classes, for example to set the size.                       |

#### Trace

Shows the steps an assistant or process took. A vertical list of steps with icons, titles and details: done, running, error and pending. Steps can expand to show output, sources or diffs.

**Use it for:** AI assistants, diagnostics, job progress.

**Import:** `import { Trace } from "@scopesky/ui/conversation";`

**Example**

```tsx
import { Trace } from "@scopesky/ui/conversation";

<Trace
  summary="Searched the archive"
  steps={[
    { label: "Read the question", state: "done" },
    { label: "Searched 1,240 letters", detail: "3 matches", state: "done" },
    { label: "Writing the answer", state: "running" },
  ]}
/>;
```

**Props** (`Trace`)

| Prop            | Type                        | Default                                   | Description                                                                        |
| --------------- | --------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| `steps`         | `readonly TraceStep[]`      |                                           | Steps: { label, detail?, state: 'done' \| 'running' \| 'pending' }.                |
| `summary?`      | `ReactNode`                 |                                           | The header text. Defaults to "Checked 2 of 4 steps".                               |
| `icon?`         | `ReactNode`                 | `<Sparkles className="text-[#8a3ffc]" />` | Shown before the summary. Pass null for none.                                      |
| `open?`         | `boolean`                   |                                           | Whether it is shown (controlled).                                                  |
| `defaultOpen?`  | `boolean`                   | `true`                                    | Starts open when you don't control it.                                             |
| `onOpenChange?` | `((open: boolean) => void)` |                                           | Called with false when the user closes it (Escape, overlay click or close button). |
| `className?`    | `string`                    |                                           | Extra Tailwind classes, for example to set the size.                               |

## Hooks and utilities

The building blocks the components use, exported for your own components.

| Export                                                | Module   | What it does                                                             |
| ----------------------------------------------------- | -------- | ------------------------------------------------------------------------ |
| `useControllableState(value, defaultValue, onChange)` | `hooks`  | State that works controlled or uncontrolled, like the inputs             |
| `useDismiss(open, onAway)`                            | `hooks`  | Returns a ref; calls `onAway` on an outside click or Escape while `open` |
| `useFocusTrap(active, initial?)`                      | `hooks`  | Returns a ref; keeps Tab focus inside the element while `active`         |
| `cn(...classes)`                                      | `utils`  | Joins class names, skipping falsy values                                 |
| `copyText(text)`                                      | `utils`  | Copies to the clipboard; resolves to `true` on success                   |
| `normalizeOptions(options)`                           | `utils`  | Turns `string \| { value, label }` options into objects                  |
| `useMessages()`                                       | `locale` | The current component text, for your own labels                          |

```tsx
import { useControllableState, useDismiss } from "@scopesky/ui/hooks";
import { cn } from "@scopesky/ui/utils";

export function Disclosure({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const [isOpen, setOpen] = useControllableState(
    open,
    defaultOpen,
    onOpenChange,
  );
  const ref = useDismiss<HTMLDivElement>(isOpen, () => setOpen(false));
  return (
    <div ref={ref}>
      <button type="button" onClick={() => setOpen(!isOpen)}>
        Details
      </button>
      <div
        className={cn(
          "mt-2 rounded-box border border-line p-3",
          !isOpen && "hidden",
        )}
      >
        {children}
      </div>
    </div>
  );
}
```

## Upgrading from 2.x

3.0.0 changes component APIs. The main renames:

| 2.x                                                         | 3.0                                                                                        |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `Checkbox` / `Toggle` `onChange(checked)`                   | `onCheckedChange(checked)` (`onChange` is now the native event)                            |
| `RadioGroup`, `ContentSwitcher`, `ButtonGroup` `onChange`   | `onValueChange`                                                                            |
| `RadioGroup labels={{…}}`                                   | `options={[{ value, label }]}`                                                             |
| `Dropdown initial`, `MultiSelect initial`                   | `defaultValue`                                                                             |
| `Modal onClose`, `primary`, `secondary`                     | `onOpenChange`, `primaryText`, `secondaryText`, plus `onPrimaryClick` / `onSecondaryClick` |
| `AlertDialog cancel`, `action`                              | `cancelText`, `actionText`, plus required `onAction`                                       |
| `Notification action`                                       | `actionText` + `onAction`                                                                  |
| `DataTable rows` (fixed `Row` type)                         | `columns` + `data`                                                                         |
| `StructuredList rows` (`plan/speed/price`)                  | `columns` + `rows`                                                                         |
| `BarChart data` (`a`/`b`)                                   | `data` + `categoryKey` + `series`                                                          |
| `Collapsible rest`                                          | `children`                                                                                 |
| `Tile onSelect`, `Tag onSelect`                             | `onSelectedChange`                                                                         |
| menus `onPick(label)`                                       | `onItemSelect(item)`                                                                       |
| `Pagination` / `PaginationNav` defaults (237 items, page 4) | `total` / `pages` are required                                                             |
| `AILabel` built-in demo text                                | pass `children`                                                                            |
| `sampleRows`, `sBtn`, `fieldBox`                            | removed                                                                                    |

## Developing the library

The source lives in `packages/ui` of the scopesky-ui repository; the docs site
at the repository root uses it.

| Command (repo root) | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Builds the package, then starts the docs site           |
| `npm run dev:ui`    | Rebuilds the package on every change (second terminal)  |
| `npm run build:ui`  | One-off package build into `packages/ui/dist`           |
| `npm run pack:ui`   | Creates `scopesky-ui-<version>.tgz` to share or install |

To add an icon, drop a 24 × 24 stroke SVG into `packages/ui/icons` (wrap the
shapes in `<g id="icon">`), then rebuild. The build generates
`src/icon-data.ts` from the files.

Bump `version` in `packages/ui/package.json` before each release.
