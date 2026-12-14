"use client";

// The Records workflow pattern: a minutes page from the DMS boards built from the
// @scopesky/ui/workflow components, plus every dialog and the management table.
import { useState, type ReactNode } from "react";
import { Building2, Calendar, ClipboardList, Clock, Download, Layers, Plus } from "@scopesky/ui/icons";
import { Button } from "@scopesky/ui/button";
import { Toggle } from "@scopesky/ui/fields";
import {
  CustomFieldFilters,
  DateRangePicker,
  ExportDialog,
  OptionCards,
  PageHeader,
  SearchDropdown,
  SearchableDropdown,
  SettingsList,
  SettingsRow,
  StatCard,
  StatGrid,
  Timeline,
} from "@scopesky/ui/workflow";
import { PatternFrame } from "./patterns";
import { BatchBarDemo, DeletePromptDemo, ExpandableTableDemo, ExportDialogDemo, ReasonDialogDemo, UndoToastDemo } from "./workflow-demos";
import { exportGroups, letterDirections, minuteTypes, offices, recentSearches, reviewLog, changeLog, searchGroups, searchItems, type T } from "./workflow-data";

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

const card = "rounded-[14px] border border-line bg-bg p-4 sm:p-5";

/** The minutes list page: header, figures, search and filters, then the table with batch actions. */
function MinutesPage({ t }: { t: T }) {
  const [exporting, setExporting] = useState(false);
  const [recent, setRecent] = useState(() => recentSearches(t));
  return (
    <div className={`${card} grid gap-6`}>
      <PageHeader
        level={2}
        title={t("Minutes", "المحاضر")}
        description={t("Opening, equipment and meeting minutes for projects.", "محاضر الافتتاح والتجهيز والاجتماعات الخاصة بالمشاريع.")}
        actions={
          <>
            <Button size="md" icon={<Plus />}>
              {t("New minute", "محضر جديد")}
            </Button>
            <Button kind="tertiary" size="md" icon={<Download />} onClick={() => setExporting(true)}>
              {t("Export", "تصدير")}
            </Button>
          </>
        }
      />
      <StatGrid>
        <StatCard label={t("Total minutes", "إجمالي المحاضر")} value={14} icon={<ClipboardList />} note={t("+2 this month", "+2 هذا الشهر")} trend="up" onClick={() => {}} />
        <StatCard label={t("This month", "محاضر الشهر الحالي")} value={2} icon={<Calendar />} delay={90} onClick={() => {}} />
        <StatCard label={t("Unaudited minutes", "المحاضر غير المدققة")} value={9} icon={<Clock />} note={t("Need review", "تحتاج مراجعة")} delay={180} onClick={() => {}} />
        <StatCard label={t("Active projects", "المشاريع النشطة")} value={2} icon={<Layers />} delay={270} onClick={() => {}} />
      </StatGrid>
      <div className="grid items-end gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <SearchDropdown
          label={t("Search letters, minutes and pages", "ابحث في الكتب والمحاضر والصفحات")}
          items={searchItems(t)}
          groups={searchGroups(t)}
          recent={recent}
          onRecentClear={() => setRecent([])}
          shortcut={false}
          className="max-w-none"
        />
        <DateRangePicker label={t("Minute date", "تاريخ المحضر")} hideLabel className="max-w-none" />
        <SearchableDropdown
          multiple
          label={t("Office", "المكتب")}
          hideLabel
          placeholder={t("All offices", "كل المكاتب")}
          searchPlaceholder={t("Search offices", "ابحث عن مكتب")}
          groupIcon={<Building2 />}
          options={offices(t)}
        />
      </div>
      <BatchBarDemo t={t} actions="delete + export" count={2} />
      <ExportDialog
        open={exporting}
        onOpenChange={setExporting}
        heading={(f) => (f === "pdf" ? t("PDF minutes report", "تقرير المحاضر بصيغة PDF") : t("Export minutes to Excel", "تصدير المحاضر إلى Excel"))}
        total={14}
        groups={exportGroups(t)}
        onExport={() => {}}
      />
    </div>
  );
}

