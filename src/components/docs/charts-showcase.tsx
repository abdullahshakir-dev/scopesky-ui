"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Pencil, Search as SearchIcon, Trash2 } from "@scopesky/ui/icons";
import { BarChart, BarList, ChartToggle, CorrelationMatrix, DonutChart, LineChart, ScatterChart, chartPalette } from "@scopesky/ui/charts";
import { Modal, ModalButton, type ModalButtonKind } from "@scopesky/ui/feedback";
import { TextInput } from "@scopesky/ui/fields";
import { OverflowMenu } from "@scopesky/ui/navigation";
import { LocaleProvider, arMessages } from "@scopesky/ui/locale";
import { cn } from "@scopesky/ui/utils";
import { PatternFrame } from "./patterns";

import { governorates, metricLabels, metricMatrix, subscribers, survey, tb, tickets, traffic, type T } from "./chart-data";

/* ---------- the six chart cards ---------- */

function More({ t }: { t: T }) {
  return (
    <OverflowMenu
      vertical={false}
      label={t("Chart options", "خيارات المخطط")}
      className="[&>button]:size-7 [&>button]:rounded-md [&>button]:text-ink-3"
      items={[{ label: t("Download PNG", "تنزيل PNG") }, { label: t("Download CSV", "تنزيل CSV") }, { label: t("Open full screen", "ملء الشاشة") }]}
    />
  );
}

export function NetworkTrafficCard({ t, active = 8, menu = true }: { t: T; active?: number; menu?: boolean }) {
  const [range, setRange] = useState("12");
  const data = traffic(t).slice(range === "6" ? 6 : 0);
  return (
    <LineChart
      title={t("Network traffic", "حركة الشبكة")}
      description={t("Terabytes per month, last 12 months", "تيرابايت شهريًا، آخر 12 شهرًا")}
      actions={
        <>
          <ChartToggle
            label={t("Period", "الفترة")}
            value={range}
            onValueChange={setRange}
            options={[
              { value: "6", label: t("6M", "6 أشهر") },
              { value: "12", label: t("12M", "12 شهرًا") },
            ]}
          />
          {menu && <More t={t} />}
        </>
      }
      data={data}
      xKey="month"
      series={[
        { key: "downloads", label: t("Downloads", "التنزيل") },
        { key: "uploads", label: t("Uploads", "الرفع") },
      ]}
      valueFormatter={tb}
      defaultActiveIndex={range === "6" ? active - 6 : active}
    />
  );
}

export function SubscribersCard({ t }: { t: T }) {
  return (
    <DonutChart
      title={t("Subscribers by plan", "المشتركون حسب الباقة")}
      description={t("Active lines on 1 November 2026", "الخطوط الفعالة في 1 تشرين الثاني 2026")}
      actions={<More t={t} />}
      data={subscribers(t)}
      nameKey="plan"
      valueKey="lines"
      centerLabel={t("subscribers", "مشترك")}
      footer={t("Home fiber grew 3 points since last quarter.", "نمت الألياف المنزلية 3 نقاط منذ الربع الماضي.")}
    />
  );
}

export function GovernorateCard({ t }: { t: T }) {
  return (
    <BarChart
      title={t("New business by governorate", "الأعمال الجديدة حسب المحافظة")}
      description={t("January to October, 2026 against 2025", "كانون الثاني إلى تشرين الأول، 2026 مقابل 2025")}
      tableToggle
      actions={<More t={t} />}
      data={governorates(t)}
      categoryKey="name"
      series={[
        { key: "y2026", label: "2026" },
        { key: "y2025", label: "2025" },
      ]}
      showChange
      defaultActiveIndex={0}
    />
  );
}

export function TicketsCard({ t }: { t: T }) {
  return (
    <BarList
      title={t("Support tickets by reason", "تذاكر الدعم حسب السبب")}
      description={t("Last 30 days", "آخر 30 يومًا")}
      actions={<More t={t} />}
      data={tickets(t)}
      nameKey="reason"
      valueKey="count"
      footer={t("1,360 tickets · median first reply 2 h 10 min", "1,360 تذكرة · متوسط أول رد ساعتان و10 دقائق")}
    />
  );
}

