"use client";

// Sample correspondence data shared by the Data table and Filter bar demos.

import { useMemo, useState, type ReactNode } from "react";
import { Bell, CheckCircle2, CircleX, Download, FileText, Plus, Star } from "@scopesky/ui/icons";
import { Button } from "@scopesky/ui/button";
import { DataTable, type DataTableColumn } from "@scopesky/ui/data";
import { FilterBar, type FilterBarValues } from "@scopesky/ui/filter-bar";
import { OverflowMenu } from "@scopesky/ui/navigation";
import { Select, TextInput } from "@scopesky/ui/fields";

type T = (en: string, ar: string) => string;

export type LetterType = "reviewed" | "reply" | "urgent" | "replied" | "important";

export interface Letter {
  id: string;
  subject: string;
  date: string;
  type: LetterType;
  org: string;
  project: string;
}

const TYPES: Record<LetterType, [icon: ReactNode, en: string, ar: string, cls: string]> = {
  reviewed: [<FileText key="i" />, "Reviewed", "تمت المراجعة", "bg-warning-bg text-warning-text"],
  reply: [<Bell key="i" />, "Reply needed", "يتطلب رد", "bg-success-bg text-success-text"],
  urgent: [<CircleX key="i" />, "Urgent", "عاجل", "bg-danger-bg text-danger-text"],
  replied: [<CheckCircle2 key="i" />, "Replied", "تم الرد", "bg-info-bg text-info-text"],
  important: [<Star key="i" />, "Important", "مهم", "bg-danger-bg text-danger-text"],
};
const TYPE_KEYS = Object.keys(TYPES) as LetterType[];
const typeIconCls: Record<LetterType, string> = {
  reviewed: "text-warning-strong",
  reply: "text-success",
  urgent: "text-danger",
  replied: "text-info",
  important: "text-danger",
};

export const ORGS: [string, string][] = [
  ["Passports Directorate", "مديرية الجوازات"],
  ["Ministry of Communications", "وزارة الاتصالات"],
  ["IT Department", "قسم تقنية المعلومات"],
  ["Planning and Follow-up", "التخطيط والمتابعة"],
  ["Legal Department", "القسم القانوني"],
];
export const PROJECTS: [string, string][] = [
  ["Electronic passport project", "مشروع الجواز الإلكتروني"],
  ["E-portal project", "مشروع البوابة الإلكترونية"],
  ["Official archive project", "مشروع الأرشيف الرسمي"],
];
const SUBJECTS: [string, string][] = [
  ["Sample letter", "كتاب تجريبي"],
  ["Request for printing equipment", "طلب معدات طباعة"],
  ["Server maintenance contract extension", "تمديد عقد صيانة الخوادم"],
  ["Monthly performance report", "تقرير الأداء الشهري"],
  ["Circular on working hours", "تعميم بشأن أوقات الدوام"],
  ["Budget figures for 2027", "أرقام موازنة 2027"],
  ["Staff training plan", "خطة تدريب الموظفين"],
  ["Office relocation", "نقل المكتب"],
  ["Annual audit report", "تقرير التدقيق السنوي"],
  ["Network maintenance window", "نافذة صيانة الشبكة"],
  ["Tender results", "نتائج المناقصة"],
  ["Archive retention review", "مراجعة مدد الحفظ"],
];

export function letterRows(t: T): Letter[] {
  const projOf = [0, 1, 0, 2, 1];
  return Array.from({ length: 42 }, (_, i) => {
    const s = SUBJECTS[i % SUBJECTS.length];
    const o = ORGS[i % 5];
    const p = PROJECTS[(projOf[i % 5] + Math.floor(i / 5)) % 3];
    const d = new Date(2026, 7, 13 + i);
    return {
      id: String(43208 + i * 7 - (i % 3)),
      subject: t(s[0], s[1]),
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      type: TYPE_KEYS[i % 5],
      org: t(o[0], o[1]),
      project: t(p[0], p[1]),
    };
  });
}

