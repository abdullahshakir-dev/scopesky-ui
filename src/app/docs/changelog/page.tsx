import type { Metadata } from "next";
import { PageHeader } from "@/components/docs/doc-parts";

export const metadata: Metadata = { title: "Changelog" };

const releases = [
  {
    version: "4.5.0",
    date: "26 December 2026",
    notes: [
      "DatePicker, Calendar and DateRangePicker: the month and the year in the header are now buttons. They open a grid of months or of twelve years, so a day years ago takes four clicks. Months and years outside min and max are disabled, and the arrow keys move through the grid.",
      "Locale: chooseMonth, chooseYear, previousYear, nextYear, previousYears and nextYears, in English and Arabic.",
    ],
  },
  {
    version: "4.4.0",
    date: "14 December 2026",
    notes: [
      "New workflow module (@scopesky/ui/workflow) with the record-management parts from the DMS boards: SearchDropdown (grouped results, recent searches, / shortcut), SearchableDropdown (a select with a search bar inside, single or multiple with Apply), DateRangePicker (quick ranges and two months), UndoToast (countdown bar that pauses on hover or focus), DeletePrompt, ReasonDialog, ExportDialog, BatchBar, StatCard and StatGrid, ExpandableTable and ExpandableItem, CheckboxGroup, OptionCards, PageHeader, Timeline, SettingsList and SettingsRow, CustomFieldFilters and ReferenceChip. All are also exported from @scopesky/ui.",
      "Locale: the new components’ text in English and Arabic, and countNoun with NounForms, so headings like “Delete 3 minutes?” use the Arabic dual and plural forms.",
      "fieldBox and inputCls are exported from @scopesky/ui/fields for building your own fields. New animate-shake utility.",
      "Docs: a Charts group with a page for each chart (line, donut, bar, bar list, scatter, correlation matrix); a page and live demo for each workflow component; and a Records workflow pattern that puts them together, in English and Arabic.",
    ],
  },
  {
    version: "4.3.0",
    date: "13 December 2026",
    notes: [
      "New charts module (@scopesky/ui/charts): LineChart, DonutChart, BarChart, BarList, ScatterChart and CorrelationMatrix, each in a glass ChartCard with a hover state, arrow-key navigation and a table view. Plain SVG, no chart library. The charts are also exported from @scopesky/ui/data.",
      "Chart colours: five series colours (Sky Blue, Coral, Green, Violet, Amber) and a coral-to-blue diverging scale as --chart-* tokens, with their own dark-mode steps. See Foundations › Chart colours.",
      "BarChart is redrawn to match: rounded 20px bars, a hover band and an optional change line (showChange). title replaces label, which still works. Series now default to the chart colours instead of the old blue-first set.",
      "Modal is now a calm glass prompt: an icon badge (icon, tone), a smaller close button, no footer divider and 36px buttons with 14px labels. Widths are 400 / 480 / 680px. The secondary button is quiet (ghost). New inline prop for previews.",
      "New ModalButton (primary, secondary, danger, ghost; 32 or 36px) for custom modal footers.",
      "New glass tokens (--glass, --glass-strong, --glass-border, --glass-scrim, --glass-shadow) for cards and prompts.",
      "New Dashboard pattern with every chart, light and dark, and the modal opening over it.",
      "Fix: OverflowMenu and MenuButton menus open in a layer above the page, so a table row menu is no longer cut off by the table or hidden under it. Near the bottom of the window they open upward, and they keep the theme and direction (RTL) of where they were opened.",
    ],
  },
  {
    version: "4.2.0",
    date: "7 December 2026",
    notes: [
      "Every Lucide icon is included: 2,506 icons from Lucide 1.88.0, up from 105. Import them by name (import { Rocket } from \"@scopesky/ui/icons\") or use <Icon name=\"rocket\" />. Names follow lucide-react, and Lucide's older alias names (AlertTriangle, Loader2 …) still work.",
      "Nothing is renamed: every icon from 4.1.0 keeps its name and shape. The image icon is still exported as ImageIcon.",
      "Importing an icon by name still only bundles that icon. <Icon name> now bundles all 2,506, so prefer the named components.",
      "The Icons page shows 240 icons at a time, with Show more and a filter that searches them all.",
    ],
  },
  {
    version: "4.1.0",
    date: "5 December 2026",
    notes: [
      "The className you pass now replaces the component's conflicting default classes, so <UIShell className=\"h-dvh\" /> changes the height instead of adding a second one. The package uses tailwind-merge for this, its first runtime dependency.",
    ],
  },
  {
    version: "4.0.0",
    date: "2 December 2026",
    notes: [
      "Breaking: new type. Text uses Vazirmatn for Arabic and Latin, and code uses JetBrains Mono. The styles now read --font-vazirmatn and --font-jetbrains-mono instead of --font-plex-arabic and --font-geist-mono, so update how your app loads fonts (see Fonts in the README).",
      "Vazirmatn is self-hosted with ascent and descent overrides, so text sits centered beside icons in buttons, tags and tabs. The README lists the values for apps that load the font themselves.",
    ],
  },
  {
    version: "3.0.0",
    date: "22 November 2026",
    notes: [
      "Breaking: every input works controlled (value + onValueChange / onCheckedChange) or uncontrolled (defaultValue), takes a name so plain form submits include it, and forwards its ref (react-hook-form's register now works on React 18).",
      "Breaking: DataTable takes columns and data of any shape, with selection, batch actions, sorting, filtering, loading and a manual mode for server-side data. StructuredList and BarChart are generic too.",
      "Breaking: Modal uses open / onOpenChange with separate onPrimaryClick and onSecondaryClick; AlertDialog has onAction (and waits for a returned promise); Notification has actionText + onAction.",
      "Breaking: FileUploader no longer fakes uploads. It checks accept and maxSize, reports the files, and shows the status you set.",
      "Breaking: one naming scheme for callbacks (onValueChange, onCheckedChange, onOpenChange, onSelectedChange, onItemSelect). Menus, tiles, tags, tabs, accordions, trees and pagination can all be controlled.",
      "New LocaleProvider with English and Arabic text for everything the components write themselves.",
      "Most components accept className. Internal helpers (sampleRows, sBtn, fieldBox) are no longer exported.",
      "Icons are tree-shakable: importing one icon no longer bundles all 95.",
      "The icons are from Lucide. The package now ships Lucide's ISC / MIT notice in THIRD_PARTY_NOTICES.md, and the license no longer claims them.",
      "Source maps are no longer published (they pointed to files that weren't in the package).",
    ],
  },
  {
    version: "2.0.0",
    date: "22 November 2026",
    notes: [
      "Redesigned the app to the ScopeSky UI design board: floating header, sidebar and content panels on a grey canvas.",
      "Every component is now hand-written React and Tailwind CSS with one 10px corner radius (rounded-box). No UI libraries.",
      "Replaced the icon package with our own SVG files, drawn with <Icon>.",
      "Packaged the components as @scopesky/ui so any project can install them with npm.",
      "Code examples are now generated from each live preview, and Properties tables are read from the components' TypeScript.",
      "New type: Geist for Latin, Readex Pro for Arabic, Geist Mono for code.",
    ],
  },
  {
    version: "1.3.0",
    date: "9 November 2026",
    notes: ["Added 30 shadcn/ui components, from Alert dialog to Trace.", "Added the Conversation category: Bubble, Marker, Message, Message scroller and Trace.", "Every preview can now switch to Arabic copy."],
  },
  {
    version: "1.2.0",
    date: "12 October 2026",
    notes: ["Added grey and sky data table sheets with zebra, hover, selected and pressed rows.", "Added Gray 150, 250, 300 and 550 for table states.", "Gray 500 now passes 3:1 for input borders."],
  },
  {
    version: "1.1.0",
    date: "3 September 2026",
    notes: ["Added the Sign-in and Data view patterns, in English and Arabic.", "Added contrast checks to the Colors page."],
  },
  {
    version: "1.0.0",
    date: "18 August 2026",
    notes: ["First release: 50 Carbon components themed in ScopeSky blue."],
  },
];

export default function Changelog() {
  return (
    <div className="w-full px-5 py-10 sm:px-10 lg:py-14">
      <PageHeader title="Changelog" lead="What changed in each release of ScopeSky UI. These entries are placeholders until the first tagged release." />
      <ol className="mt-12 flex flex-col gap-10">
        {releases.map((r) => (
          <li key={r.version} className="grid gap-3 sm:grid-cols-[9rem_1fr]">
            <div>
              <p className="font-mono text-sm text-ink">v{r.version}</p>
              <p className="text-xs text-ink-2">{r.date}</p>
            </div>
            <ul className="flex flex-col gap-2 text-sm leading-6 text-ink">
              {r.notes.map((n) => (
                <li key={n} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-line-strong" />
                  {n}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