export function SpeedSatisfactionCard({ t }: { t: T }) {
  return (
    <ScatterChart
      title={t("Speed and satisfaction", "السرعة والرضا")}
      description={t("38 customers surveyed in October · each dot is one line", "38 عميلًا في استبيان تشرين الأول · كل نقطة خط واحد")}
      tableToggle
      actions={<More t={t} />}
      data={survey}
      xKey="speed"
      yKey="score"
      groupKey="plan"
      groups={[
        { value: "home", label: t("Home", "منزلي") },
        { value: "business", label: t("Business", "أعمال") },
      ]}
      xLabel={t("Average measured speed (Mbps)", "متوسط السرعة المقاسة (ميغابت/ث)")}
      yLabel={t("Satisfaction score", "درجة الرضا")}
      xDomain={[0, 1000]}
      yDomain={[40, 100]}
      xFormatter={(n) => n.toLocaleString()}
      pointLabel={(r) => (r.plan === "home" ? t("Home line", "خط منزلي") : t("Business line", "خط أعمال"))}
      defaultActiveIndex={survey.length - 1}
    />
  );
}

export function MetricsMatrixCard({ t }: { t: T }) {
  return (
    <CorrelationMatrix
      title={t("How service metrics move together", "كيف تتحرك مقاييس الخدمة معًا")}
      description={t("Pearson r across 1,240 business lines", "معامل بيرسون عبر 1,240 خط أعمال")}
      actions={<More t={t} />}
      labels={metricLabels(t)}
      values={metricMatrix}
      footer={t("Blue moves together, coral moves opposite. Satisfaction tracks speed most closely.", "الأزرق يتحرك معًا، والمرجاني بعكس الاتجاه. الرضا يتبع السرعة أكثر من غيرها.")}
    />
  );
}

/* ---------- modal variants and button states ---------- */

export function ModalVariants({ t }: { t: T }) {
  const noop = () => {};
  const card = "max-w-none shadow-[0_10px_30px_-12px_rgb(15_23_42/0.18)] dark:shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)]";
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Modal inline open onOpenChange={noop} danger icon={<Trash2 />} heading={t("Delete this record?", "حذف هذا السجل؟")} primaryText={t("Delete", "حذف")} className={card}>
        {t("This can’t be undone. The record and its history will be permanently removed.", "لا يمكن التراجع عن هذا الإجراء. سيُحذف السجل وكل سجله نهائيًا.")}
      </Modal>
      <Modal inline open onOpenChange={noop} icon={<Pencil />} heading={t("Rename dashboard", "إعادة تسمية اللوحة")} primaryText={t("Save", "حفظ")} className={card}>
        <p className="mb-3">{t("Everyone in your team sees the new name.", "يرى كل فريقك الاسم الجديد.")}</p>
        <TextInput label={t("Name", "الاسم")} defaultValue={t("Network overview", "نظرة عامة على الشبكة")} size="md" />
      </Modal>
      <Modal inline open onOpenChange={noop} tone="success" heading={t("Request submitted", "تم إرسال الطلب")} secondaryText={t("View request", "عرض الطلب")} primaryText={t("Done", "تم")} className={card}>
        {t("We’ll email you when an engineer is assigned. Your reference is SKY-REQ-20418.", "سنراسلك عند تعيين مهندس. رقمك المرجعي SKY-REQ-20418.")}
      </Modal>
      <div dir="rtl" lang="ar">
        <LocaleProvider messages={arMessages}>
          <Modal inline open onOpenChange={noop} danger icon={<Trash2 />} heading="حذف هذا السجل؟" primaryText="حذف" className={card}>
            لا يمكن التراجع عن هذا الإجراء. سيُحذف السجل وكل سجله نهائيًا.
          </Modal>
        </LocaleProvider>
      </div>
    </div>
  );
}

const states = ["Rest", "Hover", "Pressed", "Focus", "Disabled"] as const;
const stateClass: Record<(typeof states)[number], (k: ModalButtonKind) => string> = {
  Rest: () => "",
  Hover: (k) => (k === "primary" ? "bg-primary-hover" : k === "danger" ? "bg-[#b91c1c]" : k === "secondary" ? "border-line-2 bg-bg dark:bg-white/10" : "bg-hover text-ink"),
  Pressed: (k) => (k === "primary" ? "bg-primary-active" : k === "danger" ? "bg-[#991b1b]" : "bg-press dark:bg-white/15") + " scale-[.97]",
  Focus: () => "shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]",
  Disabled: () => "",
};

