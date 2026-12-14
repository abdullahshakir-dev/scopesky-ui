// Sample records for the workflow demos and the Records workflow pattern, in English and Arabic.
import { Building2, ClipboardList, FileText, Folder, House, Inbox, Pencil, Plus, Send, ShieldCheck, SlidersHorizontal, Users } from "@scopesky/ui/icons";
import type { CustomFieldType, ExportColumnGroup, OptionCardItem, SearchResult, SearchableOption, TimelineEntry } from "@scopesky/ui/workflow";
import type { NounForms } from "@scopesky/ui/locale";

export type T = (en: string, ar: string) => string;

export const searchGroups = (t: T) => [
  { value: "letters", label: t("Letters", "الكتب") },
  { value: "minutes", label: t("Minutes", "المحاضر") },
  { value: "pages", label: t("Pages", "الصفحات") },
];

export const searchItems = (t: T): SearchResult[] => [
  { id: "l1", group: "letters", icon: <FileText />, title: t("Second batch delivery letter", "كتاب تسليم الوجبة الثانية"), meta: "IN-2026-001184", tag: t("Incoming", "وارد") },
  { id: "l2", group: "letters", icon: <FileText />, title: t("Maintenance contract extension request", "طلب تمديد عقد الصيانة"), meta: "OUT-2026-000932", tag: t("Outgoing", "صادر") },
  { id: "l3", group: "letters", icon: <FileText />, title: t("Ministry reply to the inquiry", "رد الوزارة على الاستفسار"), meta: "IN-2026-001177", tag: t("Incoming", "وارد") },
  { id: "l4", group: "letters", icon: <FileText />, title: t("Memorandum with the Nationality Directorate", "مذكرة تفاهم مع مديرية الجنسية"), meta: "OUT-2026-000921", tag: t("Outgoing", "صادر") },
  { id: "m1", group: "minutes", icon: <ClipboardList />, title: t("Central passport office equipment minute", "محضر تجهيز مكتب الجوازات المركزي"), meta: "MIN-2026-000024", tag: t("Equipment", "تجهيز") },
  { id: "m2", group: "minutes", icon: <ClipboardList />, title: t("Project follow-up meeting minute", "محضر اجتماع متابعة المشروع"), meta: "MIN-2026-000020", tag: t("Meeting", "اجتماع") },
  { id: "m3", group: "minutes", icon: <ClipboardList />, title: t("Airport office opening minute", "محضر افتتاح مكتب المطار"), meta: "MIN-2026-000023", tag: t("Opening", "افتتاح") },
  { id: "p1", group: "pages", icon: <House />, title: t("Minutes statistics", "إحصائيات المحاضر"), meta: "/minutes/stats" },
  { id: "p2", group: "pages", icon: <SlidersHorizontal />, title: t("Minutes management", "إدارة المحاضر"), meta: "/minutes/admin" },
  { id: "p3", group: "pages", icon: <Users />, title: t("User management", "إدارة المستخدمين"), meta: "/users" },
];

export const recentSearches = (t: T) => [t("batch delivery", "تسليم الوجبة"), t("airport office", "مكتب المطار"), t("maintenance contract", "عقد الصيانة")];

export const offices = (t: T, opts: { descriptions?: boolean; grouped?: boolean } = {}): SearchableOption[] => {
  const d = opts.descriptions !== false;
  const g = opts.grouped !== false;
  const row = (group: string, label: string, description: string, tag?: string, disabled?: boolean): SearchableOption => ({
    value: label,
    label,
    group: g ? group : undefined,
    description: d ? description : undefined,
    icon: d ? <Building2 /> : undefined,
    tag,
    disabled,
  });
  return [
    row(t("Baghdad", "بغداد"), t("Central passport office", "مكتب الجوازات المركزي"), t("Karkh · 24 staff", "الكرخ · 24 موظفاً"), t("Main", "رئيسي")),
    row(t("Baghdad", "بغداد"), t("Baghdad Airport office", "مكتب مطار بغداد الدولي"), t("Airport · 12 staff", "المطار · 12 موظفاً")),
    row(t("Baghdad", "بغداد"), t("Rusafa office", "مكتب الرصافة"), t("Rusafa · 18 staff", "الرصافة · 18 موظفاً")),
    row(t("Basra", "البصرة"), t("Basra central office", "مكتب البصرة المركزي"), t("Ashar · 16 staff", "العشار · 16 موظفاً")),
    row(t("Basra", "البصرة"), t("Zubair office", "مكتب الزبير"), t("Zubair · 8 staff", "الزبير · 8 موظفين"), t("Closed", "مغلق مؤقتاً"), true),
    row(t("Erbil", "أربيل"), t("Erbil office", "مكتب أربيل"), t("City centre · 14 staff", "وسط المدينة · 14 موظفاً")),
    row(t("Erbil", "أربيل"), t("Ankawa office", "مكتب عنكاوا"), t("Ankawa · 6 staff", "عنكاوا · 6 موظفين")),
    row(t("Najaf", "النجف"), t("Najaf office", "مكتب النجف"), t("Old city · 10 staff", "المدينة القديمة · 10 موظفين")),
  ];
};

