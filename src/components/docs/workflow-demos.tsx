"use client";

// Live demos for the workflow components that need local state (deletes with undo,
// selection, dialogs). Used by demos.tsx and by the Records workflow pattern.
import { useState } from "react";
import { Building2, Download, Pause, Pencil, Play, Plus, Trash2, History } from "@scopesky/ui/icons";
import { Button } from "@scopesky/ui/button";
import { Tag, Tooltip } from "@scopesky/ui/feedback";
import { CheckBoxGlyph } from "@scopesky/ui/fields";
import { countNoun } from "@scopesky/ui/locale";
import {
  BatchBar,
  CheckboxGroup,
  DeletePrompt,
  ExpandableItem,
  ExpandableTable,
  ExportDialog,
  ReasonDialog,
  ReferenceChip,
  UndoToast,
} from "@scopesky/ui/workflow";
import { cn } from "@scopesky/ui/utils";
import { basicColumns, dynamicColumns, exportGroups, minuteRows, minuteTypeRows, nouns, siteTypeRows, type ManagedType, type T } from "./workflow-data";

const out = "min-h-5 text-sm text-ink-2";

/* ---------- undo toast ---------- */

export function UndoToastDemo({ t, seconds, title, text }: { t: T; seconds: number; title: string; text: string }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        kind="danger"
        size="md"
        disabled={open}
        icon={<Trash2 />}
        onClick={() => {
          setMsg(t("Deleted. Undo is available…", "تم الحذف. التراجع متاح…"));
          setOpen(true);
        }}
      >
        {t("Delete minute", "حذف المحضر")}
      </Button>
      <span className={out} aria-live="polite">
        {msg}
      </span>
      <UndoToast
        open={open}
        onOpenChange={setOpen}
        title={title}
        text={text}
        seconds={seconds}
        onUndo={() => setMsg(t("Restored.", "تمت الاستعادة."))}
        onCommit={() => setMsg(t("Deleted for good.", "حُذف نهائياً."))}
      />
    </div>
  );
}

/* ---------- delete prompt ---------- */

export function DeletePromptDemo({ t, kind, count, extraNote }: { t: T; kind: "minute" | "letter" | "user" | "tag"; count: number; extraNote: boolean }) {
  const [open, setOpen] = useState(false);
  const [undo, setUndo] = useState(false);
  const [msg, setMsg] = useState("");
  const noun = nouns(t)[kind];
  const name = { minute: "MIN-2026-000023", letter: "IN-2026-001184", user: "yousif", tag: t("Urgent", "عاجل") }[kind];
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button kind="danger" size="md" icon={<Trash2 />} onClick={() => setOpen(true)}>
        {t("Delete", "حذف")}
      </Button>
      <span className={out} aria-live="polite">
        {msg}
      </span>
      <DeletePrompt
        open={open}
        onOpenChange={setOpen}
        count={count}
        noun={noun}
        name={count === 1 ? name : undefined}
        onDelete={() => {
          setMsg(t("Deleted.", "تم الحذف."));
          setUndo(true);
        }}
      >
        {extraNote ? t("Its attachments move to the deleted list too.", "ستُنقل المرفقات المرتبطة معه إلى المحذوفات.") : undefined}
      </DeletePrompt>
      <UndoToast
        open={undo}
        onOpenChange={setUndo}
        title={t(`${countNoun(count, noun)} deleted`.replace(/^./, (c) => c.toUpperCase()), `تم حذف ${countNoun(count, noun)}`)}
        text={count === 1 ? name : undefined}
        onUndo={() => setMsg(t("Restored.", "تمت الاستعادة."))}
        onCommit={() => setMsg(t("Deleted for good.", "حُذف نهائياً."))}
      />
    </div>
  );
}

/* ---------- reason dialog ---------- */

export function ReasonDialogDemo({ t, required, maxLength, tone }: { t: T; required: boolean; maxLength: number; tone: "info" | "warning" }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button kind="tertiary" size="md" icon={<History />} onClick={() => setOpen(true)}>
        {t("Return for edit", "إرجاع للتعديل")}
      </Button>
      <span className={out} aria-live="polite">
        {msg}
      </span>
      <ReasonDialog
        open={open}
        onOpenChange={setOpen}
        heading={t("Return the minute for edit", "إرجاع المحضر للتعديل")}
        label="MIN-2026-000028"
        tone={tone}
        noticeTitle={t("The creator will be notified.", "سيُشعَر منشئ المحضر.")}
        notice={t("They will see your note, edit the minute and send it again.", "سيرى ملاحظتك ثم يعدّل المحضر ويعيد إرساله.")}
        fieldLabel={t("Return note", "ملاحظة الإرجاع")}
        placeholder={t("Write what needs to change", "اكتب ما يجب تعديله")}
        required={required}
        maxLength={maxLength}
        confirmText={t("Return for edit", "إرجاع للتعديل")}
        onSubmit={(note) => setMsg(`${t("Returned: ", "أُرجع: ")}${note || t("(no note)", "(بدون ملاحظة)")}`)}
      />
    </div>
  );
}

