import type { Metadata } from "next";
import { Check } from "@scopesky/ui/icons";
import { PageHeader, Toc } from "@/components/docs/doc-parts";
import { CodeBlock } from "@/components/docs/code-block";
import { ChartColours } from "@/components/docs/charts-showcase";

export const metadata: Metadata = { title: "Chart colours" };

const rules = [
  "Use the colours in this order, and never repeat one in a chart. A sixth series goes into “Other”.",
  "A series keeps its colour when filters hide others: colour follows the thing, not its rank.",
  "Scatter and bubble charts use the first three colours only.",
  "Coral and Amber are light on light glass (below 3:1), so keep the legend or direct labels on, and the table view.",
  "Labels, values and legends use text colours, never the series colour. The coloured mark beside them carries the identity.",
  "Marks: lines 2px, dots 8px with a 2px ring in the surface colour, bars up to 20px wide with 4px rounded tops and a 3px gap.",
  "Status colours (success, warning, danger) are not series colours. They mean a state, and come with an icon and a label.",
  "Dark mode has its own steps, checked against the dark surface: it is not the light palette flipped.",
];

const tokens = `/* @scopesky/ui/styles.css: light, then [data-theme="dark"] */
--chart-1: #1f8fd6;  /* Sky Blue  · dark #319dd4 */
--chart-2: #ef8a63;  /* Coral     · dark #db7149 */
--chart-3: #0d8c6c;  /* Green     · dark #0b7050 */
--chart-4: #8577de;  /* Violet    · dark #8d80e2 */
--chart-5: #e4a817;  /* Amber     · dark #be8812 */

/* Diverging, for correlation: n4 … n1, 0, p1 … p4 */
--chart-div-n4 … --chart-div-p4

/* Tailwind: bg-chart-1 … bg-chart-5, stroke-chart-grid, bg-glass, shadow-glass */`;

const usage = `import { chartColors, LineChart } from "@scopesky/ui/charts";

// Series take chartColors in order when you leave color out.
<LineChart
  title="Network traffic"
  data={rows}
  xKey="month"
  series={[
    { key: "downloads", label: "Downloads" },        // var(--chart-1)
    { key: "uploads", label: "Uploads" },            // var(--chart-2)
  ]}
/>`;

export default function ChartColoursPage() {
  return (
    <div className="flex w-full gap-12 px-5 py-10 sm:px-10 lg:py-14">
      <article className="min-w-0 flex-1">
        <PageHeader
          eyebrow={<span className="font-semibold text-eyebrow">Foundations</span>}
          title="Chart colours"
          lead="Five series colours and a diverging scale, checked for colour-blind safety, with their own steps for dark mode. Click a swatch to copy its hex value."
        />

        <section id="palette" className="mt-14 scroll-mt-20">
          <h2 className="text-[1.75rem] text-ink">Palette</h2>
          <div className="mt-5">
            <ChartColours />
          </div>
        </section>

        <section id="rules" className="mt-14 scroll-mt-20">
          <h2 className="text-[1.75rem] text-ink">Rules</h2>
          <ul className="mt-5 grid gap-3 text-sm leading-6 text-ink md:grid-cols-2">
            {rules.map((r) => (
              <li key={r} className="flex gap-2.5">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-success" />
                {r}
              </li>
            ))}
          </ul>
        </section>

        <section id="tokens" className="mt-14 scroll-mt-20">
          <h2 className="text-[1.75rem] text-ink">Tokens</h2>
          <p className="mt-2 max-w-[48rem] text-sm leading-6 text-ink-2">
            The colours are CSS variables, so charts switch with the theme. The hex values are also exported as <code className="font-mono text-[13px]">chartPalette</code> for canvas code and Figma variables.
          </p>
          <div className="mt-5 grid gap-4">
            <CodeBlock code={tokens} title="CSS" />
            <CodeBlock code={usage} title="React" />
          </div>
        </section>
      </article>
      <aside className="sticky top-24 hidden h-fit w-52 shrink-0 xl:block">
        <Toc
          items={[
            { id: "palette", label: "Palette" },
            { id: "rules", label: "Rules" },
            { id: "tokens", label: "Tokens" },
          ]}
        />
      </aside>
    </div>
  );
}