export function TypeTag({ type, t }: { type: LetterType; t: T }) {
  const [icon, en, ar, cls] = TYPES[type];
  return <span className={`inline-flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[13px] font-medium [&>svg]:size-3.5 ${cls}`}>{icon}{t(en, ar)}</span>;
}

export function letterColumns(t: T): DataTableColumn<Letter>[] {
  return [
    {
      key: "id",
      header: t("Ref no.", "رقم المرجع"),
      cell: (r) => <span className="inline-flex h-[30px] items-center rounded-lg border border-line bg-bg px-2.5 font-medium tabular-nums">{r.id}</span>,
    },
    { key: "subject", header: t("Subject", "الموضوع"), className: "whitespace-normal min-w-[160px]" },
    { key: "date", header: t("Date", "التاريخ"), className: "whitespace-nowrap tabular-nums text-ink-2" },
    { key: "type", header: t("Type", "النوع"), value: (r) => t(TYPES[r.type][1], TYPES[r.type][2]), cell: (r) => <TypeTag type={r.type} t={t} /> },
    { key: "org", header: t("Organisation", "الجهة"), className: "text-ink-2" },
    { key: "project", header: t("Project", "المشروع"), className: "whitespace-normal min-w-[150px] text-ink-2" },
    {
      key: "actions",
      header: t("Actions", "الإجراءات"),
      sortable: false,
      className: "w-16 text-center",
      cell: (r) => (
        <OverflowMenu
          label={t(`Actions for ${r.id}`, `إجراءات ${r.id}`)}
          items={[
            { label: t("Open", "فتح") },
            { label: t("Edit", "تعديل") },
            { label: t("Route", "إحالة") },
            { label: t("Download", "تنزيل") },
            { label: t("Delete", "حذف"), danger: true },
          ]}
        />
      ),
    },
  ];
}

export function LettersTable({ t, size, tone, zebra, selectable, toolbar = true }: { t: T; size?: "sm" | "md" | "lg" | "xl"; tone?: "grey" | "sky"; zebra?: boolean; selectable?: boolean; toolbar?: boolean }) {
  const data = useMemo(() => letterRows(t), [t]);
  const columns = useMemo(() => letterColumns(t), [t]);
  return (
    <DataTable
      columns={columns}
      data={data}
      defaultSort={{ key: "date", direction: "asc" }}
      size={size}
      tone={tone}
      zebra={zebra}
      selectable={selectable}
      pageSize={5}
      itemNoun={t("letters", "كتاب")}
      title={toolbar ? t("Incoming letters", "الكتب الواردة") : undefined}
      description={toolbar ? t("All letters received this month", "كل الكتب الواردة هذا الشهر") : undefined}
      label={t("Incoming letters", "الكتب الواردة")}
      filterable={toolbar}
      filterPlaceholder={t("Search letters", "ابحث في الكتب")}
      toolbar={
        toolbar && (
          <>
            <Button kind="tertiary" size="md">
              <span className="inline-flex items-center gap-2">
                <Download className="size-4" />
                {t("Export", "تصدير")}
              </span>
            </Button>
            <Button size="md">
              <span className="inline-flex items-center gap-2">
                <Plus className="size-4" />
                {t("Archive a letter", "أرشفة كتاب")}
              </span>
            </Button>
          </>
        )
      }
      batchActions={() => (
        <>
          <button type="button">
            <Download className="size-4" />
            {t("Download", "تنزيل")}
          </button>
          <button type="button" className="!text-danger">
            {t("Delete", "حذف")}
          </button>
        </>
      )}
    />
  );
}

const DATES: [string, string, string][] = [
  ["7d", "Last 7 days", "آخر 7 أيام"],
  ["30d", "Last 30 days", "آخر 30 يومًا"],
  ["2026-08", "August 2026", "أغسطس 2026"],
  ["2026-09", "September 2026", "سبتمبر 2026"],
];