/* ---------- export dialog ---------- */

export function ExportDialogDemo({ t, format, dynamic, total }: { t: T; format: string; dynamic: boolean; total: number }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button kind="tertiary" size="md" icon={<Download />} onClick={() => setOpen(true)}>
        {t("Export", "تصدير")}
      </Button>
      <span className={out} aria-live="polite">
        {msg}
      </span>
      <ExportDialog
        open={open}
        onOpenChange={setOpen}
        defaultFormat={format}
        heading={(f) => (f === "pdf" ? t("PDF minutes report", "تقرير المحاضر بصيغة PDF") : t("Export minutes to Excel", "تصدير المحاضر إلى Excel"))}
        label={t("Choose the file type and the columns", "اختر صيغة الملف والأعمدة")}
        total={total}
        groups={exportGroups(t, dynamic)}
        onExport={({ format: f, columns }) => setMsg(`${t("Preparing", "جارٍ تجهيز")} ${f === "pdf" ? "minutes.pdf" : "minutes.xlsx"} · ${columns.length} ${t("columns", "عمود")}`)}
      />
    </div>
  );
}

/* ---------- checkbox group ---------- */

export function CheckboxGroupDemo({ t, columns, counter, selectAll, groups }: { t: T; columns: 1 | 2 | 3; counter: boolean; selectAll: boolean; groups: number }) {
  const [basic, setBasic] = useState(() => basicColumns(t).slice(0, 6));
  const [dyn, setDyn] = useState<string[]>([]);
  const n = basic.length + (groups > 1 ? dyn.length : 0);
  return (
    <div className="grid w-full max-w-[640px] gap-3">
      <CheckboxGroup legend={t("Basic fields", "الحقول الأساسية")} options={basicColumns(t)} value={basic} onValueChange={setBasic} columns={columns} counter={counter} selectAll={selectAll} />
      {groups > 1 && (
        <CheckboxGroup legend={t("Dynamic fields", "الحقول الديناميكية")} options={dynamicColumns(t)} value={dyn} onValueChange={setDyn} columns={columns} counter={counter} selectAll={selectAll} />
      )}
      <div>
        <Button size="md" disabled={!n} icon={<Download />}>
          {n ? t(`Export (${n} column${n === 1 ? "" : "s"})`, `تصدير (${n} عمود)`) : t("Export", "تصدير")}
        </Button>
      </div>
    </div>
  );
}

/* ---------- batch bar ---------- */