export const basicColumns = (t: T) => [
  t("Reference", "الرقم المرجعي"),
  t("Project", "المشروع"),
  t("Subject", "التفاصيل / الموضوع"),
  t("Type", "نوع المحضر"),
  t("Date", "التاريخ"),
  t("Status", "الحالة"),
  t("Attachments", "عدد المرفقات"),
  t("Created by", "أنشأه"),
  t("Created on", "تاريخ الإنشاء"),
  t("Last edited by", "آخر تعديل بواسطة"),
];
export const dynamicColumns = (t: T) => [t("Equipping body", "الجهة المجهزة"), t("Equipment kind", "نوع التجهيز"), t("First party", "الطرف الأول"), t("Second party", "الطرف الثاني"), t("Location", "الموقع"), t("Quantity", "الكمية")];

export const exportGroups = (t: T, dynamic = true): ExportColumnGroup[] => [
  { id: "basic", legend: t("Basic fields", "الحقول الأساسية"), columns: basicColumns(t), defaultSelected: basicColumns(t).slice(0, 6) },
  ...(dynamic ? [{ id: "dynamic", legend: t("Dynamic fields", "الحقول الديناميكية"), columns: dynamicColumns(t) }] : []),
];

export const letterDirections = (t: T): OptionCardItem[] => [
  { value: "in", icon: <Inbox />, title: t("Incoming", "وارد"), description: t("A letter received from another body", "كتاب وصل من جهة أخرى") },
  { value: "out", icon: <Send />, title: t("Outgoing", "صادر"), description: t("A letter sent to another body", "كتاب أُرسل إلى جهة أخرى") },
  { value: "internal", icon: <Folder />, title: t("Internal", "داخلي"), description: t("A letter between departments", "كتاب بين أقسام الجهة") },
];

export const reviewLog = (t: T): TimelineEntry[] => [
  { tone: "success", icon: <ShieldCheck />, title: t("Minute audited", "تم تدقيق المحضر"), by: "sara", time: "2026-12-12 15:20" },
  { tone: "warning", title: t("Returned for edit", "أُعيد للتعديل"), by: "yousif", note: t("Add the attendees and correct the date.", "أضف أسماء الحاضرين وصحّح التاريخ."), time: "2026-12-12 14:40" },
  { tone: "info", icon: <Send />, title: t("Sent for audit", "أُرسل للتدقيق"), by: "yousif", time: "2026-12-12 14:32" },
];
export const changeLog = (t: T): TimelineEntry[] => [
  { icon: <Pencil />, title: t("Field “Location” changed", "عُدّل حقل «الموقع»"), by: "omar", change: { from: t("Airport office", "مكتب المطار"), to: t("Central passport office", "مكتب الجوازات المركزي") }, time: "2026-12-12 14:51" },
  { icon: <Pencil />, title: t("Field “Date” changed", "عُدّل حقل «التاريخ»"), by: "yousif", change: { from: "2026-12-10", to: "2026-12-12" }, time: "2026-12-12 14:44" },
  { tone: "neutral", icon: <Plus />, title: t("Minute created", "أُنشئ المحضر"), by: "yousif", time: "2026-12-12 14:30" },
];

export const minuteTypes = (t: T): CustomFieldType[] => [
  { value: "equipment", label: t("Equipment", "محضر تجهيز"), fields: [{ key: "body", label: t("Equipping body", "الجهة المجهزة") }, { key: "kind", label: t("Equipment kind", "نوع التجهيز") }] },
  { value: "meeting", label: t("Meeting", "محضر اجتماع"), fields: [{ key: "p1", label: t("First party", "الطرف الأول") }, { key: "p2", label: t("Second party", "الطرف الثاني") }, { key: "loc", label: t("Location", "الموقع") }] },
  { value: "shared", label: t("Shared", "محضر مشترك"), fields: [] },
];