export function FilterBarDemo({ t, withTable }: { t: T; withTable: boolean }) {
  const all = useMemo(() => letterRows(t), [t]);
  const columns = useMemo(() => letterColumns(t), [t]);
  const [vals, setVals] = useState<FilterBarValues>({});
  const [q, setQ] = useState("");
  const [project, setProject] = useState("");
  const [n1, setN1] = useState("");
  const [n2, setN2] = useState("");

  const rows = all.filter((r) => {
    const needle = q.trim().toLowerCase();
    if (needle && !r.id.includes(needle) && !r.subject.toLowerCase().includes(needle)) return false;
    if (vals.type?.length && !vals.type.includes(r.type)) return false;
    if (vals.org?.length && !vals.org.includes(r.org)) return false;
    const d = vals.date?.[0];
    if (d === "7d" && r.date > "2026-08-19") return false;
    if (d === "30d" && r.date > "2026-09-11") return false;
    if (d && d.length === 7 && !r.date.startsWith(d)) return false;
    if (project && r.project !== project) return false;
    if (n1 && +r.id < +n1) return false;
    if (n2 && +r.id > +n2) return false;
    return true;
  });
  const typeCount = (k: LetterType) => all.filter((r) => r.type === k).length;
  const moreCount = (project ? 1 : 0) + (n1 || n2 ? 1 : 0);

  return (
    <div className="grid w-full gap-3">
      <FilterBar
        query={q}
        onQueryChange={setQ}
        values={vals}
        onValuesChange={setVals}
        placeholder={t("Search by letter number or subject", "ابحث برقم الكتاب أو الموضوع")}
        filters={[
          {
            id: "type",
            label: t("Type", "النوع"),
            icon: <FileText />,
            searchable: true,
            allLabel: t("All types", "كل الأنواع"),
            allCount: all.length,
            options: TYPE_KEYS.map((k) => ({ value: k, label: t(TYPES[k][1], TYPES[k][2]), count: typeCount(k), icon: <span className={`inline-flex [&>svg]:size-4 ${typeIconCls[k]}`}>{TYPES[k][0]}</span> })),
          },
          {
            id: "org",
            label: t("Organisation", "الجهة"),
            multiple: true,
            searchable: true,
            options: ORGS.map((o) => ({ value: t(o[0], o[1]), label: t(o[0], o[1]), count: all.filter((r) => r.org === t(o[0], o[1])).length })),
          },
          {
            id: "date",
            label: t("Date", "التاريخ"),
            allLabel: t("Any time", "أي وقت"),
            options: DATES.map(([v, en, ar]) => ({ value: v, label: t(en, ar) })),
          },
        ]}
        more={
          <>
            <Select label={t("Project", "المشروع")} value={project} onValueChange={setProject} options={[{ value: "", label: t("All projects", "كل المشاريع") }, ...PROJECTS.map((p) => t(p[0], p[1]))]} />
            <TextInput label={t("Letter number from", "رقم الكتاب من")} value={n1} onChange={(e) => setN1(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="43208" />
            <TextInput label={t("Letter number to", "رقم الكتاب إلى")} value={n2} onChange={(e) => setN2(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="43500" />
          </>
        }
        moreCount={moreCount}
        extraApplied={[
          ...(project ? [{ id: "project", label: project, onRemove: () => setProject("") }] : []),
          ...(n1 || n2 ? [{ id: "num", label: `${t("No.", "رقم")} ${n1 || "…"}–${n2 || "…"}`, onRemove: () => (setN1(""), setN2("")) }] : []),
        ]}
        onReset={() => {
          setProject("");
          setN1("");
          setN2("");
        }}
        resultText={t(`${rows.length} letters`, `${rows.length} كتاب`)}
      />
      {withTable && <DataTable columns={columns} data={rows} filterable={false} label={t("Letters", "الكتب")} pageSize={5} itemNoun={t("letters", "كتاب")} zebra />}
    </div>
  );
}