export function BatchBarDemo({ t, actions, count }: { t: T; actions: "delete + export" | "delete only" | "export only"; count: number }) {
  const [rows, setRows] = useState(() => minuteRows(t));
  const [sel, setSel] = useState<string[]>(() => minuteRows(t).slice(0, count).map((r) => r.ref));
  const [hidden, setHidden] = useState<string[]>([]);
  const [ask, setAsk] = useState(false);
  const [undo, setUndo] = useState<string[] | null>(null);
  const noun = nouns(t).minute;
  const visible = rows.filter((r) => !hidden.includes(r.ref));
  const toggle = (ref: string) => setSel((s) => (s.includes(ref) ? s.filter((x) => x !== ref) : [...s, ref]));
  return (
    <div className="grid w-full max-w-[640px] gap-2.5">
      <BatchBar
        count={sel.length}
        onClear={() => setSel([])}
        actions={
          <>
            {actions !== "delete only" && (
              <Button kind="ghost" size="sm" icon={<Download />}>
                {t("Export", "تصدير")}
              </Button>
            )}
            {actions !== "export only" && (
              <Button kind="danger--ghost" size="sm" icon={<Trash2 />} onClick={() => setAsk(true)}>
                {t("Delete", "حذف")}
              </Button>
            )}
          </>
        }
      />
      <div role="group" aria-label={t("Minutes", "المحاضر")} className="overflow-hidden rounded-box border border-line bg-bg">
        {visible.map((r, i) => {
          const on = sel.includes(r.ref);
          return (
            <div
              key={r.ref}
              role="checkbox"
              aria-checked={on}
              tabIndex={0}
              onClick={() => toggle(r.ref)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  toggle(r.ref);
                }
              }}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors duration-[70ms] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus",
                i > 0 && "border-t border-line",
                on ? "bg-layer-selected" : i % 2 === 0 ? "bg-layer hover:bg-layer-hover" : "hover:bg-layer-hover",
              )}
            >
              <CheckBoxGlyph checked={on} />
              <ReferenceChip value={r.ref} className="pointer-events-none" />
              <span className="min-w-0 flex-1 truncate text-sm text-ink">{r.subject}</span>
              <small dir="ltr" className="text-xs tabular-nums text-ink-3">
                {r.date}
              </small>
            </div>
          );
        })}
      </div>
      <DeletePrompt
        open={ask}
        onOpenChange={setAsk}
        count={sel.length}
        noun={noun}
        name={sel.length === 1 ? sel[0] : undefined}
        onDelete={() => {
          setHidden((h) => [...h, ...sel]);
          setUndo(sel);
          setSel([]);
        }}
      />
      <UndoToast
        open={!!undo}
        onOpenChange={(o) => !o && setUndo(null)}
        title={undo ? t(`${countNoun(undo.length, noun)} deleted`.replace(/^./, (c) => c.toUpperCase()), `تم حذف ${countNoun(undo.length, noun)}`) : ""}
        onUndo={() => setHidden((h) => h.filter((x) => !undo?.includes(x)))}
        onCommit={() => setRows((rs) => rs.filter((r) => !undo?.includes(r.ref)))}
      />
    </div>
  );
}

/* ---------- expandable table ---------- */

