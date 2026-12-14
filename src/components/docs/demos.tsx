"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Archive,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bold,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Folder,
  Globe,
  Info,
  Paperclip,
  Pin,
  Calendar,
  ChartColumn,
  Download,
  FileSearch,
  Grid3x3,
  History,
  House,
  Inbox,
  Layers,
  LayoutGrid,
  List as ListIcon,
  Lock,
  LogOut,
  Italic,
  Mail,
  Moon,
  Phone,
  Plus,
  RotateCcw,
  Search as SearchIcon,
  Settings,
  Send,
  Share2,
  Play,
  Minus,
  Pencil,
  SquarePen,
  Trash2,
  Underline,
  Users,
} from "@scopesky/ui/icons";
import { Button, ButtonGroup, CopyButton, Link, ToggleButton, type ButtonKind, type ButtonSize } from "@scopesky/ui/button";
import {
  Checkbox,
  ComboBox,
  ContentSwitcher,
  DatePicker,
  Dropdown,
  FileUploader,
  FluidForm,
  FluidInput,
  FormGroup,
  InputGroup,
  InputOTP,
  MultiSelect,
  NumberInput,
  PasswordInput,
  RadioGroup,
  Search,
  Select,
  Slider,
  TextArea,
  TextInput,
  TimePicker,
  Toggle,
} from "@scopesky/ui/fields";
import {
  AILabel,
  DefinitionTooltip,
  Empty,
  InlineLoading,
  Loading,
  Modal,
  Notification,
  Popover,
  ProgressBar,
  ProgressIndicator,
  Skeleton,
  Tag,
  Toggletip,
  Tooltip,
  type Kind,
  type TagType,
} from "@scopesky/ui/feedback";
import {
  Breadcrumb,
  Command,
  ContextMenuArea,
  MenuButton,
  Menubar,
  NavigationMenu,
  OverflowMenu,
  Pagination,
  PaginationNav,
  Tabs,
  UIShell,
  UIShellAction,
} from "@scopesky/ui/navigation";
import {
  Accordion,
  Attachment,
  Avatar,
  AvatarGroup,
  Carousel,
  CodeSnippet,
  ContainedList,
  Item,
  Kbd,
  List,
  StructuredList,
  Tile,
  TreeView,
} from "@scopesky/ui/data";
import { BarChart, BarList, CorrelationMatrix, DonutChart, LineChart, ScatterChart } from "@scopesky/ui/charts";
import { FilterBarDemo, LettersTable } from "./letters";
import { governorates, metricLabels, metricMatrix, subscribers, survey, tb, tickets, traffic } from "./chart-data";
import { AlertDialog, AspectRatio, Collapsible, Drawer, HoverCard, Resizable, ScrollArea, Separator, Sheet } from "@scopesky/ui/overlays";
import { Bubble, Marker, Message, MessageScroller, Trace, Typing, type TraceStep } from "@scopesky/ui/conversation";
import { cn } from "@scopesky/ui/utils";
import { Building2, ClipboardList, Clock } from "@scopesky/ui/icons";
import { CustomFieldFilters, DateRangePicker, OptionCards, PageHeader, SearchDropdown, SearchableDropdown, SettingsList, SettingsRow, StatCard, StatGrid, Timeline, ReferenceChip } from "@scopesky/ui/workflow";
import { changeLog, letterDirections, minuteTypes, offices, recentSearches, reviewLog, searchGroups, searchItems } from "./workflow-data";
import { BatchBarDemo, CheckboxGroupDemo, DeletePromptDemo, ExpandableTableDemo, ExportDialogDemo, ReasonDialogDemo, UndoToastDemo } from "./workflow-demos";

export type Control =
  | { name: string; type: "select"; options: string[]; default: string }
  | { name: string; type: "boolean"; default: boolean; label?: string }
  | { name: string; type: "text"; default: string; label?: string };

export type Values = Record<string, string | boolean>;
export interface Ctx {
  ar: boolean;
  t: (en: string, ar: string) => string;
}

export interface Demo {
  controls?: Control[];
  render: (v: Values, ctx: Ctx) => ReactNode;
  /** preview canvas alignment */
  layout?: "center" | "start" | "stretch";
  minH?: number;
}

/* ---------- stateful helpers for demos that need local state ---------- */

/** Local state for a demo. `name` is what the generated code calls it (const [name, setName]). */
function State<T>({ initial, children }: { name: string; initial: T; children: (v: T, set: (v: T) => void) => ReactNode }) {
  const [v, set] = useState(initial);
  return <>{children(v, set)}</>;
}

/** Runs a fake upload from 0 to 100% (or fails at 93%), with a "Run again" button. */
function ProgressDemo({ label, indeterminate, size, fail, t }: { label: string; indeterminate: boolean; size: "sm" | "md" | "lg"; fail: boolean; t: Ctx["t"] }) {
  const [run, setRun] = useState(0);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPct((p) => (p >= 100 || (fail && p >= 93) ? p : Math.min(100, p + 7))), 160);
    return () => clearInterval(id);
  }, [run, fail]);
  const done = pct >= 100;
  const failed = fail && pct >= 93;
  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-4">
      <ProgressBar
        label={label}
        size={size}
        value={indeterminate && !done && !failed ? undefined : pct}
        status={failed ? "error" : done ? "finished" : "active"}
        helper={failed ? t("Upload failed. Check your connection and try again.", "فشل الرفع. تحقق من اتصالك وحاول مجددًا.") : done ? t("Done", "تم") : t("About a minute left", "دقيقة تقريبًا")}
      />
      <Button
        kind="tertiary"
        size="sm"
        onClick={() => {
          setPct(0);
          setRun((r) => r + 1);
        }}
      >
        <span className="inline-flex items-center gap-2">
          <RotateCcw aria-hidden className="size-4" />
          {t("Run again", "تشغيل مجددًا")}
        </span>
      </Button>
    </div>
  );
}

/** Shows skeleton shapes for 1.6s, then the real content. */
function SkeletonDemo({ layout, t }: { layout: "card" | "list" | "table"; t: Ctx["t"] }) {
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 1600);
    return () => clearTimeout(id);
  }, [run]);
  const rows = [
    ["2026/1184", t("Budget figures", "أرقام الموازنة"), "warm", t("Open", "مفتوح")],
    ["2026/1183", t("Staff training", "تدريب الموظفين"), "green", t("Closed", "مغلق")],
    ["2026/1182", t("New contract", "عقد جديد"), "blue", t("New", "جديد")],
  ] as const;
  const people = [
    [t("Finance", "المالية"), t("12 letters", "12 كتابًا")],
    [t("Legal", "القانونية"), t("4 letters", "4 كتب")],
    [t("IT", "تقنية المعلومات"), t("9 letters", "9 كتب")],
  ];
  const grid = "grid grid-cols-[2fr_3fr_1fr] items-center gap-4";
  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-4">
      <div aria-busy={!ready} className="grid w-full gap-3 rounded-box border border-line bg-bg p-[18px] text-sm">
        {layout === "card" &&
          (ready ? (
            <div className="grid animate-fade gap-3">
              <div className="h-[140px] rounded-[10px] bg-[linear-gradient(135deg,var(--ss-blue-400),var(--ss-navy))]" />
              <b className="text-base font-semibold text-heading">{t("Quarterly archive report", "تقرير الأرشيف الفصلي")}</b>
              <span className="text-ink-2">{t("1,240 letters archived, 96% within the target time.", "أُرشف 1,240 كتابًا، 96% منها ضمن الوقت المستهدف.")}</span>
            </div>
          ) : (
            <>
              <Skeleton className="h-[140px] w-full rounded-[10px]" />
              <Skeleton className="h-4 w-[70%]" />
              <Skeleton className="h-3 w-[90%]" />
              <Skeleton className="h-3 w-1/2" />
            </>
          ))}
        {layout === "list" &&
          people.map(([n, c]) =>
            ready ? (
              <div key={n} className="flex animate-fade items-center gap-3">
                <Avatar name={n} size="md" />
                <div>
                  <div>{n}</div>
                  <div className="text-xs text-ink-3">{c}</div>
                </div>
              </div>
            ) : (
              <div key={n} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="grid flex-1 gap-1.5">
                  <Skeleton className="h-3 w-[60%]" />
                  <Skeleton className="h-2.5 w-[35%]" />
                </div>
              </div>
            ),
          )}
        {layout === "table" &&
          (ready ? (
            <div className="grid animate-fade gap-3">
              <div className={`${grid} font-semibold text-heading`}>
                <span>{t("Number", "الرقم")}</span>
                <span>{t("Subject", "الموضوع")}</span>
                <span>{t("Status", "الحالة")}</span>
              </div>
              {rows.map(([no, s, k, st]) => (
                <div key={no} className={grid}>
                  <span className="tabular-nums">{no}</span>
                  <span>{s}</span>
                  <Tag type={k} size="sm">
                    {st}
                  </Tag>
                </div>
              ))}
            </div>
          ) : (
            [0, 1, 2, 3].map((i) => (
              <div key={i} className={grid}>
                <Skeleton className={i ? "h-3 w-4/5" : "h-3.5 w-4/5"} />
                <Skeleton className="h-3 w-[70%]" />
                <Skeleton className={i ? "h-5 w-[60px] rounded-[10px]" : "h-3.5 w-[60px]"} />
              </div>
            ))
          ))}
      </div>
      <Button
        kind="tertiary"
        size="sm"
        onClick={() => {
          setReady(false);
          setRun((r) => r + 1);
        }}
      >
        <span className="inline-flex items-center gap-2">
          <RotateCcw aria-hidden className="size-4" />
          {t("Load again", "تحميل مجددًا")}
        </span>
      </Button>
    </div>
  );
}

const faq = (t: Ctx["t"]) => [
  { title: t("What can I archive?", "ما الذي يمكنني أرشفته؟"), body: t("Incoming and outgoing letters, minutes, contracts and any scanned document with a reference number.", "الكتب الواردة والصادرة والمحاضر والعقود وأي مستند ممسوح ضوئيًا له رقم مرجعي.") },
  { title: t("Who can see an archived letter?", "من يمكنه رؤية الكتاب المؤرشف؟"), body: t("The departments it was routed to, plus the archive team. Access can be changed in the letter’s Access tab.", "الأقسام التي أُحيل إليها وفريق الأرشيف. يمكن تغيير الصلاحيات من تبويب الصلاحيات.") },
  { title: t("How long are letters kept?", "كم مدة حفظ الكتب؟"), body: t("It depends on the retention class: A is 10 years, B is 5 years, C is 1 year.", "حسب فئة الحفظ: أ 10 سنوات، ب 5 سنوات، ج سنة واحدة.") },
  { title: t("Can I undo a deletion?", "هل يمكنني التراجع عن الحذف؟"), body: t("Yes, for 30 days from the recycle bin.", "نعم، لمدة 30 يومًا من سلة المحذوفات.") },
];

function AlertDialogDemo({ t, kind, size, media, closeButton }: { t: Ctx["t"]; kind: string; size: "default" | "sm"; media: boolean; closeButton: boolean }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [out, setOut] = useState("");
  const name = t("Contracts 2027", "عقود 2027");
  const confirm = kind === "confirm";
  const props = {
    tone: confirm ? ("primary" as const) : ("danger" as const),
    size,
    closeButton,
    media: media ? undefined : (false as const),
    title: confirm ? t("Send this letter for approval?", "إرسال هذا الكتاب للموافقة؟") : t("Are you absolutely sure?", "هل أنت متأكد تمامًا؟"),
    description: confirm
      ? t("It will be locked for editing until the manager replies. You can still read it and add notes.", "سيُقفل للتعديل حتى يرد المدير. يمكنك قراءته وإضافة ملاحظات.")
      : t(`This can’t be undone. It deletes the folder “${name}” and the 48 letters inside it, with their attachments and history.`, `لا يمكن التراجع عن هذا. سيُحذف المجلد “${name}” والكتب الـ48 التي فيه مع مرفقاتها وسجلها.`),
    cancelText: t("Cancel", "إلغاء"),
    actionText: confirm ? t("Send for approval", "إرسال للموافقة") : t("Delete folder", "حذف المجلد"),
  };
  const field = (live: boolean) =>
    kind === "type to confirm" ? <TextInput label={t(`Type ${name} to confirm`, `اكتب ${name} للتأكيد`)} placeholder={name} value={live ? typed : ""} onChange={live ? (e) => setTyped(e.target.value) : undefined} readOnly={!live} autoComplete="off" /> : undefined;
  return (
    <div className="mx-auto grid w-full max-w-[640px] justify-items-center gap-3.5">
      <Button
        size="md"
        kind={confirm ? "primary" : "danger"}
        onClick={() => {
          setTyped("");
          setOpen(true);
        }}
      >
        <span className="inline-flex items-center gap-2">
          {confirm ? <Mail className="size-4" /> : <Trash2 className="size-4" />}
          {props.actionText}
        </span>
      </Button>
      <div className="grid w-full place-items-center rounded-box bg-[color-mix(in_srgb,#000_50%,var(--layer))] px-5 py-10">
        <AlertDialog inline open onOpenChange={() => {}} onAction={() => {}} {...props}>
          {field(false)}
        </AlertDialog>
      </div>
      <span className="min-h-5 text-[13px] text-ink-3" aria-live="polite">
        {out || t("Press the button above to open it, or use the copy below.", "اضغط الزر أعلاه لفتحها، أو استخدم النسخة أدناه.")}
      </span>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        onCancel={() => setOut(t("Cancelled.", "أُلغي."))}
        onAction={() => new Promise((r) => setTimeout(r, 700)).then(() => setOut(confirm ? t("Sent for approval.", "أُرسل للموافقة.") : t(`Deleted “${name}”.`, `حُذف “${name}”.`)))}
        actionDisabled={kind === "type to confirm" && typed.trim() !== name}
        {...props}
      >
        {field(true)}
      </AlertDialog>
    </div>
  );
}

function DrawerDemo({ t, size }: { t: Ctx["t"]; size: "sm" | "md" | "lg" }) {
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState(50);
  const [v, setV] = useState(50);
  const [saved, setSaved] = useState(false);
  return (
    <div className="grid justify-items-center gap-2">
      <Button
        size="md"
        onClick={() => {
          setV(limit);
          setOpen(true);
        }}
      >
        <span className="inline-flex items-center gap-2">
          <Settings className="size-4" />
          {t("Set data limit", "تحديد حد البيانات")}
        </span>
      </Button>
      {saved && <span className="text-[13px] text-ink-3">{t(`Limit: ${limit} GB`, `الحد: ${limit} GB`)}</span>}
      <Drawer open={open} onOpenChange={setOpen} size={size} title={t("Monthly data limit", "حد البيانات الشهري")} description={t("Get an alert when you reach it.", "سنرسل لك تنبيهًا عند الوصول إليه.")}>
        <div className="my-1.5 flex items-center justify-center gap-6">
          <Button kind="tertiary" size="md" iconOnly icon={<Minus className="size-4" />} className="rounded-full" aria-label={t("Decrease", "إنقاص")} onClick={() => setV(Math.max(5, v - 5))} />
          <b key={v} aria-live="polite" className="min-w-[90px] animate-pop text-center text-[44px] font-semibold tabular-nums text-heading">
            {v}
          </b>
          <Button kind="tertiary" size="md" iconOnly icon={<Plus className="size-4" />} className="rounded-full" aria-label={t("Increase", "زيادة")} onClick={() => setV(Math.min(500, v + 5))} />
        </div>
        <p className="text-center text-[12.5px] text-ink-3">{t("GB / month", "غيغابايت / شهريًا")}</p>
        <div className="grid gap-2">
          <Button
            full
            onClick={() => {
              setLimit(v);
              setSaved(true);
              setOpen(false);
            }}
          >
            {t("Save limit", "حفظ الحد")}
          </Button>
          <Button full kind="tertiary" onClick={() => setOpen(false)}>
            {t("Cancel", "إلغاء")}
          </Button>
        </div>
      </Drawer>
    </div>
  );
}

function SheetDemo({ t, size, side }: { t: Ctx["t"]; size: "sm" | "md" | "lg"; side: "center" | "right" | "left" }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  const current = name || t("Ali Hassan", "علي حسن");
  return (
    <div className="grid justify-items-center gap-2">
      <Button size="md" onClick={() => setOpen(true)}>
        <span className="inline-flex items-center gap-2">
          <SquarePen className="size-4" />
          {t("Edit customer", "تعديل بيانات العميل")}
        </span>
      </Button>
      {saved && <span className="text-[13px] text-ink-3">{t(`Saved: ${saved}`, `تم الحفظ: ${saved}`)}</span>}
      <Sheet
        open={open}
        onOpenChange={setOpen}
        size={size}
        side={side}
        title={t("Edit customer", "تعديل بيانات العميل")}
        description={t("Changes save to the account.", "تُحفظ التغييرات في الحساب.")}
        footer={
          <>
            <Button size="md" kind="tertiary" onClick={() => setOpen(false)}>
              {t("Cancel", "إلغاء")}
            </Button>
            <Button
              size="md"
              disabled={!current.trim()}
              onClick={() => {
                setSaved(current.trim());
                setOpen(false);
              }}
            >
              {t("Save changes", "حفظ التغييرات")}
            </Button>
          </>
        }
      >
        <TextInput label={t("Full name", "الاسم الكامل")} value={current} onChange={(e) => setName(e.target.value)} autoFocus />
        <TextInput label={t("Phone", "الهاتف")} defaultValue="+964 770 123 4567" dir="ltr" leading={<Phone className="size-4" />} />
        <Select label={t("Plan", "الباقة")} defaultValue={t("Fiber 300", "ألياف 300")} options={[t("Fiber 100", "ألياف 100"), t("Fiber 300", "ألياف 300"), t("Fiber 1000", "ألياف 1000")]} />
      </Sheet>
    </div>
  );
}