export function RecordsWorkflowPattern() {
  return (
    <PatternFrame title="Records workflow">
      {(t) => (
        // Keyed on the language so the sample records switch with it.
        <div key={t("en", "ar")} className="grid gap-12 bg-canvas p-4 sm:p-8">
          <Section
            title={t("Minutes list", "قائمة المحاضر")}
            lead={t(
              "Page header, stat cards, search with grouped results, a date range, a dropdown with search, and a table whose selection brings up the batch bar. Delete asks first, then offers Undo.",
              "ترويسة الصفحة وبطاقات المؤشرات والبحث بنتائج مجمّعة والفترة الزمنية وقائمة منسدلة مع بحث، وجدول يُظهر تحديده شريط الإجراءات الجماعية. الحذف يسأل أولاً ثم يتيح التراجع.",
            )}
          >
            <MinutesPage t={t} />
          </Section>

          <Section
            title={t("Filters by type", "الفلاتر حسب النوع")}
            lead={t("Choosing a minute type opens its own fields as filters.", "اختيار نوع المحضر يفتح حقوله الخاصة كفلاتر.")}
          >
            <div className={card}>
              <CustomFieldFilters typeLabel={t("Minute type", "نوع المحضر")} types={minuteTypes(t)} defaultValue={{ type: "equipment", fields: {} }} />
            </div>
          </Section>

          <Section title={t("Record history", "سجل السجل")} lead={t("The review log and the change log of one minute.", "سجل التدقيق وسجل التعديلات لمحضر واحد.")}>
            <div className="grid items-start gap-4 lg:grid-cols-2">
              <Timeline label={t("Review log", "سجل التدقيق")} entries={reviewLog(t)} />
              <Timeline label={t("Change log", "سجل التعديلات")} entries={changeLog(t)} sortable={false} />
            </div>
          </Section>

          <Section
            title={t("Management", "الإدارة")}
            lead={t(
              "Types and the fields inside them. A type that is in use can’t be deleted; the button says why.",
              "الأنواع والحقول داخلها. لا يمكن حذف نوع مستخدم، والزر يوضح السبب.",
            )}
          >
            <ExpandableTableDemo t={t} items="extra fields" zebra startOpen />
          </Section>

          <Section title={t("New letter", "كتاب جديد")} lead={t("Option cards for the choice that decides the rest of the form.", "بطاقات خيار للاختيار الذي يحدد بقية النموذج.")}>
            <div className={card}>
              <OptionCards label={t("Letter direction", "اتجاه الكتاب")} options={letterDirections(t)} defaultValue="in" />
            </div>
          </Section>

          <Section title={t("Dialogs and undo", "النوافذ والتراجع")} lead={t("Send back with a note, the standard delete prompt, export, and the undo toast.", "الإرجاع مع ملاحظة، ونافذة الحذف المعتادة، والتصدير، وإشعار التراجع.")}>
            <div className={`${card} grid gap-4`}>
              <ReasonDialogDemo t={t} required maxLength={300} tone="info" />
              <DeletePromptDemo t={t} kind="minute" count={3} extraNote={false} />
              <ExportDialogDemo t={t} format="pdf" dynamic total={14} />
              <UndoToastDemo t={t} seconds={5} title={t("Minute deleted", "حُذف المحضر")} text="MIN-2026-000023" />
            </div>
          </Section>

          <Section title={t("Settings", "الإعدادات")} lead={t("Settings rows: name, explanation and one control.", "صفوف الإعدادات: الاسم والشرح وعنصر تحكم واحد.")}>
            <SettingsList label={t("Notifications", "الإشعارات")}>
              <SettingsRow title={t("Minutes waiting for audit", "محاضر بانتظار التدقيق")} description={t("A notice when a minute is sent for audit.", "إشعار عند إرسال محضر للتدقيق.")}>
                <Toggle label={t("Minutes waiting for audit", "محاضر بانتظار التدقيق")} hideLabel layout="inline" defaultChecked />
              </SettingsRow>
              <SettingsRow title={t("Weekly email summary", "ملخص أسبوعي بالبريد")} description={t("A summary every Sunday morning.", "ملخص كل أحد صباحاً.")}>
                <Toggle label={t("Weekly email summary", "ملخص أسبوعي بالبريد")} hideLabel layout="inline" />
              </SettingsRow>
            </SettingsList>
          </Section>
        </div>
      )}
    </PatternFrame>
  );
}