export function ExpandableTableDemo({ t, items, zebra, startOpen }: { t: T; items: "extra fields" | "locations"; zebra: boolean; startOpen: boolean }) {
  const F = items === "extra fields";
  const [rows, setRows] = useState<ManagedType[]>(() => (F ? minuteTypeRows(t) : siteTypeRows(t)));
  const [ask, setAsk] = useState<ManagedType | null>(null);
  const [undo, setUndo] = useState<{ title: string; text?: string; restore: () => void } | null>(null);

  const patch = (id: string, fn: (r: ManagedType) => ManagedType) => setRows((rs) => rs.map((r) => (r.id === id ? fn(r) : r)));
  const removeRow = (row: ManagedType) => {
    const before = rows;
    setRows((rs) => rs.filter((r) => r.id !== row.id));
    setUndo({ title: t(`“${row.name}” deleted`, `حُذف «${row.name}»`), restore: () => setRows(before) });
  };
  const removeItem = (row: ManagedType, index: number) => {
    const item = row.items[index];
    patch(row.id, (r) => ({ ...r, items: r.items.filter((_, i) => i !== index) }));
    setUndo({ title: t("Deleted", "تم الحذف"), text: item.name, restore: () => patch(row.id, (r) => ({ ...r, items: [...r.items.slice(0, index), item, ...r.items.slice(index)] })) });
  };

  return (
    <div className="w-full">
      <ExpandableTable
        label={F ? t("Minute types", "أنواع المحاضر") : t("Site types", "أنواع المواقع")}
        rows={rows}
        getRowId={(r) => r.id}
        rowLabel={(r) => r.name}
        zebra={zebra}
        defaultExpanded={startOpen ? [rows[0]?.id ?? ""] : []}
        actionsHeader={t("Actions", "الإجراءات")}
        columns={[
          {
            key: "name",
            header: F ? t("Minute type", "نوع المحضر") : t("Site type", "نوع الموقع"),
            cell: (r) => (
              <span className="inline-flex items-center gap-2.5">
                <span className="font-medium text-heading">{r.name}</span>
                <ReferenceChip variant="code" value={r.code} />
              </span>
            ),
          },
          {
            key: "items",
            header: F ? t("Extra fields", "الحقول الإضافية") : t("Locations", "المواقع"),
            cell: (r) => (
              <Tag size="sm" type={r.items.length ? "blue" : "gray"}>
                {r.items.length}
              </Tag>
            ),
          },
          ...(F
            ? [
                {
                  key: "usage",
                  header: t("Usage", "الاستخدام"),
                  cell: (r: ManagedType) => (
                    <span className="inline-flex gap-1.5">
                      <Tag size="sm" type={r.used ? "warm" : "green"}>
                        {r.used} {t("minutes", "محضر")}
                      </Tag>
                      {r.deleted > 0 && (
                        <Tag size="sm" type="red">
                          {r.deleted} {t("deleted", "محذوف")}
                        </Tag>
                      )}
                    </span>
                  ),
                },
              ]
            : []),
          {
            key: "status",
            header: t("Status", "الحالة"),
            cell: (r) => (
              <Tag dot type={r.active ? "green" : "gray"}>
                {r.active ? t("Active", "فعّال") : t("Disabled", "معطّل")}
              </Tag>
            ),
          },
        ]}
        actions={(r) => {
          const used = r.used > 0 || r.deleted > 0;
          return (
            <>
              <Button kind="ghost" size="sm" iconOnly icon={<Pencil />}>
                {t("Edit", "تعديل")}
              </Button>
              <Button kind="ghost" size="sm" iconOnly icon={r.active ? <Pause /> : <Play />} onClick={() => patch(r.id, (x) => ({ ...x, active: !x.active }))}>
                {r.active ? t("Disable", "تعطيل") : t("Enable", "تفعيل")}
              </Button>
              {used ? (
                <Tooltip label={t("Used by minutes — can’t be deleted", "مستخدم في محاضر — لا يمكن حذفه")}>
                  <span tabIndex={0} className="inline-flex rounded-lg">
                    <Button kind="ghost" size="sm" iconOnly icon={<Trash2 />} disabled>
                      {t("Delete", "حذف")}
                    </Button>
                  </span>
                </Tooltip>
              ) : (
                <Button kind="danger--ghost" size="sm" iconOnly icon={<Trash2 />} onClick={() => setAsk(r)}>
                  {t("Delete", "حذف")}
                </Button>
              )}
            </>
          );
        }}
        details={(r) => (
          <>
            <div className="flex items-center gap-2.5">
              <b className="font-semibold text-heading">{F ? t(`Extra fields of “${r.name}”`, `الحقول الإضافية لنوع «${r.name}»`) : t(`“${r.name}” locations`, `مواقع «${r.name}»`)}</b>
              <Button
                kind="tertiary"
                size="sm"
                icon={<Plus />}
                className="ms-auto"
                onClick={() => patch(r.id, (x) => ({ ...x, items: [...x.items, { name: `${F ? t("New field", "حقل جديد") : t("New location", "موقع جديد")} ${x.items.length + 1}`, kind: F ? t("Text", "نص") : undefined }] }))}
              >
                {F ? t("New field", "حقل جديد") : t("New location", "موقع جديد")}
              </Button>
            </div>
            {r.items.length === 0 && (
              <p className="text-[13px] text-ink-3">
                {F ? t("No extra fields. The minute form shows only the basic fields.", "لا توجد حقول إضافية. يعرض نموذج المحضر الحقول الأساسية فقط.") : t("No locations of this type yet.", "لا توجد مواقع من هذا النوع بعد.")}
              </p>
            )}
            {r.items.map((it, i) => (
              <ExpandableItem
                key={`${it.name}-${i}`}
                icon={F ? undefined : <Building2 />}
                meta={
                  F && (
                    <>
                      <Tag size="sm">{it.kind}</Tag>
                      <Tag size="sm" type={it.required ? "blue" : "gray"}>
                        {it.required ? t("Required", "مطلوب") : t("Optional", "اختياري")}
                      </Tag>
                    </>
                  )
                }
                actions={
                  <>
                    <Button kind="ghost" size="sm" iconOnly icon={<Pencil />}>
                      {t("Edit", "تعديل")}
                    </Button>
                    <Button kind="danger--ghost" size="sm" iconOnly icon={<Trash2 />} onClick={() => removeItem(r, i)}>
                      {t("Delete", "حذف")}
                    </Button>
                  </>
                }
              >
                {it.name}
              </ExpandableItem>
            ))}
          </>
        )}
      />
      <DeletePrompt
        open={!!ask}
        onOpenChange={(o) => !o && setAsk(null)}
        heading={ask ? t(`Delete “${ask.name}”?`, `حذف «${ask.name}»؟`) : undefined}
        onDelete={() => ask && removeRow(ask)}
      />
      <UndoToast open={!!undo} onOpenChange={(o) => !o && setUndo(null)} title={undo?.title ?? ""} text={undo?.text} onUndo={() => undo?.restore()} />
    </div>
  );
}