const clock = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

function BubbleDemo({ t, ticks, autoReply }: { t: Ctx["t"]; ticks: boolean; autoReply: boolean }) {
  type B = { id: number; from: "me" | "them"; text: string; time: string; status?: "sending" | "sent" | "read"; liked?: boolean };
  const [list, setList] = useState<B[]>([
    { id: 1, from: "them", text: t("Hi, has the budget letter been routed yet?", "مرحبًا، هل أُحيل كتاب الموازنة؟"), time: "10:02" },
    { id: 2, from: "me", text: t("Yes, to Finance and Legal this morning.", "نعم، إلى المالية والقانونية صباح اليوم."), time: "10:04", status: "read" },
  ]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const id = Date.now();
    setDraft("");
    setList((l) => [...l, { id, from: "me", text, time: clock(), status: "sending" }]);
    const mark = (status: B["status"]) => setList((l) => l.map((b) => (b.id === id ? { ...b, status } : b)));
    later(500, () => mark("sent"));
    later(1300, () => mark("read"));
    if (autoReply) {
      later(900, () => setTyping(true));
      later(2300, () => {
        setTyping(false);
        setList((l) => [...l, { id: id + 1, from: "them", text: t("Thanks! I’ll follow up with Legal.", "شكرًا! سأتابع مع القانونية."), time: clock() }]);
      });
    }
  };
  return (
    <div className="grid w-full max-w-[480px] gap-3">
      <div className="flex flex-col gap-2.5">
        {list.map((b) => (
          <div key={b.id} onDoubleClick={() => setList((l) => l.map((x) => (x.id === b.id ? { ...x, liked: !x.liked } : x)))} className={cn("flex", b.from === "me" ? "justify-end" : "justify-start")}>
            <Bubble from={b.from} meta={b.time} status={ticks && b.from === "me" ? b.status : undefined} reaction={b.liked ? "👍" : undefined}>
              {b.text}
            </Bubble>
          </div>
        ))}
        {typing && <Typing />}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <TextInput hideLabel label={t("Message", "الرسالة")} placeholder={t("Write a message", "اكتب رسالة")} value={draft} onChange={(e) => setDraft(e.target.value)} className="flex-1" />
        <Button type="submit" size="md" iconOnly icon={<Send className="size-4 rtl:-scale-x-100" />} aria-label={t("Send", "إرسال")} />
      </form>
    </div>
  );
}

function ScrollerDemo({ t, height, live }: { t: Ctx["t"]; height: number; live: boolean }) {
  const seed: [boolean, string][] = [
    [false, t("Morning! The new scanner is set up.", "صباح الخير! تم تركيب الماسح الجديد.")],
    [true, t("Great, I’ll start archiving the backlog.", "رائع، سأبدأ بأرشفة المتأخرات.")],
    [false, t("There are 120 letters from last week.", "هناك 120 كتابًا من الأسبوع الماضي.")],
    [true, t("I’ll do the Finance ones first.", "سأبدأ بكتب المالية.")],
    [false, t("Perfect.", "ممتاز.")],
  ];
  const more = [
    t("Finance done: 34 letters.", "انتهت المالية: 34 كتابًا."),
    t("Starting Legal now.", "أبدأ القانونية الآن."),
    t("One scan is blurry, re-scanning.", "أحد المسوحات غير واضح، أعيد المسح."),
    t("Legal done.", "انتهت القانونية."),
    t("HR next.", "الموارد البشرية بعدها."),
  ];
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setN((x) => x + 1), 2600);
    return () => clearInterval(id);
  }, [live]);
  const all = [...seed, ...Array.from({ length: n }, (_, i) => [i % 2 === 0, more[i % more.length]] as [boolean, string])];
  return (
    <MessageScroller height={height}>
      {all.map(([me, text], i) => (
        <Bubble key={i} from={me ? "me" : "them"} className={i < seed.length ? "animate-none" : undefined}>
          {text}
        </Bubble>
      ))}
    </MessageScroller>
  );
}

function TraceDemo({ t, fail, autoCollapse }: { t: Ctx["t"]; fail: boolean; autoCollapse: boolean }) {
  const base = [
    [t("Reading the letter", "قراءة الكتاب"), t("3 pages, 820 words", "3 صفحات، 820 كلمة")],
    [t("Reading 3 replies", "قراءة 3 ردود"), t("Finance, Legal, Archive", "المالية، القانونية، الأرشيف")],
    [t("Checking attachments", "فحص المرفقات"), "budget_2027.xlsx"],
    [t("Writing the summary", "كتابة الملخص"), t("Plain language, under 60 words", "لغة بسيطة، أقل من 60 كلمة")],
  ];
  const [states, setStates] = useState<TraceStep["state"][]>(["pending", "pending", "pending", "pending"]);
  const [open, setOpen] = useState(true);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const ts: ReturnType<typeof setTimeout>[] = [];
    let t0 = 0;
    const set = (i: number, s: TraceStep["state"]) => setStates((a) => a.map((x, j) => (j === i ? s : x)));
    // Restart from the top each run.
    ts.push(setTimeout(() => (setStates(["pending", "pending", "pending", "pending"]), setOpen(true)), 0));
    base.forEach((_, i) => {
      ts.push(setTimeout(() => set(i, "running"), t0));
      t0 += 900 + i * 200;
      ts.push(setTimeout(() => set(i, fail && i === 2 ? "failed" : "done"), t0));
    });
    if (autoCollapse) ts.push(setTimeout(() => setOpen(false), t0 + 900));
    return () => ts.forEach(clearTimeout);
    // base only changes with the language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, fail, autoCollapse]);
  const finished = states.every((s) => s === "done" || s === "failed");
  return (
    <div className="grid w-full max-w-[480px] justify-items-center gap-3">
      <Trace
        open={open}
        onOpenChange={setOpen}
        summary={
          finished
            ? fail
              ? t("Summary ready · 1 step skipped · 4.6s", "الملخص جاهز · تُخطيت خطوة واحدة · 4.6 ث")
              : t("Summary ready · 4 steps · 4.6s", "الملخص جاهز · 4 خطوات · 4.6 ث")
            : t("Preparing a smart summary…", "جارٍ إعداد الملخص الذكي…")
        }
        steps={base.map(([label, detail], i) => ({ label, detail: states[i] === "failed" ? t("Couldn’t open the file. Skipped.", "تعذر فتح الملف. تم تخطيه.") : detail, state: states[i] }))}
      />
      <Button size="sm" kind="tertiary" onClick={() => setRun(run + 1)}>
        <span className="inline-flex items-center gap-2">
          <Play className="size-4" />
          {t("Run again", "تشغيل مجددًا")}
        </span>
      </Button>
    </div>
  );
}

function UploadingAttachment({ name, layout }: { name: string; layout: "card" | "chip" }) {
  const [p, setP] = useState(8);
  useEffect(() => {
    const id = setInterval(() => setP((x) => (x >= 100 ? 8 : Math.min(100, x + 9))), 400);
    return () => clearInterval(id);
  }, []);
  return <Attachment name={name} meta="96 KB" layout={layout} progress={p} />;
}