/** Nouns with every form a count needs. */
export const nouns = (t: T): Record<"minute" | "letter" | "user" | "tag", NounForms> => ({
  minute: { one: t("minute", "محضر"), other: t("minutes", "محاضر"), two: t("", "محضرين") || undefined, few: t("minutes", "محاضر"), many: t("minutes", "محضراً") },
  letter: { one: t("letter", "كتاب"), other: t("letters", "كتب"), two: t("", "كتابين") || undefined, few: t("letters", "كتب"), many: t("letters", "كتاباً") },
  user: { one: t("user", "مستخدم"), other: t("users", "مستخدمين"), two: t("", "مستخدمَين") || undefined, few: t("users", "مستخدمين"), many: t("users", "مستخدماً") },
  tag: { one: t("tag", "وسم"), other: t("tags", "وسوم"), two: t("", "وسمين") || undefined, few: t("tags", "وسوم"), many: t("tags", "وسماً") },
});

export interface ManagedType {
  id: string;
  name: string;
  code: string;
  items: { name: string; kind?: string; required?: boolean }[];
  used: number;
  deleted: number;
  active: boolean;
}
export const minuteTypeRows = (t: T): ManagedType[] => [
  { id: "equipment", name: t("Equipment minute", "محضر تجهيز"), code: "equipment", items: [{ name: t("Equipping body", "الجهة المجهزة"), kind: t("Text", "نص"), required: true }, { name: t("Equipment kind", "نوع التجهيز"), kind: t("List", "قائمة") }], used: 7, deleted: 1, active: true },
  { id: "shared", name: t("Shared minute", "محضر مشترك"), code: "shared", items: [], used: 0, deleted: 0, active: true },
  { id: "meeting", name: t("Meeting minute", "محضر اجتماع"), code: "meeting", items: [{ name: t("First party", "الطرف الأول"), kind: t("Text", "نص"), required: true }, { name: t("Second party", "الطرف الثاني"), kind: t("Text", "نص") }, { name: t("Location", "الموقع"), kind: t("Text", "نص") }], used: 4, deleted: 0, active: true },
  { id: "opening", name: t("Opening minute", "محضر افتتاح"), code: "opening", items: [{ name: t("Location", "الموقع"), kind: t("Text", "نص"), required: true }], used: 1, deleted: 0, active: true },
];
export const siteTypeRows = (t: T): ManagedType[] => [
  { id: "governorate", name: t("Governorate", "محافظة"), code: "governorate", items: [{ name: t("Baghdad", "بغداد") }], used: 0, deleted: 0, active: true },
  { id: "district", name: t("District", "قضاء"), code: "district", items: [{ name: t("Karkh", "الكرخ") }], used: 0, deleted: 0, active: true },
  { id: "site", name: t("Site", "موقع"), code: "site", items: [], used: 0, deleted: 0, active: true },
  { id: "office", name: t("Office", "مكتب"), code: "office", items: [{ name: t("Central passport office", "مكتب الجوازات المركزي") }, { name: t("Airport office", "مكتب المطار") }], used: 2, deleted: 0, active: true },
];

export interface MinuteRow {
  ref: string;
  subject: string;
  type: string;
  date: string;
  status: "audited" | "pending" | "returned";
}
export const minuteRows = (t: T): MinuteRow[] => [
  { ref: "MIN-2026-000028", subject: t("Central passport office equipment", "تجهيز مكتب الجوازات المركزي"), type: t("Equipment", "تجهيز"), date: "2026-12-12", status: "pending" },
  { ref: "MIN-2026-000027", subject: t("Project follow-up meeting", "اجتماع متابعة المشروع"), type: t("Meeting", "اجتماع"), date: "2026-12-11", status: "returned" },
  { ref: "MIN-2026-000026", subject: t("Airport office opening", "افتتاح مكتب المطار"), type: t("Opening", "افتتاح"), date: "2026-12-10", status: "audited" },
  { ref: "MIN-2026-000024", subject: t("Rusafa office devices handover", "تسليم أجهزة مكتب الرصافة"), type: t("Equipment", "تجهيز"), date: "2026-12-08", status: "audited" },
  { ref: "MIN-2026-000022", subject: t("Basra network linking", "ربط شبكة البصرة"), type: t("Activation", "تفعيل"), date: "2026-12-04", status: "pending" },
];