export function ModalButtonStates({ t }: { t: T }) {
  const kinds: [ModalButtonKind, string, string][] = [
    ["secondary", t("Secondary", "ثانوي"), t("Cancel", "إلغاء")],
    ["primary", t("Primary", "أساسي"), t("Save", "حفظ")],
    ["danger", t("Danger", "خطر"), t("Delete", "حذف")],
    ["ghost", t("Ghost", "شفاف"), t("Not now", "ليس الآن")],
  ];
  const cols: [string, "sm" | "md", (typeof states)[number]][] = [
    ["32 · sm", "sm", "Rest"],
    ["36 · md", "md", "Rest"],
    ...states.slice(1).map((s) => [t(s, { Hover: "تمرير", Pressed: "ضغط", Focus: "تركيز", Disabled: "معطل" }[s as "Hover"]), "md", s] as [string, "md", (typeof states)[number]]),
  ];
  return (
    <div className="overflow-x-auto rounded-[14px] border border-glass-border bg-glass p-5 shadow-glass backdrop-blur-xl">
      <table className="w-full min-w-[640px] border-separate border-spacing-y-3 text-xs">
        <thead>
          <tr>
            <th />
            {cols.map(([c]) => (
              <th key={c} className="pb-1 text-center font-normal text-ink-3">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {kinds.map(([k, name, label]) => (
            <tr key={k}>
              <th scope="row" className="pe-4 text-start font-normal text-ink-2">
                {name}
              </th>
              {cols.map(([c, size, s]) => (
                <td key={c} className="text-center">
                  <ModalButton kind={k} size={size} disabled={s === "Disabled"} tabIndex={-1} className={cn("pointer-events-none", stateClass[s](k))}>
                    {label}
                  </ModalButton>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="m-0 mt-2 text-xs text-ink-3">
        {t(
          "Modal buttons are 36px high with 14px labels (the old footer used 40px Buttons). They sit at the bottom end with an 8px gap; the main action goes last.",
          "أزرار النوافذ بارتفاع 36px وتسميات 14px (كانت 40px). تقع في نهاية الأسفل بفاصل 8px، والإجراء الرئيسي أخيرًا.",
        )}
      </p>
    </div>
  );
}

/* ---------- the dashboard pattern ---------- */

function Section({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      <div>
        <h3 className="text-lg font-normal text-heading">{title}</h3>
        <p className="mt-0.5 text-xs text-ink-3">{lead}</p>
      </div>
      {children}
    </section>
  );
}

const grid = "grid items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]";

/** A fake app frame with the dashboard inside, so the modal can open over it. */
function DashboardWithModal({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-[14px] border border-glass-border bg-canvas">
      <div className="flex items-center gap-3 border-b border-glass-border bg-glass px-4 py-2.5 backdrop-blur-xl">
        <Image src="/scopesky-logo.png" alt="" width={28} height={28} className="size-7 rounded-md" />
        <span className="leading-tight">
          <span className="block text-xs font-semibold text-heading">SCOPESKY</span>
          <span className="block text-[11px] text-ink-3">{t("UI dashboard", "لوحة الواجهة")}</span>
        </span>
        <span className="mx-auto hidden h-8 w-full max-w-sm items-center gap-2 rounded-full border border-glass-border bg-glass-strong px-3 text-xs text-ink-3 sm:flex">
          <SearchIcon className="size-3.5" /> {t("Search components, patterns and tokens", "ابحث في المكونات والأنماط والرموز")}
        </span>
        <ModalButton kind="danger" size="sm" onClick={() => setOpen(true)} className="ms-auto sm:ms-0">
          <Trash2 className="size-3.5" /> {t("Delete record", "حذف السجل")}
        </ModalButton>
      </div>
      <div className={cn(grid, "p-4")}>
        <NetworkTrafficCard t={t} menu={false} />
        <SubscribersCard t={t} />
      </div>
      {/* The modal is fixed to the window; the frame above shows what sits under it. */}
      <Modal
        open={open}
        onOpenChange={setOpen}
        danger
        size="xs"
        icon={<Trash2 />}
        heading={t("Delete this record?", "حذف هذا السجل؟")}
        primaryText={t("Delete", "حذف")}
        onPrimaryClick={() => setOpen(false)}
      >
        {t("This can’t be undone. The record and its history will be permanently removed.", "لا يمكن التراجع عن هذا الإجراء. سيُحذف السجل وكل سجله نهائيًا.")}
      </Modal>
    </div>
  );
}

export function DashboardPattern() {
  return (
    <PatternFrame title="Dashboard">
      {(t) => (
        <div className="grid gap-12 bg-canvas p-4 sm:p-8">
          <Section title={t("Line and donut", "خطي ودائري")} lead={t("Trends over time, with the main series in a soft area wash, and part of a whole. Shown in the hover state.", "الاتجاهات عبر الزمن مع السلسلة الرئيسية بتظليل ناعم، وأجزاء من كل. معروضة بحالة التمرير.")}>
            <div className={grid}>
              <NetworkTrafficCard t={t} />
              <SubscribersCard t={t} />
            </div>
          </Section>
          <Section title={t("Bars", "الأعمدة")} lead={t("Comparisons between places, and a ranked list.", "مقارنات بين الأماكن، وقائمة مرتبة.")}>
            <div className={grid}>
              <GovernorateCard t={t} />
              <TicketsCard t={t} />
            </div>
          </Section>
          <Section title={t("Correlation", "الارتباط")} lead={t("A scatter with a trend line for two measures, and a matrix for many.", "مخطط انتشار مع خط اتجاه لمقياسين، ومصفوفة لعدة مقاييس.")}>
            <div className={grid}>
              <SpeedSatisfactionCard t={t} />
              <MetricsMatrixCard t={t} />
            </div>
          </Section>
          <Section title={t("On dark", "على الداكن")} lead={t("The same charts on dark glass, with colours stepped for the dark surface.", "المخططات نفسها على زجاج داكن، بألوان مضبوطة للسطح الداكن.")}>
            <div data-theme="dark" className="rounded-[14px] bg-[radial-gradient(120%_120%_at_0%_0%,#0f2a3b_0%,#06121a_60%)] p-4 text-ink sm:p-5">
              <div className={grid}>
                <NetworkTrafficCard t={t} active={5} />
                <SubscribersCard t={t} />
              </div>
            </div>
          </Section>
          <Section title={t("Modal", "النافذة")} lead={t("A glass prompt over a softly blurred page. Compact buttons, an icon badge and a close button. Press Delete record to open it.", "نافذة زجاجية فوق صفحة ضبابية. أزرار مدمجة وشارة أيقونة وزر إغلاق. اضغط حذف السجل لفتحها.")}>
            <DashboardWithModal t={t} />
          </Section>
          <Section title={t("Modal variants", "أنواع النوافذ")} lead={t("Confirm, form, success and Arabic.", "تأكيد ونموذج ونجاح وعربي.")}>
            <ModalVariants t={t} />
          </Section>
          <Section title={t("Modal buttons", "أزرار النوافذ")} lead={t("Smaller, quieter glass buttons for prompts.", "أزرار زجاجية أصغر وأهدأ للنوافذ.")}>
            <ModalButtonStates t={t} />
          </Section>
        </div>
      )}
    </PatternFrame>
  );
}

/* ---------- chart colours (Foundations page) ---------- */

export function ChartColours() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (hex: string) => {
    void navigator.clipboard?.writeText(hex);
    setCopied(hex);
    setTimeout(() => setCopied(null), 1400);
  };
  const row = (mode: "light" | "dark") => (
    <div className="grid grid-cols-[4rem_1fr] items-start gap-4">
      <span className="pt-3 text-xs font-semibold text-ink">{mode === "light" ? "Light" : "Dark"}</span>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {chartPalette[mode].map((hex, i) => (
          <button key={hex} type="button" onClick={() => copy(hex)} aria-label={`${chartPalette.names[i]} ${hex}. Copy hex`} className="group text-start">
            <span className="block h-10 rounded-[10px] border border-black/5 transition-transform group-hover:-translate-y-0.5" style={{ background: hex }} />
            <span className="mt-1.5 block text-xs text-ink">
              {i + 1} · {chartPalette.names[i]}
            </span>
            <span className="block font-mono text-[11px] text-ink-3">{copied === hex ? "Copied" : hex}</span>
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="grid gap-6 rounded-[14px] border border-glass-border bg-glass p-5 shadow-glass">
      {row("light")}
      {row("dark")}
      <div className="grid grid-cols-[4rem_1fr] items-start gap-4">
        <span className="pt-1 text-xs font-semibold text-ink">Diverging</span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex gap-1">
            {chartPalette.divergingLight.map((hex) => (
              <button key={hex} type="button" onClick={() => copy(hex)} title={hex} aria-label={`${hex}. Copy hex`} className="h-6 w-8 rounded-md border border-black/5" style={{ background: hex }} />
            ))}
          </span>
          <span className="text-xs text-ink-2">Coral for negative, gray for none, blue for positive. Correlation matrix only.</span>
        </div>
      </div>
    </div>
  );
}