function CarouselDemo({ t, autoplay, loop, perView }: { t: Ctx["t"]; autoplay: boolean; loop: boolean; perView: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = [
    { title: t("New passport portal", "بوابة الجوازات الجديدة"), body: t("Apply online in 10 minutes", "قدّم إلكترونيًا خلال 10 دقائق") },
    { title: t("Smart summaries", "الملخصات الذكية"), body: t("Read long letters in seconds", "اقرأ الكتب الطويلة في ثوانٍ") },
    { title: t("Faster approvals", "موافقات أسرع"), body: t("Route letters to the right desk", "أحِل الكتب إلى الجهة الصحيحة") },
    { title: t("Arabic first", "العربية أولًا"), body: t("Every screen in RTL", "كل الشاشات من اليمين لليسار") },
  ];
  const last = slides.length - perView;
  useEffect(() => {
    if (!autoplay || paused) return;
    const id = setInterval(() => setI((x) => (x >= last ? (loop ? 0 : x) : x + 1)), 4000);
    return () => clearInterval(id);
  }, [autoplay, paused, loop, last]);
  return (
    <div className="w-full max-w-[520px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <Carousel label={t("Highlights", "أبرز الأخبار")} slides={slides} index={Math.min(i, last)} onIndexChange={setI} perView={perView} />
    </div>
  );
}

function KbdDemo({ t, combo }: { t: Ctx["t"]; combo: string }) {
  const [down, setDown] = useState<string[]>([]);
  useEffect(() => {
    const name = (e: KeyboardEvent) =>
      ({ Control: "Ctrl", Meta: "Ctrl", Alt: "Alt", Shift: "Shift", Escape: "Esc", Tab: "Tab", Enter: "Enter", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" })[e.key] ?? e.key.toUpperCase();
    const on = (e: KeyboardEvent) => setDown((d) => (d.includes(name(e)) ? d : [...d, name(e)]));
    const off = (e: KeyboardEvent) => setDown((d) => d.filter((k) => k !== name(e)));
    const clear = () => setDown([]);
    window.addEventListener("keydown", on);
    window.addEventListener("keyup", off);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", on);
      window.removeEventListener("keyup", off);
      window.removeEventListener("blur", clear);
    };
  }, []);
  const keys = combo.split(" ");
  return (
    <div className="flex flex-col items-center gap-3 text-ink">
      <div className="flex items-center gap-3 text-[15px]">
        {t("Open search", "فتح البحث")}
        <span className="flex items-center gap-1">
          {keys.map((k, i) => (
            <span key={k} className="flex items-center gap-1">
              {i > 0 && <span className="text-sm text-ink-3">+</span>}
              <Kbd pressed={down.includes(k)}>{k}</Kbd>
            </span>
          ))}
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {["Esc", "Tab", "Shift", "Enter", "↑", "↓", "←", "→"].map((k) => (
          <Kbd key={k} pressed={down.includes(k)}>
            {k}
          </Kbd>
        ))}
      </div>
      <p className="text-sm text-ink-3">{t("Press keys on your keyboard.", "اضغط مفاتيح لوحة المفاتيح.")}</p>
    </div>
  );
}

const menuItems = (t: Ctx["t"]) => [
  { label: t("Edit", "تعديل") },
  { label: t("Duplicate", "تكرار") },
  { label: t("Share", "مشاركة") },
  { label: "div", divider: true },
  { label: t("Delete", "حذف"), danger: true },
];

/* ---------- the registry ---------- */

export const demos: Record<string, Demo> = {
  /* Actions */
  button: {
    controls: [
      { name: "label", type: "text", default: "Save changes", label: "Label" },
      { name: "kind", type: "select", options: ["primary", "secondary", "tertiary", "ghost", "danger", "danger--tertiary", "danger--ghost"], default: "primary" },
      { name: "size", type: "select", options: ["sm", "md", "lg", "xl"], default: "lg" },
      { name: "withIcon", type: "boolean", default: false, label: "With icon" },
      { name: "iconOnly", type: "boolean", default: false },
      { name: "disabled", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <Button kind={v.kind as ButtonKind} size={v.size as ButtonSize} disabled={!!v.disabled} icon={v.withIcon || v.iconOnly ? <Plus /> : undefined} iconOnly={!!v.iconOnly}>
        {v.label === "Save changes" ? t("Save changes", "حفظ التغييرات") : (v.label as string)}
      </Button>
    ),
  },
  "icon-button": {
    controls: [
      { name: "kind", type: "select", options: ["ghost", "primary", "secondary", "tertiary"], default: "ghost" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "badge", type: "select", options: ["0", "3", "12", "120"], default: "3" },
      { name: "disabled", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <Tooltip label={t("Notifications", "الإشعارات")}>
        <Button kind={v.kind as ButtonKind} size={v.size as ButtonSize} iconOnly icon={<Bell />} badge={Number(v.badge)} disabled={!!v.disabled}>
          {t("Notifications", "الإشعارات")}
        </Button>
      </Tooltip>
    ),
  },
  link: {
    controls: [
      { name: "variant", type: "select", options: ["inline", "standalone", "external"], default: "inline" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
    ],
    render: (v, { t }) => {
      const size = v.size === "sm" ? "text-xs" : v.size === "lg" ? "text-base" : "text-sm";
      if (v.variant === "inline")
        return (
          <p className={`m-0 max-w-[420px] text-ink-2 ${size}`}>
            {t("By continuing you agree to our terms. ", "بالمتابعة فإنك توافق على الشروط. ")}
            <Link href="#" className={size}>
              {t("Read the privacy policy", "اقرأ سياسة الخصوصية")}
            </Link>
            {t(" before you send the request.", " قبل إرسال الطلب.")}
          </p>
        );
      return (
        <Link href="#" className={size} icon={v.variant === "external" ? <ExternalLink className="rtl:-scale-x-100" /> : <ArrowRight className="rtl:-scale-x-100" />}>
          {v.variant === "external" ? t("Open the service portal", "افتح بوابة الخدمات") : t("View all services", "عرض كل الخدمات")}
        </Link>
      );
    },
  },
  "menu-button": {
    controls: [
      { name: "label", type: "text", default: "Export" },
      { name: "kind", type: "select", options: ["tertiary", "primary", "ghost"], default: "tertiary" },
    ],
    render: (v, { t }) => (
      <MenuButton
        kind={v.kind as "primary" | "tertiary" | "ghost"}
        label={v.label === "Export" ? t("Export", "تصدير") : (v.label as string)}
        items={[{ label: t("Export as PDF", "تصدير PDF") }, { label: t("Export as Excel", "تصدير Excel") }, { label: t("Print", "طباعة") }]}
      />
    ),
    minH: 260,
  },
  "overflow-menu": {
    controls: [{ name: "icon", type: "select", options: ["vertical", "horizontal"], default: "vertical" }],
    render: (v, { t }) => (
      <div className="w-full max-w-[520px] rounded-box border border-line bg-bg">
        {[
          [t("Annual report 2026.pdf", "التقرير السنوي 2026.pdf"), t("Edited 2 hours ago", "عُدّل قبل ساعتين")],
          [t("Supply contract.docx", "عقد التوريد.docx"), t("Edited yesterday", "عُدّل أمس")],
        ].map(([name, note], i) => (
          <div key={name} className={`flex items-center gap-3 py-3 pe-2 ps-4 ${i ? "border-t border-line" : ""}`}>
            <FileText className="size-5 shrink-0 text-ink-2" />
            <div className="min-w-0 flex-1">
              <div className="text-sm text-ink">{name}</div>
              <div className="text-xs text-ink-3">{note}</div>
            </div>
            <OverflowMenu vertical={v.icon === "vertical"} align="end" items={menuItems(t)} label={t("More actions", "إجراءات أخرى")} />
          </div>
        ))}
      </div>
    ),
    minH: 320,
  },
  "copy-button": {
    controls: [
      { name: "variant", type: "select", options: ["in field", "icon only", "with label"], default: "in field" },
      { name: "value", type: "text", default: "REQ-2026-00481" },
    ],
    render: (v, { t }) => {
      const value = v.value as string;
      if (v.variant === "in field")
        return (
          <div className="w-full max-w-[360px]">
            <TextInput label={t("Request number", "رقم الطلب")} readOnly value={value} dir="ltr" className="[&_input]:font-mono" trailing={<CopyButton value={value} className="me-1" label={t("Copy", "نسخ")} />} />
          </div>
        );
      return (
        <div className="flex items-center gap-2">
          <code dir="ltr" className="rounded-box border border-line bg-bg px-3 py-2 font-mono text-sm text-ink">
            {value}
          </code>
          {v.variant === "with label" ? (
            <Button kind="tertiary" size="md" icon={<Copy />} onClick={() => navigator.clipboard?.writeText(value)}>
              {t("Copy", "نسخ")}
            </Button>
          ) : (
            <CopyButton value={value} label={t("Copy to clipboard", "نسخ إلى الحافظة")} />
          )}
        </div>
      );
    },
  },
  "button-group": {
    controls: [
      { name: "style", type: "select", options: ["spaced", "joined"], default: "spaced" },
      { name: "count", type: "select", options: ["2", "3", "4", "5"], default: "3" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "lg" },
    ],
    render: (v, { t }) => {
      const n = Number(v.count);
      if (v.style === "joined") {
        const labels = [t("Day", "يوم"), t("Week", "أسبوع"), t("Month", "شهر"), t("Quarter", "ربع سنة"), t("Year", "سنة")].slice(0, n);
        return (
          <State name="period" initial={labels[0]}>
            {(p, s) => <ButtonGroup size={v.size as "sm" | "md" | "lg"} label={t("Period", "الفترة")} options={labels} value={p} onValueChange={s} />}
          </State>
        );
      }
      const acts: [string, ButtonKind][] = [
        [t("Save", "حفظ"), "primary"],
        [t("Cancel", "إلغاء"), "tertiary"],
        [t("Save draft", "حفظ كمسودة"), "ghost"],
        [t("Preview", "معاينة"), "ghost"],
        [t("Share", "مشاركة"), "ghost"],
      ];
      return (
        <div role="group" className="inline-flex gap-2">
          {acts
            .slice(0, n)
            .reverse()
            .map(([label, kind]) => (
              <Button key={label} kind={kind} size={v.size as ButtonSize}>
                {label}
              </Button>
            ))}
        </div>
      );
    },
  },
  "toggle-button": {
    controls: [{ name: "style", type: "select", options: ["toolbar", "follow", "label"], default: "toolbar" }],
    render: (v, { t }) => {
      if (v.style === "follow")
        return (
          <State name="following" initial={false}>
            {(on, s) => (
              <Button kind={on ? "tertiary" : "primary"} size="md" aria-pressed={on} icon={on ? <Check /> : <Plus />} onClick={() => s(!on)}>
                {on ? t("Following", "تتابعه") : t("Follow", "متابعة")}
              </Button>
            )}
          </State>
        );
      if (v.style === "label")
        return (
          <State name="pinned" initial={false}>
            {(on, s) => (
              <ToggleButton label={t("Pin to top", "تثبيت في الأعلى")} pressed={on} onPressedChange={s} className="w-auto gap-2 border-tertiary-border px-4 text-sm">
                <Pin />
                <span>{t("Pin to top", "تثبيت في الأعلى")}</span>
              </ToggleButton>
            )}
          </State>
        );
      return (
        <State name="format" initial={{ b: true, i: false, u: false, align: "start" }}>
          {(f, s) => (
            <div role="toolbar" aria-label={t("Text formatting", "تنسيق النص")} className="inline-flex gap-1 rounded-box border border-line bg-bg p-1">
              <ToggleButton label={t("Bold", "عريض")} pressed={f.b} onPressedChange={(b) => s({ ...f, b })}>
                <Bold />
              </ToggleButton>
              <ToggleButton label={t("Italic", "مائل")} pressed={f.i} onPressedChange={(i) => s({ ...f, i })}>
                <Italic />
              </ToggleButton>
              <ToggleButton label={t("Underline", "تسطير")} pressed={f.u} onPressedChange={(u) => s({ ...f, u })}>
                <Underline />
              </ToggleButton>
              <Separator orientation="vertical" className="mx-0.5 my-1 h-auto" />
              <ToggleButton label={t("Align start", "محاذاة للبداية")} pressed={f.align === "start"} onPressedChange={() => s({ ...f, align: "start" })}>
                <AlignLeft />
              </ToggleButton>
              <ToggleButton label={t("Center", "توسيط")} pressed={f.align === "center"} onPressedChange={() => s({ ...f, align: "center" })}>
                <AlignCenter />
              </ToggleButton>
              <ToggleButton label={t("Align end", "محاذاة للنهاية")} pressed={f.align === "end"} onPressedChange={() => s({ ...f, align: "end" })}>
                <AlignRight />
              </ToggleButton>
            </div>
          )}
        </State>
      );
    },
  },

  /* Inputs */
  "text-input": {
    controls: [
      { name: "label", type: "text", default: "Email address" },
      { name: "placeholder", type: "text", default: "name@scopesky.iq" },
      { name: "type", type: "select", options: ["email", "text", "phone"], default: "email" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "state", type: "select", options: ["default", "invalid", "warning", "disabled", "readonly"], default: "default" },
      { name: "maxLength", type: "select", options: ["0", "60"], default: "60" },
      { name: "required", type: "boolean", default: true },
    ],
    render: (v, { t }) => {
      const st = v.state as string;
      const max = Number(v.maxLength);
      return (
        <div className="w-full max-w-[360px]">
          <TextInput
            key={st}
            label={v.label === "Email address" ? t("Email address", "البريد الإلكتروني") : (v.label as string)}
            placeholder={v.placeholder as string}
            type={v.type === "phone" ? "tel" : (v.type as string)}
            dir={v.type === "text" ? undefined : "ltr"}
            leading={v.type === "email" ? <Mail /> : v.type === "phone" ? <Phone /> : undefined}
            size={v.size as "sm" | "md" | "lg"}
            required={!!v.required}
            maxLength={max || undefined}
            showCount={max > 0}
            disabled={st === "disabled"}
            readOnly={st === "readonly"}
            defaultValue={st === "readonly" ? "ahmed@scopesky.iq" : st === "invalid" ? "ahmed@scope" : undefined}
            helper={t("We’ll send the receipt here.", "سنرسل الإيصال إلى هذا العنوان.")}
            invalid={st === "invalid" && t("Enter a full email address, like name@scopesky.iq.", "أدخل بريدًا إلكترونيًا كاملًا مثل name@scopesky.iq.")}
            warn={st === "warning" && t("This address hasn’t been used before.", "لم يُستخدم هذا العنوان من قبل.")}
          />
        </div>
      );
    },
  },
  "password-input": {
    controls: [
      { name: "mode", type: "select", options: ["create", "sign in"], default: "create" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[360px]">
        <PasswordInput
          key={v.mode as string}
          label={v.mode === "create" ? t("New password", "كلمة المرور الجديدة") : t("Password", "كلمة المرور")}
          size={v.size as "sm" | "md" | "lg"}
          autoComplete={v.mode === "create" ? "new-password" : "current-password"}
          showStrength={v.mode === "create"}
        />
      </div>
    ),
  },
  "text-area": {
    controls: [
      { name: "label", type: "text", default: "Notes for the reviewer" },
      { name: "maxLength", type: "select", options: ["0", "140", "280"], default: "280" },
      { name: "state", type: "select", options: ["default", "invalid", "disabled"], default: "default" },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[440px]">
        <TextArea
          label={v.label === "Notes for the reviewer" ? t("Notes for the reviewer", "ملاحظات للمراجع") : (v.label as string)}
          placeholder={t("Add anything the reviewer should know", "أضف ما يجب أن يعرفه المراجع")}
          maxCount={Number(v.maxLength) || undefined}
          disabled={v.state === "disabled"}
          helper={t("Visible to the reviewer only.", "يظهر للمراجع فقط.")}
          invalid={v.state === "invalid" && t("Add a note before sending.", "أضف ملاحظة قبل الإرسال.")}
        />
      </div>
    ),
  },
  "number-input": {
    controls: [
      { name: "label", type: "text", default: "Number of copies" },
      { name: "disabled", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[240px]">
        <NumberInput
          label={v.label === "Number of copies" ? t("Number of copies", "عدد النسخ") : (v.label as string)}
          min={1}
          max={20}
          defaultValue={2}
          disabled={!!v.disabled}
          helper={t("Between 1 and 20.", "بين 1 و 20.")}
        />
      </div>
    ),
  },
  search: {
    controls: [
      { name: "variant", type: "select", options: ["default", "expandable", "fluid"], default: "default" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
    ],
    render: (v, { t }) => (
      <div className={v.variant === "fluid" ? "w-full" : "w-full max-w-[360px]"}>
        <Search key={v.variant as string} placeholder={t("Search cities", "ابحث عن مدينة")} size={v.size as "sm"} expandable={v.variant === "expandable"} />
      </div>
    ),
  },
  "combo-box": {
    controls: [
      { name: "label", type: "text", default: "Governorate" },
      { name: "state", type: "select", options: ["default", "invalid", "disabled"], default: "default" },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[320px]">
        <ComboBox
          label={v.label === "Governorate" ? t("Governorate", "المحافظة") : (v.label as string)}
          placeholder={t("Type or choose", "اكتب أو اختر")}
          options={["Baghdad", "Basra", "Erbil", "Mosul", "Najaf", "Karbala", "Kirkuk", "Sulaymaniyah", "Duhok", "Ramadi", "Hillah", "Nasiriyah"]}
          disabled={v.state === "disabled"}
          helper={t("Where the request will be handled.", "مكان معالجة الطلب.")}
          invalid={v.state === "invalid" && t("Choose a governorate.", "اختر محافظة.")}
        />
      </div>
    ),
    minH: 360,
    layout: "start",
  },
  multiselect: {
    controls: [{ name: "label", type: "text", default: "Departments" }],
    render: (v, { t }) => (
      <div className="w-full max-w-[420px]">
        <MultiSelect
          label={v.label === "Departments" ? t("Departments", "الأقسام") : (v.label as string)}
          placeholder={t("Choose departments", "اختر الأقسام")}
          options={[
            { value: "archive", label: t("Archive", "الأرشيف") },
            { value: "finance", label: t("Finance", "المالية") },
            { value: "legal", label: t("Legal", "القانونية") },
            { value: "hr", label: t("Human resources", "الموارد البشرية") },
            { value: "it", label: t("IT", "تقنية المعلومات") },
            { value: "procurement", label: t("Procurement", "المشتريات") },
            { value: "pr", label: t("Public relations", "العلاقات العامة") },
            { value: "planning", label: t("Planning", "التخطيط") },
          ]}
          defaultValue={["finance", "legal"]}
          helper={t("Choose every department that should see this letter.", "اختر كل الأقسام التي يجب أن ترى هذا الكتاب.")}
        />
      </div>
    ),
    minH: 380,
    layout: "start",
  },
  "date-picker": {
    controls: [{ name: "mode", type: "select", options: ["single", "range"], default: "single" }],
    render: (v, { t }) =>
      v.mode === "range" ? (
        <div className="flex flex-wrap items-start gap-4">
          <div className="w-[180px]">
            <DatePicker label={t("From", "من")} />
          </div>
          <div className="w-[180px]">
            <DatePicker label={t("To", "إلى")} />
          </div>
        </div>
      ) : (
        <div className="w-[260px]">
          <DatePicker label={t("Letter date", "تاريخ الكتاب")} helper={t("Format: dd/mm/yyyy", "الصيغة: dd/mm/yyyy")} />
        </div>
      ),
    minH: 420,
    layout: "start",
  },
  "time-picker": {
    controls: [{ name: "format", type: "select", options: ["12h", "24h"], default: "12h" }],
    render: (v, { t }) => (
      <TimePicker key={v.format as string} label={t("Meeting time", "وقت الاجتماع")} defaultValue="09:30" hour12={v.format === "12h"} helper={v.format === "12h" ? "hh:mm" : "HH:mm"} />
    ),
  },
  slider: {
    controls: [
      { name: "label", type: "text", default: "Storage limit (GB)" },
      { name: "disabled", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[440px]">
        <Slider label={v.label === "Storage limit (GB)" ? t("Storage limit (GB)", "حد التخزين (غيغابايت)") : (v.label as string)} min={0} max={100} step={5} defaultValue={40} disabled={!!v.disabled} />
      </div>
    ),
  },
  "file-uploader": {
    controls: [
      { name: "title", type: "text", default: "File Upload" },
      { name: "actions", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <FileUploader
        title={v.title === "File Upload" ? t("File Upload", "رفع ملف") : (v.title as string)}
        note={t("Recommended max. size: 10 MB, Accepted file types: .pdf, .jpg, .png, .docx, .xlsx", "الحجم الأقصى الموصى به: 10 ميغابايت، الأنواع المقبولة: ‎.pdf، ‎.jpg، ‎.png، ‎.docx، ‎.xlsx")}
        accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx"
        maxSize={10_000_000}
        name="documents"
        footer={
          v.actions ? (
            <>
              <Button kind="tertiary" size="sm">
                {t("Cancel", "إلغاء")}
              </Button>
              <Button size="sm">{t("Upload", "رفع")}</Button>
            </>
          ) : undefined
        }
      />
    ),
  },
  "form-group": {
    controls: [{ name: "legend", type: "text", default: "Sender details" }],
    render: (v, { t }) => (
      <form className="w-full max-w-[480px] rounded-box border border-line bg-bg p-5" onSubmit={(e) => e.preventDefault()}>
        <FormGroup legend={v.legend === "Sender details" ? t("Sender details", "بيانات المرسل") : (v.legend as string)}>
          <TextInput required label={t("Full name", "الاسم الكامل")} placeholder={t("Ahmed Kareem", "أحمد كريم")} />
          <TextInput required label={t("Organisation", "الجهة")} placeholder={t("Ministry of Interior", "وزارة الداخلية")} />
          <TextInput required type="email" dir="ltr" label={t("Email", "البريد الإلكتروني")} placeholder="name@scopesky.iq" />
        </FormGroup>
        <div className="mt-[18px] flex justify-end gap-2">
          <Button kind="tertiary" size="md" type="reset">
            {t("Clear", "مسح")}
          </Button>
          <Button size="md" type="submit">
            {t("Send", "إرسال")}
          </Button>
        </div>
      </form>
    ),
  },
  "fluid-form": {
    controls: [
      { name: "columns", type: "select", options: ["1", "2"], default: "2" },
      { name: "invalid", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <FluidForm columns={v.columns === "1" ? 1 : 2} onSubmit={(e) => e.preventDefault()}>
        <FluidInput label={t("First name", "الاسم الأول")} />
        <FluidInput label={t("Last name", "اسم العائلة")} />
        <FluidInput wide type="email" dir="ltr" label={t("Work email", "بريد العمل")} invalid={!!v.invalid && t("Enter a work email that ends in @scopesky.iq.", "أدخل بريد عمل ينتهي بـ ‎@scopesky.iq.")} />
        <FluidInput type="tel" dir="ltr" label={t("Phone", "الهاتف")} />
        <FluidInput type="tel" dir="ltr" label={t("Extension", "التحويلة")} />
      </FluidForm>
    ),
  },
  "input-group": {
    controls: [{ name: "variant", type: "select", options: ["web address", "amount", "with button"], default: "web address" }],
    render: (v, { t }) => {
      const inp = "min-w-0 flex-1 bg-transparent px-3 text-sm text-ink placeholder:text-placeholder focus:outline-none";
      if (v.variant === "amount")
        return (
          <div className="w-full max-w-[300px]">
            <p className="mb-2 text-sm font-medium text-heading">{t("Amount", "المبلغ")}</p>
            <InputGroup prefix="IQD" suffix=".000">
              <input aria-label={t("Amount", "المبلغ")} inputMode="decimal" dir="ltr" placeholder="0" className={inp} />
            </InputGroup>
            <p className="mt-1.5 text-xs text-ink-3">{t("Fees are added at checkout.", "تُضاف الرسوم عند الدفع.")}</p>
          </div>
        );
      if (v.variant === "with button")
        return (
          <div className="w-full max-w-[360px]">
            <p className="mb-2 text-sm font-medium text-heading">{t("Promo code", "رمز الخصم")}</p>
            <InputGroup className="overflow-hidden">
              <input aria-label={t("Promo code", "رمز الخصم")} dir="ltr" placeholder="SKY10" className={`${inp} uppercase`} />
              <Button size="md" className="h-auto rounded-none">
                {t("Apply", "تطبيق")}
              </Button>
            </InputGroup>
            <p className="mt-1.5 text-xs text-ink-3">{t("Try SKY10", "جرّب SKY10")}</p>
          </div>
        );
      return (
        <div className="w-full max-w-[440px]">
          <p className="mb-2 text-sm font-medium text-heading">{t("Website address", "عنوان الموقع")}</p>
          <InputGroup prefix="https://" suffix=".scopesky.iq" className="[direction:ltr]">
            <input aria-label={t("Website address", "عنوان الموقع")} placeholder="portal" className={inp} />
          </InputGroup>
          <p className="mt-1.5 text-xs text-ink-3">{t("Letters, numbers and dashes only.", "أحرف وأرقام وشرطات فقط.")}</p>
        </div>
      );
    },
  },
  "input-otp": {
    controls: [
      { name: "length", type: "select", options: ["4", "6"], default: "6" },
      { name: "masked", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <InputOTP
        key={v.length as string}
        length={Number(v.length)}
        masked={!!v.masked}
        label={t("Enter the code we sent to +964 770 ••• 4567", "أدخل الرمز المرسل إلى ‎+964 770 ••• 4567")}
        helper={t("Didn’t get it?", "لم يصلك الرمز؟")}
        footer={
          <Link href="#" className="text-xs">
            {t("Resend code", "إعادة إرسال الرمز")}
          </Link>
        }
      />
    ),
  },
  questionnaire: {
    controls: [
      { name: "title", type: "text", default: "How was the new portal?" },
      { name: "showProgress", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <State name="survey" initial={{ i: 0, a: {} as Record<number, string | string[]> }}>
        {({ i, a }, set) => {
          const Q = [
            { k: "scale", q: t("How easy was it to find what you needed?", "ما مدى سهولة العثور على ما تحتاجه؟") },
            { k: "radio", q: t("How often do you use the portal?", "كم مرة تستخدم البوابة؟"), o: [t("Every day", "كل يوم"), t("Every week", "كل أسبوع"), t("Every month", "كل شهر"), t("This was my first time", "هذه أول مرة")] },
            { k: "check", q: t("What did you use it for?", "لماذا استخدمتها؟"), o: [t("Tracking a request", "متابعة طلب"), t("Uploading documents", "رفع مستندات"), t("Paying fees", "دفع الرسوم"), t("Booking an appointment", "حجز موعد")] },
            { k: "text", q: t("Anything we should improve?", "هل هناك ما يجب تحسينه؟") },
          ];
          const ans = (val: string | string[]) => set({ i, a: { ...a, [i]: val } });
          const q = Q[i];
          const opt = "flex cursor-pointer items-center gap-2.5 rounded-box border border-line-2 px-3.5 py-2.5 text-sm text-ink transition-colors hover:bg-hover has-[:checked]:border-primary has-[:checked]:bg-ss-blue-50 dark:has-[:checked]:bg-info-bg";
          return (
            <div className="w-full max-w-[500px] rounded-box border border-line bg-bg p-[22px]">
              <h3 className="mb-3 text-lg font-normal text-heading">{v.title === "How was the new portal?" ? t("How was the new portal?", "ما رأيك في البوابة الجديدة؟") : (v.title as string)}</h3>
              {v.showProgress && (
                <>
                  <div className="h-1.5 overflow-hidden rounded-full bg-layer-hover">
                    <div className="h-full rounded-full bg-primary transition-[width] duration-300 ease-standard" style={{ width: `${(Math.min(i, Q.length) / Q.length) * 100}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-ink-3">{i < Q.length ? t(`Question ${i + 1} of ${Q.length}`, `السؤال ${i + 1} من ${Q.length}`) : t("Done", "تم")}</p>
                </>
              )}
              <div className="min-h-[170px]" aria-live="polite">
                {!q ? (
                  <div className="py-5 text-center">
                    <CheckCircle2 className="mx-auto size-10 animate-pop text-success" />
                    <h4 className="mt-2 text-base font-medium text-heading">{t("Thank you!", "شكرًا لك!")}</h4>
                    <p className="mt-1 text-sm text-ink-2">
                      {t("Your answers: ", "إجاباتك: ")}
                      {Object.values(a).flat().filter(Boolean).join(" · ")}
                    </p>
                  </div>
                ) : (
                  <>
                    <h4 id="qz-h" className="mb-3 mt-4 text-base font-medium text-heading">
                      {q.q}
                    </h4>
                    {q.k === "scale" && (
                      <>
                        <div role="group" aria-labelledby="qz-h" className="flex gap-1.5">
                          {["1", "2", "3", "4", "5"].map((n) => (
                            <button
                              key={n}
                              type="button"
                              aria-pressed={a[i] === n}
                              onClick={() => ans(n)}
                              className={`h-11 flex-1 rounded-box border text-[15px] transition-all duration-[110ms] ${a[i] === n ? "-translate-y-0.5 border-primary bg-primary text-white" : "border-line-2 bg-bg text-ink hover:bg-hover"}`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                        <div className="mt-1.5 flex justify-between text-xs text-ink-3">
                          <span>{t("Very hard", "صعب جدًا")}</span>
                          <span>{t("Very easy", "سهل جدًا")}</span>
                        </div>
                      </>
                    )}
                    {q.k === "radio" && (
                      <div role="radiogroup" aria-labelledby="qz-h" className="grid gap-2">
                        {q.o!.map((o) => (
                          <label key={o} className={opt}>
                            <input type="radio" name="qz-r" checked={a[i] === o} onChange={() => ans(o)} className="accent-[var(--primary)]" />
                            {o}
                          </label>
                        ))}
                      </div>
                    )}
                    {q.k === "check" && (
                      <div role="group" aria-labelledby="qz-h" className="grid gap-2">
                        {q.o!.map((o) => {
                          const cur = (a[i] as string[] | undefined) ?? [];
                          return (
                            <label key={o} className={opt}>
                              <input type="checkbox" checked={cur.includes(o)} onChange={() => ans(cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o])} className="accent-[var(--primary)]" />
                              {o}
                            </label>
                          );
                        })}
                      </div>
                    )}
                    {q.k === "text" && <TextArea hideLabel label={q.q} value={(a[i] as string) ?? ""} onChange={(e) => ans(e.target.value)} placeholder={t("Optional", "اختياري")} />}
                  </>
                )}
              </div>
              <div className="mt-[18px] flex justify-between">
                {q ? (
                  <>
                    <Button kind="ghost" size="md" disabled={i === 0} onClick={() => set({ i: i - 1, a })}>
                      <span className="inline-flex items-center gap-2">
                        <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
                        {t("Back", "رجوع")}
                      </span>
                    </Button>
                    <Button size="md" icon={i < Q.length - 1 ? <ArrowRight className="rtl:-scale-x-100" /> : undefined} onClick={() => set({ i: i + 1, a })}>
                      {i === Q.length - 1 ? t("Submit", "إرسال") : t("Next", "التالي")}
                    </Button>
                  </>
                ) : (
                  <Button size="md" className="ms-auto" onClick={() => set({ i: 0, a: {} })}>
                    {t("Start again", "ابدأ من جديد")}
                  </Button>
                )}
              </div>
            </div>
          );
        }}
      </State>
    ),
  },

  /* Selection */
  dropdown: {
    controls: [
      { name: "label", type: "text", default: "Priority" },
      { name: "state", type: "select", options: ["default", "invalid", "disabled"], default: "default" },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[280px]">
        <Dropdown
          label={v.label === "Priority" ? t("Priority", "الأولوية") : (v.label as string)}
          placeholder={t("Choose a priority", "اختر الأولوية")}
          options={[
            { value: "low", label: t("Low", "منخفضة") },
            { value: "normal", label: t("Normal", "عادية") },
            { value: "high", label: t("High", "عالية") },
            { value: "urgent", label: t("Urgent", "عاجلة") },
          ]}
          disabled={v.state === "disabled"}
          invalid={v.state === "invalid" && t("Choose a priority.", "اختر الأولوية.")}
        />
      </div>
    ),
    minH: 320,
    layout: "start",
  },
  select: {
    controls: [
      { name: "label", type: "text", default: "Document type" },
      { name: "state", type: "select", options: ["default", "invalid", "disabled"], default: "default" },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[300px]">
        <Select
          label={v.label === "Document type" ? t("Document type", "نوع المستند") : (v.label as string)}
          placeholder={t("Choose a type", "اختر النوع")}
          options={[t("Incoming letter", "كتاب وارد"), t("Outgoing letter", "كتاب صادر"), t("Memo", "مذكرة"), t("Contract", "عقد"), t("Invoice", "فاتورة"), t("Report", "تقرير")]}
          disabled={v.state === "disabled"}
          invalid={v.state === "invalid" && t("Choose a document type.", "اختر نوع المستند.")}
        />
      </div>
    ),
  },
  checkbox: {
    controls: [
      { name: "legend", type: "text", default: "Notify me about" },
      { name: "selectAll", type: "boolean", default: true },
      { name: "disabledItem", type: "boolean", default: true },
      { name: "invalid", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <State name="checked" initial={[true, false, true, false]}>
        {(c, s) => {
          const items = [t("New letters", "الكتب الجديدة"), t("Replies to my letters", "الردود على كتبي"), t("Approvals waiting for me", "الموافقات بانتظاري"), t("Weekly summary", "الملخص الأسبوعي")];
          const live = items.map((_, i) => !(v.disabledItem && i === 3));
          const on = c.filter((x, i) => x && live[i]).length;
          const total = live.filter(Boolean).length;
          const boxes = items.map((it, i) => (
            <Checkbox key={it} label={it} checked={c[i]} disabled={!live[i]} onCheckedChange={(x) => s(c.map((y, j) => (j === i ? x : y)))} />
          ));
          return (
            <fieldset className="m-0 grid gap-3 border-0 p-0">
              <legend className="mb-2.5 p-0 text-sm font-medium text-heading">{v.legend === "Notify me about" ? t("Notify me about", "أبلغني عن") : (v.legend as string)}</legend>
              {v.selectAll ? (
                <>
                  <Checkbox label={t("Select all", "تحديد الكل")} checked={on === total} indeterminate={on > 0 && on < total} onCheckedChange={(x) => s(c.map((y, j) => (live[j] ? x : y)))} />
                  <div className="grid gap-3 ps-7">{boxes}</div>
                </>
              ) : (
                boxes
              )}
              {v.invalid && <p className="flex animate-msg-in items-center gap-1.5 text-xs text-danger-text">{t("Choose at least one.", "اختر خيارًا واحدًا على الأقل.")}</p>}
            </fieldset>
          );
        }}
      </State>
    ),
  },
  "radio-button": {
    controls: [
      { name: "legend", type: "text", default: "Delivery method" },
      { name: "orientation", type: "select", options: ["vertical", "horizontal"], default: "vertical" },
      { name: "disabledItem", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <State name="delivery" initial="office">
        {(val, s) => (
          <RadioGroup
            legend={v.legend === "Delivery method" ? t("Delivery method", "طريقة التسليم") : (v.legend as string)}
            orientation={v.orientation as "vertical"}
            options={[
              { value: "office", label: t("Collect from the office", "الاستلام من المكتب") },
              { value: "courier", label: t("Courier to my address", "توصيل إلى عنواني") },
              { value: "email", label: t("Email a PDF copy", "إرسال نسخة PDF بالبريد"), disabled: !!v.disabledItem },
            ]}
            value={val}
            onValueChange={s}
          />
        )}
      </State>
    ),
  },
  toggle: {
    controls: [
      { name: "label", type: "text", default: "Urgent" },
      { name: "layout", type: "select", options: ["pill group", "single"], default: "pill group" },
      { name: "size", type: "select", options: ["md", "sm"], default: "md" },
      { name: "disabled", type: "boolean", default: false },
    ],
    render: (v, { t }) => {
      const label = v.label === "Urgent" ? t("Urgent", "عاجل") : (v.label as string);
      const one = (l: string, on: boolean, chip: boolean) => (
        <Toggle key={l} layout={chip ? "chip" : "inline"} label={l} defaultChecked={on} size={v.size as "md"} disabled={!!v.disabled} onText={t("On", "تشغيل")} offText={t("Off", "إيقاف")} />
      );
      if (v.layout === "single") return one(label, true, false);
      return (
        <div className="flex flex-wrap gap-2.5">
          {one(t("Needs a reply", "يتطلب رد"), false, true)}
          {one(label, true, true)}
          {one(t("Important", "مهم"), false, true)}
        </div>
      );
    },
  },
  "content-switcher": {
    controls: [
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "icons", type: "boolean", default: false },
      { name: "count", type: "select", options: ["2", "3", "4"], default: "3" },
    ],
    render: (v, { t }) => {
      const opts = [
        { value: "list", label: t("List", "قائمة") },
        { value: "grid", label: t("Grid", "شبكة") },
        { value: "chart", label: t("Chart", "مخطط") },
        { value: "calendar", label: t("Calendar", "تقويم") },
      ].slice(0, Number(v.count));
      const files = [t("Annual report", "التقرير السنوي"), t("Budget 2027", "موازنة 2027"), t("Staff list", "قائمة الموظفين")];
      return (
        <State name="view" initial="list">
          {(cur, s) => (
            <div className="flex flex-col items-start">
              <ContentSwitcher
                label={t("View", "العرض")}
                size={v.size as "md"}
                options={opts}
                iconOnly={!!v.icons}
                icons={v.icons ? { list: <ListIcon />, grid: <LayoutGrid />, chart: <ChartColumn />, calendar: <Calendar /> } : undefined}
                value={cur}
                onValueChange={s}
              />
              <div role="tabpanel" className="mt-3.5 w-full max-w-[440px] animate-msg-in" key={cur}>
                {cur === "list" && (
                  <ul className="m-0 list-none overflow-hidden rounded-box border border-line bg-bg p-0">
                    {files.map((f, i) => (
                      <li key={f} className={`flex items-center gap-3 px-4 py-2.5 text-sm text-ink ${i ? "border-t border-line" : ""}`}>
                        <FileText className="size-4 text-ink-2" />
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                {cur === "grid" && (
                  <div className="grid grid-cols-3 gap-2">
                    {files.map((f) => (
                      <div key={f} className="flex flex-col items-center gap-2 rounded-box border border-line bg-bg p-4 text-center text-xs text-ink">
                        <FileText className="size-6 text-ink-2" />
                        {f}
                      </div>
                    ))}
                  </div>
                )}
                {cur === "chart" && (
                  <div className="flex h-28 items-end gap-3 rounded-box border border-line bg-bg p-4">
                    {[40, 72, 55, 90, 64, 80].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t-md bg-primary/80" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                )}
                {cur === "calendar" && <p className="text-sm text-ink-2">{t("No meetings this week.", "لا اجتماعات هذا الأسبوع.")}</p>}
              </div>
            </div>
          )}
        </State>
      );
    },
  },

  /* Feedback */
  notification: {
    controls: [
      { name: "kind", type: "select", options: ["info", "success", "warning", "error"], default: "info" },
      { name: "variant", type: "select", options: ["inline", "toast"], default: "inline" },
      { name: "title", type: "text", default: "Scheduled maintenance" },
      { name: "text", type: "text", default: "The archive will be read-only on Friday from 10 pm." },
      { name: "action", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <State name="shown" initial={true}>
        {(shown, set) =>
          shown ? (
            <div className="w-full max-w-[560px]">
              <Notification
                kind={v.kind as Kind}
                variant={v.variant as "inline"}
                title={v.title === "Scheduled maintenance" ? t("Scheduled maintenance", "صيانة مجدولة") : (v.title as string)}
                subtitle={
                  <>
                    {v.text === "The archive will be read-only on Friday from 10 pm." ? t("The archive will be read-only on Friday from 10 pm.", "سيكون الأرشيف للقراءة فقط يوم الجمعة من الساعة 10 مساءً.") : (v.text as string)}
                    {v.action && v.variant === "inline" && (
                      <>
                        {" "}
                        <Link href="#">{t("View details", "عرض التفاصيل")}</Link>
                      </>
                    )}
                  </>
                }
                actionText={v.action && v.variant === "toast" ? t("Undo", "تراجع") : undefined}
                onAction={v.action && v.variant === "toast" ? () => {} : undefined}
                timestamp={v.variant === "toast" ? t("Just now", "الآن") : undefined}
                onClose={() => set(false)}
              />
            </div>
          ) : (
            <Button kind="ghost" size="sm" onClick={() => set(true)}>
              {t("Show again", "إظهار مجددًا")}
            </Button>
          )
        }
      </State>
    ),
  },
  modal: {
    controls: [
      { name: "kind", type: "select", options: ["confirm delete", "rename", "success", "form", "passive", "long content"], default: "confirm delete" },
      { name: "size", type: "select", options: ["xs", "sm", "md"], default: "xs" },
      { name: "icon", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <State name="open" initial={false}>
        {(open, set) => {
          const k = v.kind as string;
          const danger = k === "confirm delete";
          const icon = !v.icon ? false : danger ? <Trash2 /> : k === "rename" ? <Pencil /> : k === "success" ? undefined : k === "form" ? <Folder /> : undefined;
          return (
            <>
              <Button size="md" kind={danger ? "danger" : "primary"} onClick={() => set(true)}>
                {danger ? t("Delete record", "حذف السجل") : t("Open modal", "فتح النافذة")}
              </Button>
              <Modal
                open={open}
                onOpenChange={set}
                onPrimaryClick={() => set(false)}
                danger={danger}
                tone={k === "success" ? "success" : undefined}
                icon={icon}
                size={v.size as "sm"}
                heading={
                  danger
                    ? t("Delete this record?", "حذف هذا السجل؟")
                    : k === "rename"
                      ? t("Rename dashboard", "إعادة تسمية اللوحة")
                      : k === "success"
                        ? t("Request submitted", "تم إرسال الطلب")
                        : k === "passive"
                          ? t("Session ending soon", "الجلسة على وشك الانتهاء")
                          : k === "long content"
                            ? t("Retention policy", "سياسة الحفظ")
                            : t("New folder", "مجلد جديد")
                }
                primaryText={
                  danger ? t("Delete", "حذف") : k === "rename" ? t("Save", "حفظ") : k === "success" ? t("Done", "تم") : k === "long content" ? t("Accept", "موافقة") : t("Create folder", "إنشاء المجلد")
                }
                secondaryText={k === "long content" ? t("Decline", "رفض") : k === "success" ? t("View request", "عرض الطلب") : t("Cancel", "إلغاء")}
                footer={k === "passive" ? null : undefined}
              >
                {danger ? (
                  t("This can’t be undone. The record and its history will be permanently removed.", "لا يمكن التراجع عن هذا الإجراء. سيُحذف السجل وكل سجله نهائيًا.")
                ) : k === "rename" ? (
                  <div className="grid gap-3">
                    <p>{t("Everyone in your team sees the new name.", "يرى كل فريقك الاسم الجديد.")}</p>
                    <TextInput label={t("Name", "الاسم")} defaultValue={t("Network overview", "نظرة عامة على الشبكة")} />
                  </div>
                ) : k === "success" ? (
                  t("We’ll email you when an engineer is assigned. Your reference is SKY-REQ-20418.", "سنراسلك عند تعيين مهندس. رقمك المرجعي SKY-REQ-20418.")
                ) : k === "passive" ? (
                <p>{t("Your session will end in 5 minutes because you’ve been inactive. Save your work.", "ستنتهي جلستك بعد 5 دقائق بسبب عدم النشاط. احفظ عملك.")}</p>
              ) : v.kind === "long content" ? (
                <div className="flex flex-col gap-3">
                  {Array.from({ length: 12 }, (_, i) => (
                    <p key={i}>
                      {i + 1}. {t("Records are kept for the period set in the retention schedule. Requests to destroy them early must be approved by the archive manager.", "تُحفظ السجلات للمدة المحددة في جدول الحفظ. تتطلب طلبات الإتلاف المبكر موافقة مدير الأرشيف.")}
                    </p>
                  ))}
                </div>
              ) : (
                <div className="grid gap-3.5">
                  <TextInput label={t("Folder name", "اسم المجلد")} defaultValue={t("Contracts 2027", "عقود 2027")} />
                  <TextArea label={t("Description", "الوصف")} placeholder={t("Optional", "اختياري")} rows={3} />
                </div>
              )}
              </Modal>
            </>
          );
        }}
      </State>
    ),
  },
  "progress-bar": {
    controls: [
      { name: "label", type: "text", default: "Uploading archive" },
      { name: "mode", type: "select", options: ["determinate", "indeterminate"], default: "determinate" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "outcome", type: "select", options: ["success", "error"], default: "success" },
    ],
    render: (v, { t }) => <ProgressDemo key={`${v.mode}${v.outcome}`} label={v.label === "Uploading archive" ? t("Uploading archive", "رفع الأرشيف") : (v.label as string)} indeterminate={v.mode === "indeterminate"} size={v.size as "md"} fail={v.outcome === "error"} t={t} />,
  },
  "progress-indicator": {
    controls: [
      { name: "orientation", type: "select", options: ["horizontal", "vertical"], default: "horizontal" },
      { name: "size", type: "select", options: ["sm", "lg"], default: "sm" },
      { name: "titles", type: "boolean", default: true },
      { name: "error", type: "boolean", default: false },
    ],
    render: (v, { t }) => {
      const steps = [
        [t("Choose plan", "اختيار الباقة"), t("Speed and data", "السرعة والبيانات")],
        [t("Your details", "معلوماتك"), t("Name and contact", "الاسم ووسيلة التواصل")],
        [t("Documents", "المستندات"), t("Optional", "اختياري")],
        [t("Review", "المراجعة"), t("Confirm and submit", "التأكيد والإرسال")],
      ];
      return (
        <State name="step" initial={1}>
          {(cur, set) => (
            <div className="flex w-full flex-col items-center gap-[22px]">
              <ProgressIndicator
                vertical={v.orientation === "vertical"}
                size={v.size as "sm"}
                current={cur}
                onStepClick={set}
                steps={steps.map(([label, note], i) => ({ label: v.titles ? label : <span className="sr-only">{label}</span>, note: v.titles ? note : undefined, invalid: !!v.error && i === 2 }))}
              />
              <div className="flex gap-2">
                <Button kind="tertiary" size="md" disabled={cur === 0} onClick={() => set(cur - 1)}>
                  <span className="inline-flex items-center gap-2">
                    <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
                    {t("Back", "رجوع")}
                  </span>
                </Button>
                <Button size="md" icon={cur < steps.length - 1 ? <ArrowRight className="rtl:-scale-x-100" /> : undefined} onClick={() => set(cur >= steps.length ? 0 : cur + 1)}>
                  {cur >= steps.length ? t("Start over", "ابدأ من جديد") : cur === steps.length - 1 ? t("Submit", "إرسال") : t("Next", "التالي")}
                </Button>
              </div>
            </div>
          )}
        </State>
      );
    },
  },
  loading: {
    controls: [
      { name: "variant", type: "select", options: ["luma", "spinner", "inline", "dots", "button"], default: "luma" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "label", type: "text", default: "Loading your services…" },
    ],
    render: (v, { t }) => {
      const label = v.label === "Loading your services…" ? t("Loading your services…", "جارٍ تحميل خدماتك…") : (v.label as string);
      if (v.variant === "luma") return <Loading variant="luma" size={v.size as "md"} label={label} showLabel={!!label} />;
      if (v.variant === "spinner") return <Loading size={v.size === "sm" ? "small" : "large"} label={label} showLabel={!!label && v.size !== "sm"} />;
      if (v.variant === "dots") return <Loading variant="dots" label={t("Thinking…", "جارٍ التفكير…")} showLabel />;
      if (v.variant === "button")
        return (
          <State name="busy" initial={false}>
            {(busy, set) => (
              <Button
                size="md"
                disabled={busy}
                aria-busy={busy}
                onClick={() => {
                  set(true);
                  setTimeout(() => set(false), 1800);
                }}
              >
                <span className="inline-flex items-center gap-2">
                  {busy && <Loading size="small" label="" className="[&_svg]:text-current" />}
                  {busy ? t("Generating…", "جارٍ الإنشاء…") : t("Generate report", "إنشاء التقرير")}
                </span>
              </Button>
            )}
          </State>
        );
      return (
        <State name="progress" initial={0}>
          {(s, set) => (
            <div className="flex flex-col items-start gap-3">
              <InlineLoading state={s === 0 ? "active" : s === 1 ? "finished" : "error"} text={s === 0 ? t("Loading letters…", "جارٍ تحميل الكتب…") : s === 1 ? t("Letters loaded", "تم تحميل الكتب") : t("Couldn’t load letters", "تعذّر تحميل الكتب")} />
              <Button kind="tertiary" size="sm" onClick={() => set((s + 1) % 3)}>
                {t("Next state", "الحالة التالية")}
              </Button>
            </div>
          )}
        </State>
      );
    },
  },
  skeleton: {
    controls: [{ name: "layout", type: "select", options: ["card", "list", "table"], default: "card" }],
    render: (v, { t }) => <SkeletonDemo key={v.layout as string} layout={v.layout as "card"} t={t} />,
  },
  tooltip: {
    controls: [
      { name: "text", type: "text", default: "Download as PDF" },
      { name: "placement", type: "select", options: ["top", "bottom"], default: "top" },
    ],
    render: (v, { t }) => {
      const text = v.text === "Download as PDF" ? t("Download as PDF", "تنزيل بصيغة PDF") : (v.text as string);
      return (
        <div className="flex gap-4">
          <Tooltip label={text} side={v.placement as "top"}>
            <Button kind="ghost" iconOnly icon={<Download />} size="lg">
              {text}
            </Button>
          </Tooltip>
          <Tooltip label={text.replace("PDF", "Excel")} side={v.placement as "top"}>
            <Button kind="ghost" iconOnly icon={<Grid3x3 />} size="lg">
              {text.replace("PDF", "Excel")}
            </Button>
          </Tooltip>
        </div>
      );
    },
    minH: 200,
  },
  toggletip: {
    controls: [{ name: "withLink", type: "boolean", default: true }],
    render: (v, { t }) => (
      <div className="flex items-center gap-2 text-sm text-ink">
        <span className="font-medium">{t("Retention class", "فئة الحفظ")}</span>
        <Toggletip label={t("More information", "مزيد من المعلومات")}>
          <p className="text-[13px]">{t("Class A records are kept for 10 years, class B for 5 years, class C for 1 year.", "تُحفظ سجلات الفئة أ لمدة 10 سنوات، والفئة ب 5 سنوات، والفئة ج سنة واحدة.")}</p>
          {v.withLink && (
            <a href="#" onClick={(e) => e.preventDefault()} className="mt-2.5 inline-block text-[13px] text-[#65c0e9] underline">
              {t("Read the retention schedule", "اقرأ جدول الحفظ")}
            </a>
          )}
        </Toggletip>
      </div>
    ),
    minH: 260,
  },
  "definition-tooltip": {
    controls: [
      { name: "term", type: "text", default: "retention period" },
      { name: "definition", type: "text", default: "How long a record must be kept before it can be destroyed." },
    ],
    render: (v, { t }) => (
      <p className="max-w-[440px] text-[15px] leading-[1.7] text-ink">
        {t("Each archive box has a ", "لكل صندوق أرشيف ")}
        <DefinitionTooltip
          term={v.term === "retention period" ? t("retention period", "مدة الحفظ") : (v.term as string)}
          definition={v.definition === "How long a record must be kept before it can be destroyed." ? t("How long a record must be kept before it can be destroyed.", "المدة التي يجب حفظ السجل خلالها قبل إتلافه.") : (v.definition as string)}
        />
        {t(" printed on its label. Boxes past it go to review.", " مطبوعة على ملصقه. تُحال الصناديق المنتهية إلى المراجعة.")}
      </p>
    ),
    minH: 200,
  },
  popover: {
    controls: [{ name: "content", type: "select", options: ["settings", "details"], default: "settings" }],
    render: (v, { t }) => (
      <Popover
        label={t("Display settings", "إعدادات العرض")}
        trigger={(p) => (
          <Button size="md" kind="tertiary" {...p}>
            <span className="inline-flex items-center gap-2">
              <Settings aria-hidden className="size-4" />
              {t("Display settings", "إعدادات العرض")}
            </span>
          </Button>
        )}
      >
        {v.content === "settings" ? (
          <>
            <p className="font-semibold text-heading">{t("Display", "العرض")}</p>
            <div className="mt-3 grid gap-3">
              {[t("Show row numbers", "إظهار أرقام الصفوف"), t("Compact rows", "صفوف مضغوطة"), t("Highlight unread", "تمييز غير المقروء")].map((x, i) => (
                <Toggle key={x} layout="inline" size="sm" label={x} defaultChecked={i !== 1} onText="" offText="" className="justify-between" />
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="font-semibold text-heading">{t("Letter 2026/1184", "الكتاب 2026/1184")}</p>
            <dl className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13px]">
              <dt className="text-ink-3">{t("From", "من")}</dt>
              <dd>{t("Ministry of Finance", "وزارة المالية")}</dd>
              <dt className="text-ink-3">{t("Date", "التاريخ")}</dt>
              <dd>2026-11-24</dd>
              <dt className="text-ink-3">{t("Status", "الحالة")}</dt>
              <dd>
                <Tag type="warm" size="sm">
                  {t("In progress", "قيد التنفيذ")}
                </Tag>
              </dd>
            </dl>
          </>
        )}
      </Popover>
    ),
    // Trigger at the top with room below, so the open popover isn't clipped by the preview frame.
    layout: "start",
    minH: 360,
  },
  "ai-label": {
    controls: [
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "kind", type: "select", options: ["default", "inline"], default: "default" },
    ],
    render: (v, { t }) => (
      <div className="w-full max-w-[460px] rounded-box border border-line bg-bg p-4">
        <div className="flex items-center justify-between gap-4">
          <b className="font-semibold text-heading">{t("Smart summary", "الملخص الذكي")}</b>
          <AILabel size={v.size as "md"} inline={v.kind === "inline"} title={t("Written by AI", "كُتب بالذكاء الاصطناعي")}>
            <p className="text-[13px] text-ink-2">{t("This summary was generated from the letter and its replies. Check it before acting on it.", "أُنشئ هذا الملخص من الكتاب والردود عليه. تحقق منه قبل الاعتماد عليه.")}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12.5px]">
              <dt className="text-ink-3">{t("Model", "النموذج")}</dt>
              <dd>ScopeSky Assist</dd>
              <dt className="text-ink-3">{t("Sources", "المصادر")}</dt>
              <dd>{t("Letter + 3 replies", "الكتاب + 3 ردود")}</dd>
              <dt className="text-ink-3">{t("Confidence", "الثقة")}</dt>
              <dd>{t("High", "عالية")}</dd>
            </dl>
          </AILabel>
        </div>
        <p className="mt-2.5 text-ink-2">
          {t("The sender asks for the 2027 budget figures by 15 December. Finance has already replied with a draft; Legal still needs to approve the contract clause in section 4.", "يطلب المرسل أرقام موازنة 2027 قبل 15 كانون الأول. ردّت المالية بمسودة، ولا تزال القانونية بحاجة للموافقة على بند العقد في القسم 4.")}
        </p>
      </div>
    ),
    minH: 340,
  },
  empty: {
    controls: [
      { name: "kind", type: "select", options: ["first use", "no results", "error", "no access"], default: "first use" },
      { name: "action", type: "boolean", default: true },
    ],
    render: (v, { t }) => {
      const k = {
        "first use": [<Inbox key="i" />, t("No letters yet", "لا توجد كتب بعد"), t("Letters you archive will appear here. Start by archiving the first one.", "ستظهر هنا الكتب التي تؤرشفها. ابدأ بأرشفة أول كتاب."), t("Archive a letter", "أرشفة كتاب")],
        "no results": [<FileSearch key="i" />, t("No results for “budget 2019”", "لا توجد نتائج لـ “موازنة 2019”"), t("Check the spelling or remove a filter.", "تحقق من الإملاء أو أزل أحد عوامل التصفية."), t("Clear filters", "مسح عوامل التصفية")],
        error: [<AlertTriangle key="i" />, t("We couldn’t load the letters", "تعذر تحميل الكتب"), t("The connection dropped. Your work is safe.", "انقطع الاتصال. عملك محفوظ."), t("Try again", "أعد المحاولة")],
        "no access": [<Lock key="i" />, t("You don’t have access", "ليس لديك صلاحية"), t("Ask the archive manager to add you to this folder.", "اطلب من مدير الأرشيف إضافتك إلى هذا المجلد."), t("Request access", "طلب صلاحية")],
      }[v.kind as "error"];
      return (
        <Empty
          tone={v.kind === "error" ? "error" : "default"}
          icon={k[0]}
          title={k[1]}
          body={k[2]}
          action={
            v.action ? (
              <Button size="md">
                <span className="inline-flex items-center gap-2">
                  {v.kind === "first use" && <Plus aria-hidden className="size-4" />}
                  {v.kind === "error" && <RotateCcw aria-hidden className="size-4" />}
                  {k[3]}
                </span>
              </Button>
            ) : undefined
          }
        />
      );
    },
  },
  /* Navigation */
  "ui-shell": {
    controls: [
      { name: "collapsed", type: "boolean", default: false },
      { name: "header", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <UIShell
        key={String(v.collapsed)}
        product="SCOPESKY DMS"
        homeHref="#"
        hideHeader={!v.header}
        defaultNavOpen={!v.collapsed}
        actions={
          <>
            <UIShellAction label={t("Search", "بحث")} icon={<SearchIcon />} />
            <UIShellAction label={t("Notifications", "الإشعارات")} icon={<Bell />} />
          </>
        }
        defaultActiveItem="dashboard"
        navItems={[
          { id: "dashboard", label: t("Dashboard", "الرئيسية"), icon: <House /> },
          {
            id: "archive",
            label: t("Archive", "الأرشيف"),
            icon: <Inbox />,
            defaultOpen: true,
            children: [
              { id: "incoming", label: t("Incoming", "الوارد") },
              { id: "outgoing", label: t("Outgoing", "الصادر") },
              { id: "minutes", label: t("Minutes", "المحاضر") },
            ],
          },
          {
            id: "users",
            label: t("Users", "المستخدمون"),
            icon: <Users />,
            children: [
              { id: "all-users", label: t("All users", "كل المستخدمين") },
              { id: "roles", label: t("Roles", "الأدوار") },
            ],
          },
          { id: "values", label: t("Values", "القيم"), icon: <Layers /> },
          { id: "settings", label: t("Settings", "الإعدادات"), icon: <Settings /> },
        ]}
      >
        <h4 className="mb-1.5 text-xl font-normal text-heading">{t("Dashboard", "الرئيسية")}</h4>
        <p className="text-ink-2">{t("Choose an item in the side menu.", "اختر عنصرًا من القائمة الجانبية.")}</p>
      </UIShell>
    ),
    layout: "stretch",
  },
  tabs: {
    controls: [
      { name: "style", type: "select", options: ["line", "contained"], default: "line" },
      { name: "icons", type: "boolean", default: false },
      { name: "count", type: "select", options: ["2", "3", "4", "5", "6"], default: "4" },
      { name: "disabledTab", type: "boolean", default: false },
    ],
    render: (v, { t }) => {
      const all = [
        [<FileText key="i" />, t("Details", "التفاصيل"), t("Letter 2026/1184 from the Ministry of Finance, received 24 November.", "الكتاب 2026/1184 من وزارة المالية، ورد في 24 تشرين الثاني.")],
        [<Paperclip key="i" />, t("Attachments", "المرفقات"), t("3 files: the letter scan, the budget table and a signed annex.", "3 ملفات: صورة الكتاب وجدول الموازنة وملحق موقّع.")],
        [<Layers key="i" />, t("Routing", "التوجيه"), t("Sent to Finance and Legal for action.", "أُرسل إلى المالية والقانونية لاتخاذ الإجراء.")],
        [<History key="i" />, t("History", "السجل"), t("Created, routed, replied — 3 events.", "أُنشئ ووُجّه ورُدّ عليه — 3 أحداث.")],
        [<Users key="i" />, t("Access", "الصلاحيات"), t("Visible to the archive team and both departments.", "مرئي لفريق الأرشيف والقسمين.")],
        [<Settings key="i" />, t("Settings", "الإعدادات"), t("Retention class A (10 years).", "فئة الحفظ أ (10 سنوات).")],
      ] as const;
      const list = all.slice(0, Number(v.count));
      return (
        <div className="w-full max-w-[560px]">
          <Tabs
            key={`${v.style}${v.count}`}
            variant={v.style as "line"}
            label={t("Letter sections", "أقسام الكتاب")}
            tabs={list.map(([icon, label, body], i) => ({
              label: (
                <>
                  {v.icons && icon}
                  {label}
                  {i === 1 && (
                    <Tag type="blue" size="sm">
                      3
                    </Tag>
                  )}
                </>
              ),
              content: body,
              disabled: !!v.disabledTab && i === list.length - 1,
            }))}
          />
        </div>
      );
    },
  },
  breadcrumb: {
    controls: [
      { name: "depth", type: "select", options: ["2", "3", "4", "5", "6", "7"], default: "5" },
      { name: "collapse", type: "boolean", default: true },
      { name: "size", type: "select", options: ["sm", "md"], default: "md" },
    ],
    render: (v, { t }) => {
      const all = [t("Archive", "الأرشيف"), "2026", t("Incoming", "الوارد"), t("Ministry of Finance", "وزارة المالية"), t("Budget", "الموازنة"), t("Letter 2026/1184", "الكتاب 2026/1184"), t("Attachments", "المرفقات")];
      const d = Number(v.depth);
      const path = [...all.slice(0, d - 1), all[6]];
      return <Breadcrumb key={`${d}${v.collapse}`} size={v.size as "md"} maxItems={v.collapse ? 4 : undefined} items={path.map((label, i) => (i === path.length - 1 ? label : { label, href: "#" }))} />;
    },
  },
  pagination: {
    controls: [
      { name: "total", type: "select", options: ["48", "248", "1000"], default: "248" },
      { name: "pageSize", type: "select", options: ["10", "25", "50", "100"], default: "10" },
    ],
    render: (v) => (
      <div className="w-full">
        <Pagination key={`${v.total}${v.pageSize}`} total={Number(v.total)} defaultPageSize={Number(v.pageSize)} pageSizes={[10, 25, 50, 100]} />
      </div>
    ),
    layout: "stretch",
  },
  "pagination-nav": {
    controls: [
      { name: "style", type: "select", options: ["dots", "numbers"], default: "dots" },
      { name: "count", type: "select", options: ["3", "6", "9", "12"], default: "6" },
    ],
    render: (v, { t }) => (
      <State name="page" initial={1}>
        {(p, set) => (
          <div className="flex flex-col items-center gap-4">
            <PaginationNav variant={v.style as "dots"} pages={Number(v.count)} page={Math.min(p, Number(v.count))} onPageChange={set} />
            <p className="text-sm text-ink-2">{t(`Page ${Math.min(p, Number(v.count))} of ${v.count}`, `الصفحة ${Math.min(p, Number(v.count))} من ${v.count}`)}</p>
          </div>
        )}
      </State>
    ),
  },
  command: {
    controls: [{ name: "shortcuts", type: "boolean", default: true }],
    render: (v, { t }) => {
      const k = (s: string) => (v.shortcuts ? s : undefined);
      return (
        <div className="w-full max-w-[480px]">
          <Command
            groups={[
              {
                heading: t("Suggestions", "اقتراحات"),
                items: [
                  { label: t("Archive a new letter", "أرشفة كتاب جديد"), icon: <Plus />, shortcut: k("N") },
                  { label: t("Search letters", "البحث في الكتب"), icon: <SearchIcon />, shortcut: k("/") },
                ],
              },
              {
                heading: t("Go to", "انتقال إلى"),
                items: [
                  { label: t("Incoming letters", "الكتب الواردة"), icon: <Inbox />, shortcut: k("G I") },
                  { label: t("Users", "المستخدمون"), icon: <Users />, shortcut: k("G U") },
                  { label: t("Settings", "الإعدادات"), icon: <Settings />, shortcut: k("G S") },
                ],
              },
              {
                heading: t("Actions", "إجراءات"),
                items: [
                  { label: t("Switch theme", "تبديل السمة"), icon: <Moon /> },
                  { label: t("Export report", "تصدير التقرير"), icon: <Download /> },
                  { label: t("Sign out", "تسجيل الخروج"), icon: <LogOut /> },
                ],
              },
            ]}
            placeholder={t("Type a command or search…", "اكتب أمرًا أو ابحث…")}
            emptyText={t("No commands match.", "لا توجد أوامر مطابقة.")}
          />
        </div>
      );
    },
  },
  "context-menu": {
    controls: [
      { name: "shortcuts", type: "boolean", default: true },
      { name: "danger", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <ContextMenuArea
        label={t("File actions", "إجراءات الملف")}
        className="flex h-[200px] w-full max-w-[520px] select-none flex-col items-center justify-center gap-2 rounded-box border-[1.5px] border-dashed border-line-2 bg-bg p-4 text-center text-sm text-ink-2"
        items={[
          { label: t("Open", "فتح"), shortcut: v.shortcuts ? "Enter" : undefined },
          { label: t("Open in new tab", "فتح في تبويب جديد"), shortcut: v.shortcuts ? "Ctrl Enter" : undefined },
          { label: t("Copy link", "نسخ الرابط"), shortcut: v.shortcuts ? "Ctrl C" : undefined },
          { label: "d1", divider: true },
          { label: t("Rename", "إعادة التسمية"), shortcut: v.shortcuts ? "F2" : undefined },
          { label: t("Move to…", "نقل إلى…") },
          ...(v.danger ? [{ label: "d2", divider: true }, { label: t("Delete", "حذف"), danger: true, shortcut: v.shortcuts ? "Del" : undefined }] : []),
        ]}
      >
        <FileText aria-hidden className="size-6" />
        <span>{t("Right-click or long-press here", "انقر بالزر الأيمن أو اضغط مطولًا هنا")}</span>
      </ContextMenuArea>
    ),
    minH: 340,
  },
  menubar: {
    render: (_, { t }) => (
      <Menubar
        label={t("Editor", "المحرر")}
        menus={[
          { label: t("File", "ملف"), items: [{ label: t("New letter", "كتاب جديد"), shortcut: "Ctrl N" }, { label: t("Open…", "فتح…"), shortcut: "Ctrl O" }, { label: "d", divider: true }, { label: t("Print", "طباعة"), shortcut: "Ctrl P" }] },
          { label: t("Edit", "تحرير"), items: [{ label: t("Undo", "تراجع"), shortcut: "Ctrl Z" }, { label: t("Redo", "إعادة"), shortcut: "Ctrl Y" }, { label: "d", divider: true }, { label: t("Find", "بحث"), shortcut: "Ctrl F" }] },
          { label: t("View", "عرض"), items: [{ label: t("Row numbers", "أرقام الصفوف") }, { label: t("Grid lines", "خطوط الشبكة") }, { label: "d", divider: true }, { label: t("Zoom in", "تكبير"), shortcut: "Ctrl +" }] },
          { label: t("Help", "مساعدة"), items: [{ label: t("Keyboard shortcuts", "اختصارات لوحة المفاتيح"), shortcut: "?" }, { label: t("About", "حول") }] },
        ]}
      />
    ),
    minH: 300,
  },
  "navigation-menu": {
    render: (_, { t }) => (
      <NavigationMenu
        label={t("Main", "الرئيسية")}
        items={[
          {
            label: t("Plans", "الباقات"),
            links: [
              { title: t("Home plans", "باقات المنازل"), body: t("Fiber and wireless plans for every home.", "باقات ألياف ولاسلكي لكل منزل."), href: "#" },
              { title: t("Business plans", "باقات الأعمال"), body: t("Dedicated lines with a service agreement.", "خطوط مخصصة مع اتفاقية خدمة."), href: "#" },
              { title: t("Compare plans", "مقارنة الباقات"), body: t("Speeds, prices and data side by side.", "السرعات والأسعار والبيانات جنبًا إلى جنب."), href: "#" },
            ],
          },
          {
            label: t("Support", "الدعم"),
            links: [
              { title: t("Help center", "مركز المساعدة"), body: t("Guides and answers.", "أدلة وإجابات."), href: "#" },
              { title: t("Report an outage", "الإبلاغ عن انقطاع"), body: t("Tell us what stopped working.", "أخبرنا بما توقف عن العمل."), href: "#" },
              { title: t("Track a request", "تتبع طلب"), body: t("See where your request is.", "اعرف أين وصل طلبك."), href: "#" },
              { title: t("Contact us", "تواصل معنا"), body: t("Call, chat or visit an office.", "اتصل أو راسلنا أو زر أحد المكاتب."), href: "#" },
            ],
          },
          { label: t("Coverage map", "خريطة التغطية"), href: "#" },
          { label: t("Business", "الأعمال"), href: "#" },
        ]}
      />
    ),
    minH: 360,
    layout: "start",
  },
  /* Data display */
  "data-table": {
    controls: [
      { name: "tone", type: "select", options: ["grey", "sky"], default: "grey" },
      { name: "size", type: "select", options: ["sm", "md", "lg", "xl"], default: "lg" },
      { name: "zebra", type: "boolean", default: true },
      { name: "selectable", type: "boolean", default: true },
      { name: "toolbar", type: "boolean", default: true },
    ],
    render: (v, { t }) => <LettersTable t={t} size={v.size as "lg"} tone={v.tone as "grey"} zebra={!!v.zebra} selectable={!!v.selectable} toolbar={!!v.toolbar} />,
    layout: "stretch",
  },
  "filter-bar": {
    controls: [{ name: "withTable", type: "boolean", default: true, label: "Show the table" }],
    render: (v, { t }) => <FilterBarDemo t={t} withTable={!!v.withTable} />,
    layout: "stretch",
    minH: 420,
  },
  "structured-list": {
    controls: [
      { name: "selectable", type: "boolean", default: true },
      { name: "condensed", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <StructuredList
        selectable={!!v.selectable}
        label={t("Plan", "الخطة")}
        getRowId={(r) => r.plan}
        defaultValue={t("Standard", "قياسي")}
        className={v.condensed ? "[&_[role=row]>span]:py-2 [&_label>span]:py-2" : undefined}
        columns={[
          { key: "plan", header: t("Plan", "الخطة") },
          { key: "storage", header: t("Storage", "التخزين") },
          { key: "support", header: t("Support", "الدعم") },
          { key: "price", header: t("Price", "السعر") },
        ]}
        rows={[
          { plan: t("Basic", "أساسي"), storage: "5 GB", support: t("Email", "البريد"), price: t("Free", "مجاني") },
          { plan: t("Standard", "قياسي"), storage: "50 GB", support: t("Email and chat", "البريد والمحادثة"), price: "25,000 IQD" },
          { plan: t("Enterprise", "مؤسسي"), storage: "1 TB", support: t("24/7 phone", "هاتف على مدار الساعة"), price: t("Contact us", "تواصل معنا") },
        ]}
      />
    ),
  },
  "contained-list": {
    controls: [
      { name: "title", type: "text", default: "Recipients" },
      { name: "search", type: "boolean", default: true },
      { name: "kind", type: "select", options: ["on-page", "disclosed"], default: "on-page" },
    ],
    render: (v, { t }) => (
      <State name="recipients" initial={[t("Finance", "المالية"), t("Legal", "القانونية"), t("Human resources", "الموارد البشرية"), t("IT", "تقنية المعلومات")]}>
        {(list, set) => (
          <ContainedList
            label={v.title === "Recipients" ? t("Recipients", "المستلمون") : (v.title as string)}
            items={list}
            icon={<Folder />}
            searchable={!!v.search}
            disclosed={v.kind === "disclosed"}
            onRemove={(id) => set(list.filter((x) => x !== id))}
            emptyText={t("No recipients. Add a department.", "لا مستلمين. أضف قسمًا.")}
            action={
              <Button
                kind="ghost"
                size="sm"
                onClick={() => {
                  const extra = [t("Planning", "التخطيط"), t("Archive", "الأرشيف"), t("Procurement", "المشتريات"), t("Media", "الإعلام")];
                  const next = extra.find((x) => !list.includes(x));
                  if (next) set([next, ...list]);
                }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Plus className="size-4" />
                  {t("Add", "إضافة")}
                </span>
              </Button>
            }
          />
        )}
      </State>
    ),
  },
  list: {
    controls: [
      { name: "type", type: "select", options: ["unordered", "ordered", "checklist"], default: "unordered" },
      { name: "nested", type: "boolean", default: true },
    ],
    render: (v, { t }) => {
      const a = [t("Scan the letter", "امسح الكتاب ضوئيًا"), t("Enter its details", "أدخل بياناته"), t("Route it to departments", "أحِله إلى الأقسام"), t("Archive it", "أرشفه")];
      if (v.type === "checklist")
        return (
          <ul className="grid gap-2">
            {a.map((x, i) => (
              <li key={x} className="has-[:checked]:[&_span]:text-ink-3 has-[:checked]:[&_span]:line-through">
                <Checkbox label={x} defaultChecked={i < 1} />
              </li>
            ))}
          </ul>
        );
      return <List ordered={v.type === "ordered"} items={v.nested ? [a[0], a[1], { text: a[2], children: [t("Finance", "المالية"), t("Legal", "القانونية")] }, a[3]] : a} />;
    },
    layout: "start",
  },
  "tree-view": {
    controls: [
      { name: "size", type: "select", options: ["sm", "md"], default: "md" },
    ],
    render: (v, { t }) => (
      <TreeView
        label={t("Archive", "الأرشيف")}
        className={v.size === "sm" ? "[&_button]:h-[26px] [&_button]:text-[13px]" : undefined}
        defaultExpanded={["archive", "minutes"]}
        nodes={[
          {
            id: "archive",
            label: t("Archive", "الأرشيف"),
            children: [
              {
                label: "2026",
                children: [
                  { label: t("Incoming", "الوارد"), children: [{ label: t("Letter 1184.pdf", "الكتاب 1184.pdf") }, { label: t("Letter 1183.pdf", "الكتاب 1183.pdf") }] },
                  { label: t("Outgoing", "الصادر"), children: [{ label: t("Reply 0451.pdf", "الرد 0451.pdf") }] },
                ],
              },
              { label: "2025", children: [{ label: t("Contracts", "العقود"), children: [{ label: t("Supply contract.docx", "عقد التوريد.docx") }] }] },
            ],
          },
          { id: "minutes", label: t("Minutes", "المحاضر"), children: [{ label: t("Board meeting 11-20.pdf", "اجتماع المجلس 11-20.pdf") }] },
        ]}
      />
    ),
  },
  tile: {
    controls: [
      { name: "type", type: "select", options: ["clickable", "selectable", "expandable"], default: "selectable" },
      { name: "multi", type: "boolean", default: false, label: "Selectable: allow several" },
    ],
    render: (v, { t }) => {
      if (v.type === "expandable")
        return (
          <div className="w-full max-w-[560px]">
            <Tile variant="expandable" icon={<Info />} title={t("Retention classes", "فئات الحفظ")} body={t("Click to see the periods", "انقر لرؤية المدد")}>
              {t("A: 10 years · B: 5 years · C: 1 year. Classes are set when a letter is archived and can be changed by the archive manager.", "أ: 10 سنوات · ب: 5 سنوات · ج: سنة. تُحدد الفئة عند الأرشفة ويمكن لمدير الأرشيف تغييرها.")}
            </Tile>
          </div>
        );
      const tiles: [ReactNode, string, string][] = [
        [<FileText key="l" />, t("Letter", "كتاب"), t("Incoming or outgoing", "وارد أو صادر")],
        [<Users key="m" />, t("Minute", "محضر"), t("Meeting record", "محضر اجتماع")],
        [<Archive key="c" />, t("Contract", "عقد"), t("Signed agreement", "اتفاقية موقعة")],
      ];
      return (
        <State name="sel" initial={[] as number[]}>
          {(sel, set) => (
            <div role={v.type === "selectable" && !v.multi ? "radiogroup" : undefined} aria-label={t("Document type", "نوع المستند")} className="grid w-full max-w-[560px] grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-2.5">
              {tiles.map(([icon, title, body], i) => (
                <Tile
                  key={title}
                  icon={icon}
                  title={title}
                  body={body}
                  variant={v.type as "selectable"}
                  radio={!v.multi}
                  selected={sel.includes(i)}
                  onSelectedChange={(s) => set(v.multi ? (s ? [...sel, i] : sel.filter((x) => x !== i)) : [i])}
                />
              ))}
            </div>
          )}
        </State>
      );
    },
  },
  accordion: {
    controls: [
      { name: "mode", type: "select", options: ["multiple", "single"], default: "single" },
      { name: "align", type: "select", options: ["end", "start"], default: "end" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "flush", type: "boolean", default: false },
    ],
    render: (v, { t }) => <Accordion items={faq(t)} defaultValue={["0"]} multiple={v.mode === "multiple"} align={v.align as "end"} size={v.size as "md"} flush={!!v.flush} />,
  },
  tag: {
    controls: [
      { name: "type", type: "select", options: ["status", "dismissible", "selectable"], default: "status" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "solid", type: "boolean", default: false },
      { name: "dot", type: "boolean", default: false },
    ],
    render: (v, { t }) => {
      const size = v.size as "md";
      if (v.type === "dismissible")
        return (
          <State name="tags" initial={[t("Finance", "المالية"), "2026", t("Urgent", "عاجل"), "PDF"]}>
            {(list, set) => (
              <div className="flex flex-col items-center gap-4">
                <div className="flex flex-wrap justify-center gap-2">
                  {list.map((x) => (
                    <Tag key={x} type="blue" size={size} onDismiss={() => set(list.filter((y) => y !== x))}>
                      {x}
                    </Tag>
                  ))}
                </div>
                <Button kind="ghost" size="sm" onClick={() => set([t("Finance", "المالية"), "2026", t("Urgent", "عاجل"), "PDF"])}>
                  {t("Reset", "إعادة")}
                </Button>
              </div>
            )}
          </State>
        );
      if (v.type === "selectable")
        return (
          <State name="topics" initial={[t("Budget", "الموازنة")]}>
            {(sel, set) => (
              <div role="group" aria-label={t("Topics", "المواضيع")} className="flex flex-wrap justify-center gap-2">
                {[t("Contracts", "العقود"), t("Budget", "الموازنة"), t("HR", "الموارد البشرية"), t("IT", "تقنية المعلومات"), t("Legal", "القانونية")].map((x) => (
                  <Tag key={x} size={size} selected={sel.includes(x)} onSelectedChange={() => set(sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x])}>
                    {x}
                  </Tag>
                ))}
              </div>
            )}
          </State>
        );
      const st: [TagType, string][] = [
        ["green", t("Active", "نشط")],
        ["warm", t("In progress", "قيد التنفيذ")],
        ["red", t("On hold", "متوقف")],
        ["blue", t("New", "جديد")],
        ["gray", t("Draft", "مسودة")],
      ];
      return (
        <div className="flex flex-wrap justify-center gap-2">
          {st.map(([type, label]) => (
            <Tag key={label} type={type} size={size} solid={!!v.solid} dot={!!v.dot}>
              {label}
            </Tag>
          ))}
        </div>
      );
    },
  },
  "code-snippet": {
    controls: [
      { name: "variant", type: "select", options: ["single", "multi"], default: "multi" },
      { name: "wrap", type: "boolean", default: false },
    ],
    render: (v) => (
      <CodeSnippet
        type={v.variant as "multi"}
        wrap={!!v.wrap}
        code={
          v.variant === "single"
            ? "npm install @scopesky/ui"
            : `import { Button, DataTable } from '@scopesky/ui';\nimport '@scopesky/ui/styles.css';\n\nexport function Letters({ rows }) {\n  return (\n    <DataTable\n      data={rows}\n      columns={columns}\n      tone="sky"\n      zebra\n    />\n  );\n}\n\n// RTL: wrap the app in <html dir="rtl" lang="ar">`
        }
      />
    ),
  },
  attachment: {
    controls: [
      { name: "layout", type: "select", options: ["card", "chip"], default: "card" },
      { name: "removable", type: "boolean", default: true },
      { name: "uploading", type: "boolean", default: false },
    ],
    render: (v, { t }) => (
      <State name="files" initial={[[t("Letter_1184.pdf", "كتاب_1184.pdf"), "1.2 MB"], [t("Budget_2027.xlsx", "موازنة_2027.xlsx"), "340 KB"], ["Scan_0042.jpg", "820 KB"]]}>
        {(files, set) => (
          <div className="flex flex-wrap justify-center gap-2.5">
            {files.map(([name, size]) => (
              <Attachment key={name} name={name} meta={size} layout={v.layout as "card"} onDownload={() => {}} onRemove={v.removable ? () => set(files.filter((f) => f[0] !== name)) : undefined} />
            ))}
            {v.uploading && <UploadingAttachment name={t("Annex.docx", "ملحق.docx")} layout={v.layout as "card"} />}
          </div>
        )}
      </State>
    ),
  },
  avatar: {
    controls: [
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "shape", type: "select", options: ["circle", "square"], default: "circle" },
      { name: "status", type: "select", options: ["none", "online", "away", "busy", "offline"], default: "online" },
      { name: "group", type: "boolean", default: true },
    ],
    render: (v, { t }) => {
      const names: [string, string][] = [
        [t("Ahmed Kareem", "أحمد كريم"), "AK"],
        [t("Sara Ali", "سارة علي"), "SA"],
        [t("Omar Hassan", "عمر حسن"), "OH"],
        [t("Noor Jaber", "نور جابر"), "NJ"],
      ];
      const st = v.status === "none" ? undefined : (v.status as "online");
      return (
        <div className="flex flex-wrap items-center justify-center gap-6">
          {names.slice(0, 1).map(([n, ini], i) => (
            <Avatar key={n} name={n} initials={t(ini, n.split(" ").map((w) => w[0]).join(" "))} size={v.size as "md"} shape={v.shape as "circle"} status={i === 0 ? st : undefined} />
          ))}
          {v.group && <AvatarGroup names={[...names.map((n) => n[0]), "Huda Saleh", "Yusuf Nouri", "Layla Abbas", "Mustafa Adel", "Zainab Kadhim"]} max={4} size={v.size as "md"} />}
        </div>
      );
    },
  },
  carousel: {
    controls: [
      { name: "autoplay", type: "boolean", default: true },
      { name: "loop", type: "boolean", default: true },
      { name: "perView", type: "select", options: ["1", "2"], default: "1" },
    ],
    render: (v, { t }) => <CarouselDemo t={t} autoplay={!!v.autoplay} loop={!!v.loop} perView={+v.perView} />,
  },
  chart: {
    controls: [
      { name: "type", type: "select", options: ["line", "donut", "bars", "bar list", "scatter", "correlation"], default: "line" },
      { name: "tableToggle", type: "boolean", default: true },
      { name: "footer", type: "boolean", default: false },
    ],
    render: (v, { t }) => {
      const common = { tableToggle: !!v.tableToggle, className: "w-full max-w-[680px]" };
      switch (v.type) {
        case "donut":
          return (
            <DonutChart
              {...common}
              title={t("Subscribers by plan", "المشتركون حسب الباقة")}
              description={t("Active lines on 1 November 2026", "الخطوط الفعالة في 1 تشرين الثاني 2026")}
              data={subscribers(t)}
              nameKey="plan"
              valueKey="lines"
              centerLabel={t("subscribers", "مشترك")}
              footer={v.footer ? t("Home fiber grew 3 points since last quarter.", "نمت الألياف المنزلية 3 نقاط منذ الربع الماضي.") : undefined}
            />
          );
        case "bars":
          return (
            <BarChart
              {...common}
              title={t("New business by governorate", "الأعمال الجديدة حسب المحافظة")}
              description={t("January to October, 2026 against 2025", "كانون الثاني إلى تشرين الأول، 2026 مقابل 2025")}
              data={governorates(t)}
              categoryKey="name"
              series={[
                { key: "y2026", label: "2026" },
                { key: "y2025", label: "2025" },
              ]}
              showChange
              footer={v.footer ? t("Every governorate grew; Nineveh grew fastest.", "نمت كل المحافظات، ونينوى الأسرع.") : undefined}
            />
          );
        case "bar list":
          return (
            <BarList
              {...common}
              title={t("Support tickets by reason", "تذاكر الدعم حسب السبب")}
              description={t("Last 30 days", "آخر 30 يومًا")}
              data={tickets(t)}
              nameKey="reason"
              valueKey="count"
              footer={v.footer ? t("1,360 tickets · median first reply 2 h 10 min", "1,360 تذكرة · متوسط أول رد ساعتان و10 دقائق") : undefined}
            />
          );
        case "scatter":
          return (
            <ScatterChart
              {...common}
              title={t("Speed and satisfaction", "السرعة والرضا")}
              description={t("38 customers surveyed in October", "38 عميلًا في استبيان تشرين الأول")}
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
              footer={v.footer ? t("Faster lines report higher satisfaction.", "الخطوط الأسرع تسجل رضا أعلى.") : undefined}
            />
          );
        case "correlation":
          return (
            <CorrelationMatrix
              {...common}
              title={t("How service metrics move together", "كيف تتحرك مقاييس الخدمة معًا")}
              description={t("Pearson r across 1,240 business lines", "معامل بيرسون عبر 1,240 خط أعمال")}
              labels={metricLabels(t)}
              values={metricMatrix}
              footer={v.footer ? t("Satisfaction tracks speed most closely.", "الرضا يتبع السرعة أكثر من غيرها.") : undefined}
            />
          );
        default:
          return (
            <LineChart
              {...common}
              title={t("Network traffic", "حركة الشبكة")}
              description={t("Terabytes per month, last 12 months", "تيرابايت شهريًا، آخر 12 شهرًا")}
              data={traffic(t)}
              xKey="month"
              series={[
                { key: "downloads", label: t("Downloads", "التنزيل") },
                { key: "uploads", label: t("Uploads", "الرفع") },
              ]}
              valueFormatter={tb}
              footer={v.footer ? t("Downloads are up 87% on a year ago.", "التنزيل أعلى بنسبة 87% عن العام الماضي.") : undefined}
            />
          );
      }
    },
    layout: "stretch",
  },
  item: {
    controls: [
      { name: "variant", type: "select", options: ["default", "outline", "muted"], default: "outline" },
      { name: "size", type: "select", options: ["sm", "md"], default: "md" },
      { name: "media", type: "select", options: ["icon", "none"], default: "icon" },
    ],
    render: (v, { t }) => (
      <div className="grid w-full max-w-[460px] gap-2">
        {(
          [
            [<Bell key="b" />, t("Notifications", "الإشعارات"), t("Email and in-app alerts", "البريد والتنبيهات داخل النظام")],
            [<Lock key="l" />, t("Security", "الأمان"), t("Password and two-step sign-in", "كلمة المرور والتحقق بخطوتين")],
            [<Globe key="g" />, t("Language", "اللغة"), t("Arabic", "العربية")],
          ] as [ReactNode, string, string][]
        ).map(([icon, title, desc]) => (
          <Item key={title} variant={v.variant as "outline"} size={v.size as "md"} icon={v.media === "icon" ? icon : undefined} title={title} description={desc} onClick={() => {}} />
        ))}
      </div>
    ),
  },
  kbd: {
    controls: [{ name: "combo", type: "select", options: ["Ctrl K", "Shift Enter", "Alt ↑"], default: "Ctrl K" }],
    render: (v, { t }) => <KbdDemo t={t} combo={v.combo as string} />,
  },

  /* Overlays */
  "alert-dialog": {
    controls: [
      { name: "kind", type: "select", options: ["danger", "confirm", "type to confirm"], default: "danger" },
      { name: "size", type: "select", options: ["default", "sm"], default: "default" },
      { name: "media", type: "boolean", default: true },
      { name: "closeButton", type: "boolean", default: false },
    ],
    render: (v, { t }) => <AlertDialogDemo t={t} kind={v.kind as string} size={v.size as "sm"} media={!!v.media} closeButton={!!v.closeButton} />,
    layout: "stretch",
  },
  drawer: {
    controls: [{ name: "size", type: "select", options: ["sm", "md", "lg"], default: "sm" }],
    render: (v, { t }) => <DrawerDemo t={t} size={v.size as "sm"} />,
  },
  "hover-card": {
    controls: [
      { name: "openDelay", type: "select", options: ["200", "400", "700"], default: "400" },
      { name: "closeDelay", type: "select", options: ["100", "200", "400"], default: "200" },
    ],
    render: (v, { t }) => (
      <p className="m-0 max-w-[440px] text-[15px] leading-[1.7] text-ink">
        {t("Contact ", "تواصل مع ")}
        <HoverCard
          openDelay={+v.openDelay}
          closeDelay={+v.closeDelay}
          trigger={
            <a href="#" onClick={(e) => e.preventDefault()} className="text-link hover:underline">
              @scopesky
            </a>
          }
        >
          <div className="flex gap-3">
            <span className="inline-grid size-10 shrink-0 place-items-center rounded-full bg-ss-navy font-semibold text-white">SS</span>
            <div>
              <b className="text-[15px] text-heading">ScopeSky Communications</b>
              <p className="text-[13px] text-ink-3">@scopesky</p>
              <p className="mb-1.5 mt-2 text-[13px] text-ink-2">{t("Fast, reliable internet for every home and business.", "إنترنت سريع وموثوق لكل منزل وعمل.")}</p>
              <p className="flex items-center gap-1.5 text-xs text-ink-3">
                <Calendar className="size-3.5" />
                {t("Joined December 2021", "انضم في كانون الأول 2021")}
              </p>
            </div>
          </div>
        </HoverCard>
        {t(" or the ", " أو ")}
        <HoverCard
          openDelay={+v.openDelay}
          closeDelay={+v.closeDelay}
          className="w-[280px]"
          trigger={
            <a href="#" onClick={(e) => e.preventDefault()} className="text-link hover:underline">
              {t("Legal department", "القسم القانوني")}
            </a>
          }
        >
          <b className="text-[15px] text-heading">{t("Legal department", "القسم القانوني")}</b>
          <p className="text-[13px] text-ink-3">{t("7 people · 12 open letters", "7 أشخاص · 12 كتابًا مفتوحًا")}</p>
          <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-layer-hover">
            <span className="block h-full w-[64%] rounded-full bg-primary" />
          </span>
          <p className="mt-1 text-[13px] text-ink-3">{t("64% answered on time this month", "64% أُجيب في الوقت هذا الشهر")}</p>
        </HoverCard>
        .
      </p>
    ),
    minH: 300,
  },
  sheet: {
    controls: [
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "side", type: "select", options: ["center", "right", "left"], default: "center" },
    ],
    render: (v, { t }) => <SheetDemo t={t} size={v.size as "md"} side={v.side as "center"} />,
  },

  /* Layout */
  "aspect-ratio": {
    controls: [
      { name: "ratio", type: "select", options: ["16:9", "4:3", "1:1", "3:4", "21:9"], default: "16:9" },
    ],
    render: (v, { t }) => (
      <State name="ar" initial={{ ratio: "", width: 70 }}>
        {(s, set) => {
          const ratio = s.ratio || (v.ratio as string);
          const [a, b] = ratio.split(":").map(Number);
          return (
            <div className="grid w-full justify-items-center gap-3">
              <div style={{ width: `${s.width}%` }} className="transition-[width] duration-150">
                <AspectRatio ratio={a / b} className="transition-[aspect-ratio] duration-[240ms] ease-expressive">
                  <div className="grid size-full place-items-center bg-[linear-gradient(135deg,var(--ss-blue-300),var(--ss-navy))] text-[22px] font-semibold text-white">{ratio}</div>
                </AspectRatio>
              </div>
              <label className="flex items-center gap-2 text-xs text-ink-2">
                {t("Width", "العرض")}
                <input type="range" min={20} max={100} value={s.width} onChange={(e) => set({ ...s, width: +e.target.value })} className="accent-[var(--primary)]" />
              </label>
              <div className="flex flex-wrap justify-center gap-2">
                {["16:9", "4:3", "1:1", "3:4", "21:9"].map((r) => (
                  <Tag key={r} selected={r === ratio} onSelectedChange={() => set({ ...s, ratio: r })}>
                    {r}
                  </Tag>
                ))}
              </div>
            </div>
          );
        }}
      </State>
    ),
  },
  collapsible: {
    controls: [
      { name: "open", type: "boolean", default: false, label: "Start open" },
      { name: "trigger", type: "select", options: ["text", "icon"], default: "text" },
    ],
    render: (v, { t }) => (
      <Collapsible key={String(v.open)} defaultOpen={!!v.open} trigger={v.trigger as "text"} title={t("3 people can see this letter", "3 أشخاص يمكنهم رؤية هذا الكتاب")} showText={t("Show who", "إظهار الأسماء")} hideText={t("Hide", "إخفاء")}>
        <List items={[t("Sara Ali — Archive", "سارة علي — الأرشيف"), t("Omar Hassan — Finance", "عمر حسن — المالية"), t("Noor Jaber — Legal", "نور جابر — القانونية")]} />
      </Collapsible>
    ),
  },
  resizable: {
    controls: [{ name: "direction", type: "select", options: ["horizontal", "vertical"], default: "horizontal" }],
    render: (v, { t }) => (
      <Resizable
        direction={v.direction as "horizontal"}
        start={
          <>
            <h4 className="mb-1.5 text-sm font-semibold text-heading">{t("Letters", "الكتب")}</h4>
            {[1184, 1183, 1182, 1181].map((n) => (
              <div key={n} className="border-b border-line py-1.5 text-ink-2">
                2026/{n}
              </div>
            ))}
          </>
        }
        end={
          <>
            <h4 className="mb-1.5 text-sm font-semibold text-heading">{t("Preview", "المعاينة")}</h4>
            <p className="text-ink-2">{t("The selected letter shows here. Drag the handle to give it more room.", "يظهر الكتاب المحدد هنا. اسحب المقبض لإعطائه مساحة أكبر.")}</p>
          </>
        }
      />
    ),
    layout: "stretch",
  },
  "scroll-area": {
    controls: [
      { name: "height", type: "select", options: ["160", "220", "300"], default: "220" },
      { name: "fades", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <ScrollArea className="w-full max-w-[380px]" maxHeight={+v.height} fades={!!v.fades} label={t("Activity", "النشاط")}>
        {Array.from({ length: 18 }, (_, i) => (
          <div key={i} className="border-t border-line px-4 py-2.5 text-sm first:border-t-0">
            <b className="font-medium text-ink">
              {t("Letter 2026/", "الكتاب 2026/")}
              {1184 - i}
            </b>
            <p className="text-[13px] text-ink-3">{[t("Routed to Finance", "أُحيل إلى المالية"), t("Reply received", "وصل الرد"), t("Archived", "تمت الأرشفة")][i % 3]}</p>
          </div>
        ))}
      </ScrollArea>
    ),
  },
  separator: {
    controls: [
      { name: "orientation", type: "select", options: ["horizontal", "vertical"], default: "horizontal" },
      { name: "label", type: "text", default: "" },
      { name: "decorative", type: "boolean", default: true },
    ],
    render: (v, { t }) => {
      if (v.orientation === "vertical")
        return (
          <div className="flex h-7 items-center gap-3 text-sm">
            {[t("Inbox", "الوارد"), t("Sent", "المرسل"), t("Archive", "الأرشيف")].map((x, i) => (
              <span key={x} className="flex h-full items-center gap-3">
                {i > 0 && <Separator orientation="vertical" decorative={!!v.decorative} />}
                <Link href="#" onClick={(e) => e.preventDefault()}>
                  {x}
                </Link>
              </span>
            ))}
          </div>
        );
      return (
        <div className="grid w-full max-w-[400px] gap-3.5 text-sm">
          <div>
            <b className="font-semibold text-heading">{t("Account", "الحساب")}</b>
            <p className="text-[13px] text-ink-3">{t("Name, email, password", "الاسم والبريد وكلمة المرور")}</p>
          </div>
          <Separator label={(v.label as string) || undefined} decorative={!!v.decorative} />
          <div>
            <b className="font-semibold text-heading">{t("Notifications", "الإشعارات")}</b>
            <p className="text-[13px] text-ink-3">{t("What we tell you about", "ما نبلغك به")}</p>
          </div>
        </div>
      );
    },
  },

  /* Conversation */
  bubble: {
    controls: [
      { name: "ticks", type: "boolean", default: true, label: "Delivery ticks" },
      { name: "autoReply", type: "boolean", default: true, label: "Get a reply" },
    ],
    render: (v, { t }) => <BubbleDemo t={t} ticks={!!v.ticks} autoReply={!!v.autoReply} />,
  },
  marker: {
    controls: [{ name: "kind", type: "select", options: ["date", "unread", "event"], default: "unread" }],
    render: (v, { t }) => (
      <div className="flex w-full max-w-[480px] flex-col gap-2.5">
        <Bubble>{t("Can you check the annex?", "هل يمكنك مراجعة الملحق؟")}</Bubble>
        {v.kind === "date" ? (
          <Marker>{t("Today", "اليوم")}</Marker>
        ) : v.kind === "event" ? (
          <Marker variant="event" icon={<Share2 />}>
            {t("Sara routed this to Legal · 10:15", "أحالت سارة هذا إلى القانونية · 10:15")}
          </Marker>
        ) : (
          <Marker variant="unread">{t("2 new messages", "رسالتان جديدتان")}</Marker>
        )}
        <Bubble>{t("The numbers in table 2 changed.", "تغيرت الأرقام في الجدول 2.")}</Bubble>
        <Bubble>{t("Updated file attached.", "الملف المحدث مرفق.")}</Bubble>
      </div>
    ),
  },
  message: {
    controls: [
      { name: "author", type: "select", options: ["person", "AI"], default: "AI" },
      { name: "collapsed", type: "boolean", default: true, label: "Collapse long text" },
    ],
    render: (v, { t }) => {
      const ai = v.author === "AI";
      return (
        <Message
          key={`${v.author}${v.collapsed}`}
          ai={ai}
          collapsible={!!v.collapsed}
          name={ai ? t("Smart reply", "الرد الذكي") : t("Omar Hassan", "عمر حسن")}
          time="10:21"
          actions={
            ai && (
              <Button size="sm" kind="tertiary">
                {t("Use this reply", "استخدم هذا الرد")}
              </Button>
            )
          }
        >
          {t(
            "Suggested reply: Thank you for your letter. The Finance department has prepared the 2027 budget figures you requested and attached them in the table below. Legal will confirm the contract clause in section 4 by Thursday. Please let us know if you need the figures in another format.",
            "الرد المقترح: شكرًا على كتابكم. أعدّت دائرة المالية أرقام موازنة 2027 المطلوبة وأرفقتها في الجدول أدناه. ستؤكد القانونية بند العقد في القسم 4 قبل يوم الخميس. يرجى إعلامنا إن احتجتم الأرقام بصيغة أخرى.",
          )}
        </Message>
      );
    },
  },
  "message-scroller": {
    controls: [
      { name: "height", type: "select", options: ["220", "280", "360"], default: "280" },
      { name: "live", type: "boolean", default: true, label: "Keep receiving messages" },
    ],
    render: (v, { t }) => <ScrollerDemo key={String(v.live)} t={t} height={+v.height} live={!!v.live} />,
  },
  trace: {
    controls: [
      { name: "fail", type: "boolean", default: false, label: "Make step 3 fail" },
      { name: "autoCollapse", type: "boolean", default: true, label: "Collapse when done" },
    ],
    render: (v, { t }) => <TraceDemo key={`${v.fail}${v.autoCollapse}`} t={t} fail={!!v.fail} autoCollapse={!!v.autoCollapse} />,
  },
  /* ---------- per-chart pages: the Chart demo with its type fixed ---------- */
  "line-chart": {
    controls: [{ name: "tableToggle", type: "boolean", default: true }, { name: "footer", type: "boolean", default: false }],
    render: (v, ctx) => demos.chart.render({ ...v, type: "line" }, ctx),
    layout: "stretch",
  },
  "donut-chart": {
    controls: [{ name: "tableToggle", type: "boolean", default: true }, { name: "footer", type: "boolean", default: false }],
    render: (v, ctx) => demos.chart.render({ ...v, type: "donut" }, ctx),
    layout: "stretch",
  },
  "bar-chart": {
    controls: [{ name: "tableToggle", type: "boolean", default: true }, { name: "footer", type: "boolean", default: false }],
    render: (v, ctx) => demos.chart.render({ ...v, type: "bars" }, ctx),
    layout: "stretch",
  },
  "bar-list": {
    controls: [{ name: "tableToggle", type: "boolean", default: true }, { name: "footer", type: "boolean", default: false }],
    render: (v, ctx) => demos.chart.render({ ...v, type: "bar list" }, ctx),
    layout: "stretch",
  },
  "scatter-chart": {
    controls: [{ name: "tableToggle", type: "boolean", default: true }, { name: "footer", type: "boolean", default: false }],
    render: (v, ctx) => demos.chart.render({ ...v, type: "scatter" }, ctx),
    layout: "stretch",
  },
  "correlation-matrix": {
    controls: [{ name: "tableToggle", type: "boolean", default: true }, { name: "footer", type: "boolean", default: false }],
    render: (v, ctx) => demos.chart.render({ ...v, type: "correlation" }, ctx),
    layout: "stretch",
  },

  /* ---------- workflow ---------- */
  "search-dropdown": {
    controls: [
      { name: "grouped", type: "boolean", default: true },
      { name: "recent", type: "boolean", default: true, label: "Recent searches" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
    ],
    render: (v, { t }) => (
      <State name="recent" initial={recentSearches(t)}>
        {(recent, setRecent) => (
          <SearchDropdown
            label={t("Search letters, minutes and pages", "ابحث في الكتب والمحاضر والصفحات")}
            items={searchItems(t)}
            groups={v.grouped ? searchGroups(t) : undefined}
            recent={v.recent ? recent : []}
            onRecentClear={() => setRecent([])}
            suggestions={searchItems(t).filter((i) => i.group === "pages")}
            size={v.size as "md"}
          />
        )}
      </State>
    ),
    layout: "start",
    minH: 440,
  },
  "date-range-picker": {
    controls: [
      { name: "label", type: "text", default: "Minute date" },
      { name: "presets", type: "boolean", default: true, label: "Quick ranges" },
      { name: "months", type: "select", options: ["1", "2"], default: "2" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
    ],
    render: (v, { t, ar }) => (
      <DateRangePicker
        label={ar && v.label === "Minute date" ? "تاريخ المحضر" : (v.label as string)}
        helper={t("Choose the first and last day.", "اختر أول يوم وآخر يوم.")}
        presets={!!v.presets}
        months={+v.months as 1 | 2}
        size={v.size as "md"}
      />
    ),
    layout: "start",
    minH: 480,
  },
  "dropdown-search": {
    controls: [
      { name: "label", type: "text", default: "Office" },
      { name: "multiple", type: "boolean", default: false },
      { name: "grouped", type: "boolean", default: true },
      { name: "descriptions", type: "boolean", default: true },
      { name: "clearable", type: "boolean", default: true },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "state", type: "select", options: ["default", "invalid", "disabled"], default: "default" },
    ],
    render: (v, { t, ar }) => {
      const common = {
        label: ar && v.label === "Office" ? "المكتب" : (v.label as string),
        options: offices(t, { descriptions: !!v.descriptions, grouped: !!v.grouped }),
        placeholder: t("Choose an office", "اختر مكتباً"),
        searchPlaceholder: t("Search offices", "ابحث عن مكتب"),
        groupIcon: <Building2 />,
        clearable: !!v.clearable,
        size: v.size as "md",
        disabled: v.state === "disabled",
        invalid: v.state === "invalid" ? t("Choose an office to continue.", "اختر مكتباً للمتابعة.") : undefined,
        helper: t("Type in the search field to narrow the list.", "اكتب في حقل البحث لتضييق القائمة."),
        className: "max-w-[380px]",
      };
      return v.multiple ? <SearchableDropdown {...common} multiple /> : <SearchableDropdown {...common} />;
    },
    layout: "start",
    minH: 500,
  },
  "checkbox-group": {
    controls: [
      { name: "groups", type: "select", options: ["1", "2"], default: "2" },
      { name: "columns", type: "select", options: ["1", "2", "3"], default: "2" },
      { name: "counter", type: "boolean", default: true },
      { name: "selectAll", type: "boolean", default: true, label: "Parent checkbox" },
    ],
    render: (v, { t }) => <CheckboxGroupDemo t={t} groups={+v.groups} columns={+v.columns as 2} counter={!!v.counter} selectAll={!!v.selectAll} />,
  },
  "option-card": {
    controls: [
      { name: "options", type: "select", options: ["2", "3"], default: "2" },
      { name: "selection", type: "select", options: ["single", "multiple"], default: "single" },
      { name: "icons", type: "boolean", default: true },
    ],
    render: (v, { t }) => {
      const options = letterDirections(t)
        .slice(0, +v.options)
        .map((o) => (v.icons ? o : { ...o, icon: undefined }));
      const label = t("Letter direction", "اتجاه الكتاب");
      return v.selection === "multiple" ? (
        <OptionCards multiple label={label} options={options} defaultValue={["in"]} className="max-w-[640px]" />
      ) : (
        <OptionCards label={label} options={options} defaultValue="in" className="max-w-[640px]" />
      );
    },
  },
  "undo-toast": {
    controls: [
      { name: "seconds", type: "select", options: ["3", "5", "10"], default: "5" },
      { name: "title", type: "text", default: "Minute deleted" },
      { name: "text", type: "text", default: "MIN-2026-000023" },
    ],
    render: (v, { t, ar }) => <UndoToastDemo t={t} seconds={+v.seconds} title={ar && v.title === "Minute deleted" ? "حُذف المحضر" : (v.title as string)} text={v.text as string} />,
  },
  "batch-bar": {
    controls: [
      { name: "actions", type: "select", options: ["delete + export", "delete only", "export only"], default: "delete + export" },
      { name: "count", type: "select", options: ["0", "1", "2", "5"], default: "2", },
    ],
    render: (v, { t }) => <BatchBarDemo key={`${v.count}`} t={t} actions={v.actions as "delete only"} count={+v.count} />,
    layout: "stretch",
  },
  "stat-card": {
    controls: [
      { name: "cards", type: "select", options: ["2", "3", "4"], default: "4" },
      { name: "clickable", type: "boolean", default: true },
      { name: "trend", type: "boolean", default: true, label: "Notes" },
    ],
    render: (v, { t }) => (
      <State name="opened" initial="">
        {(opened, setOpened) => {
          const cards = [
            { label: t("Total minutes", "إجمالي المحاضر"), value: 14, icon: <ClipboardList />, note: t("+2 this month", "+2 هذا الشهر"), trend: "up" as const },
            { label: t("This month", "محاضر الشهر الحالي"), value: 2, icon: <Calendar />, note: t("Same as last month", "مثل الشهر الماضي") },
            { label: t("Unaudited minutes", "المحاضر غير المدققة"), value: 9, icon: <Clock />, note: t("Need review", "تحتاج مراجعة") },
            { label: t("Active projects", "المشاريع النشطة"), value: 2, icon: <Layers /> },
          ].slice(0, +v.cards);
          return (
            <div className="grid w-full gap-3">
              <StatGrid>
                {cards.map((c, i) => (
                  <StatCard
                    key={c.label}
                    label={c.label}
                    value={c.value}
                    icon={c.icon}
                    note={v.trend ? c.note : undefined}
                    trend={c.trend}
                    delay={i * 90}
                    onClick={v.clickable ? () => setOpened(`${t("Opening the filtered list: ", "فتح القائمة المصفّاة: ")}${c.label} (${c.value})`) : undefined}
                  />
                ))}
              </StatGrid>
              <p className="min-h-5 text-sm text-ink-2" aria-live="polite">
                {opened}
              </p>
            </div>
          );
        }}
      </State>
    ),
    layout: "stretch",
  },
  "expandable-table": {
    controls: [
      { name: "items", type: "select", options: ["extra fields", "locations"], default: "extra fields" },
      { name: "zebra", type: "boolean", default: true },
      { name: "startOpen", type: "boolean", default: true, label: "First row open" },
    ],
    render: (v, { t }) => <ExpandableTableDemo key={`${v.items}${v.startOpen}`} t={t} items={v.items as "locations"} zebra={!!v.zebra} startOpen={!!v.startOpen} />,
    layout: "stretch",
  },
  timeline: {
    controls: [
      { name: "variant", type: "select", options: ["review log", "change log"], default: "review log" },
      { name: "newestFirst", type: "boolean", default: true },
      { name: "sortable", type: "boolean", default: true },
    ],
    render: (v, { t }) => (
      <Timeline
        key={`${v.newestFirst}`}
        className="max-w-[640px]"
        label={t("Minute history", "سجل المحضر")}
        entries={v.variant === "change log" ? changeLog(t) : reviewLog(t)}
        defaultOrder={v.newestFirst ? "newest" : "oldest"}
        sortable={!!v.sortable}
      />
    ),
  },
  "settings-row": {
    controls: [
      { name: "control", type: "select", options: ["toggle", "button", "select"], default: "toggle" },
      { name: "rows", type: "select", options: ["1", "2", "3"], default: "3" },
    ],
    render: (v, { t }) => {
      const rows = [
        { title: t("New letters needing a reply", "كتب جديدة تتطلب رداً"), description: t("A notice when a letter needing a reply arrives.", "إشعار عند وصول كتاب يتطلب رداً."), on: true },
        { title: t("Minutes waiting for audit", "محاضر بانتظار التدقيق"), description: t("A notice when a minute is sent for audit.", "إشعار عند إرسال محضر للتدقيق."), on: true },
        { title: t("Weekly email summary", "ملخص أسبوعي بالبريد"), description: t("A summary every Sunday morning.", "ملخص كل أحد صباحاً."), on: false },
      ].slice(0, +v.rows);
      return (
        <SettingsList label={t("Notifications", "الإشعارات")} className="max-w-[640px]">
          {rows.map((r) => (
            <SettingsRow key={r.title} title={r.title} description={r.description} value={v.control === "button" ? "ahmed@scopesky.iq" : undefined}>
              {v.control === "toggle" ? (
                <Toggle label={r.title} hideLabel layout="inline" defaultChecked={r.on} />
              ) : v.control === "button" ? (
                <Button kind="tertiary" size="sm" icon={<Pencil />}>
                  {t("Edit", "تعديل")}
                </Button>
              ) : (
                <Select label={r.title} hideLabel className="w-40" options={[t("Immediately", "فوراً"), t("Daily", "يومياً"), t("Weekly", "أسبوعياً")]} />
              )}
            </SettingsRow>
          ))}
        </SettingsList>
      );
    },
  },
  "custom-field-filters": {
    controls: [{ name: "startType", type: "select", options: ["none", "equipment", "meeting"], default: "equipment" }],
    render: (v, { t }) => (
      <CustomFieldFilters
        key={v.startType as string}
        className="max-w-[760px]"
        typeLabel={t("Minute type", "نوع المحضر")}
        types={minuteTypes(t)}
        defaultValue={{ type: v.startType === "none" ? null : (v.startType as string), fields: {} }}
      />
    ),
    layout: "stretch",
  },
  "reference-chip": {
    controls: [
      { name: "behavior", type: "select", options: ["open record", "copy"], default: "open record" },
      { name: "variant", type: "select", options: ["reference", "code"], default: "reference" },
    ],
    render: (v, { t }) => (
      <State name="opened" initial="">
        {(opened, setOpened) => (
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {(v.variant === "code" ? ["equipment", "shared", "meeting", "device_handover"] : ["IN-2026-001184", "OUT-2026-000932", "MIN-2026-000024"]).map((r) =>
                v.variant === "code" ? (
                  <ReferenceChip key={r} variant="code" value={r} />
                ) : v.behavior === "copy" ? (
                  <ReferenceChip key={r} value={r} copy />
                ) : (
                  <ReferenceChip key={r} value={r} onClick={() => setOpened(`${t("Opening ", "فتح ")}${r}`)} />
                ),
              )}
            </div>
            <p className="min-h-5 text-sm text-ink-2" aria-live="polite">
              {opened}
            </p>
          </div>
        )}
      </State>
    ),
  },
  "page-header": {
    controls: [
      { name: "title", type: "text", default: "Minutes" },
      { name: "description", type: "text", default: "Opening, equipment and meeting minutes for projects." },
      { name: "breadcrumb", type: "boolean", default: false, label: "Nested page (breadcrumb)" },
      { name: "actions", type: "select", options: ["none", "one", "three"], default: "three" },
    ],
    render: (v, { t, ar }) => (
      <PageHeader
        title={ar && v.title === "Minutes" ? "المحاضر" : (v.title as string)}
        description={ar && String(v.description).startsWith("Opening, equipment") ? "محاضر الافتتاح والتجهيز والاجتماعات الخاصة بالمشاريع." : (v.description as string) || undefined}
        breadcrumb={v.breadcrumb ? [{ label: t("Minutes", "المحاضر"), href: "#" }, "MIN-2026-000028"] : undefined}
        actions={
          v.actions === "none" ? undefined : (
            <>
              <Button size="md" icon={<Plus />}>
                {t("New minute", "محضر جديد")}
              </Button>
              {v.actions === "three" && (
                <>
                  <Button kind="tertiary" size="md" icon={<FileText />}>
                    {t("PDF report", "تقرير PDF")}
                  </Button>
                  <Button kind="tertiary" size="md" icon={<Download />}>
                    {t("Export Excel", "تصدير Excel")}
                  </Button>
                </>
              )}
            </>
          )
        }
      />
    ),
    layout: "stretch",
  },
  "reason-dialog": {
    controls: [
      { name: "required", type: "boolean", default: true },
      { name: "maxLength", type: "select", options: ["150", "300", "500"], default: "300" },
      { name: "tone", type: "select", options: ["info", "warning"], default: "info" },
    ],
    render: (v, { t }) => <ReasonDialogDemo t={t} required={!!v.required} maxLength={+v.maxLength} tone={v.tone as "info"} />,
  },
  "delete-prompt": {
    controls: [
      { name: "kind", type: "select", options: ["minute", "letter", "user", "tag"], default: "minute" },
      { name: "count", type: "select", options: ["1", "2", "5", "12"], default: "1" },
      { name: "extraNote", type: "boolean", default: false, label: "Side-effect sentence" },
    ],
    render: (v, { t }) => <DeletePromptDemo t={t} kind={v.kind as "minute"} count={+v.count} extraNote={!!v.extraNote} />,
  },
  "export-dialog": {
    controls: [
      { name: "format", type: "select", options: ["pdf", "excel"], default: "pdf" },
      { name: "dynamic", type: "boolean", default: true, label: "Dynamic fields" },
      { name: "total", type: "text", default: "14", label: "Matching records" },
    ],
    render: (v, { t }) => <ExportDialogDemo key={v.format as string} t={t} format={v.format as string} dynamic={!!v.dynamic} total={Number(v.total) || 0} />,
  },
};

export const hasDemo = (slug: string) => slug in demos;

export function getDemo(slug: string): Demo {
  return (
    demos[slug] ?? {
      render: () => (
        <div className="flex flex-col items-center gap-2 text-sm text-ink-2">
          <FileSearch className="size-6" />
          No live preview yet.
        </div>
      ),
    }
  );
}

export function defaultValues(d: Demo): Values {
  return Object.fromEntries((d.controls ?? []).map((c) => [c.name, c.default]));
}
