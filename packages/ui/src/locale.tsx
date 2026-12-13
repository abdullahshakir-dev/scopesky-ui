"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

/*
 * Every piece of text the components write on their own (button labels, empty
 * states, screen-reader labels …). Wrap the app in <LocaleProvider messages={arMessages}>
 * for Arabic, or pass your own partial set to change single strings.
 * Text you pass as a prop (a label, a title …) always wins over these.
 */
export interface Messages {
  /* shared */
  cancel: string;
  close: string;
  save: string;
  delete: string;
  remove: (name: string) => string;
  filter: string;
  download: (name: string) => string;
  goToSlide: (n: number) => string;
  noMatches: string;
  loading: string;
  copy: string;
  copied: string;
  showMore: string;
  showLess: string;

  /* fields */
  showPassword: string;
  hidePassword: string;
  pwStrength: string;
  pwLevels: readonly [string, string, string, string];
  pwRuleLength: string;
  pwRuleCase: string;
  pwRuleNumber: string;
  pwRuleSymbol: string;
  pwRuleMet: string;
  pwRuleNotMet: string;
  decrease: string;
  increase: string;
  numberOutOfRange: (min: number, max: number) => string;
  search: string;
  openSearch: string;
  clearSearch: string;
  filterBarSearch: string;
  filters: string;
  reset: string;
  appliedFilters: string;
  clearAll: string;
  clear: string;
  apply: string;
  removeFilter: (name: string) => string;
  clearFilter: (name: string) => string;
  nSelected: (n: number) => string;
  searchIn: (name: string) => string;
  chooseOption: string;
  chooseOptions: string;
  typeToFilter: string;
  clearSelection: string;
  clearAllSelected: string;
  toggleOn: string;
  toggleOff: string;
  sliderValue: (label: string) => string;
  months: readonly string[];
  /** Monday first. */
  weekdaysShort: readonly string[];
  previousMonth: string;
  nextMonth: string;
  openCalendar: string;
  datePlaceholder: string;
  timePlaceholder: (hour12: boolean) => string;
  timeInvalid: (hour12: boolean) => string;
  am: string;
  pm: string;
  amPm: string;
  timeZone: string;
  uploadTitle: string;
  chooseFiles: string;
  dropFilesHint: string;
  dropOrChoose: string;
  fileTooLarge: (maxSize: string) => string;
  fileTypeNotAllowed: string;
  uploading: string;
  uploaded: string;
  otpLabel: string;
  otpDigit: (index: number, length: number) => string;
  otpHint: (length: number) => string;

  /* data */
  selectAllRows: string;
  selectRow: (id: string) => string;
  itemsSelected: (count: number) => string;
  filterTable: string;
  filterPlaceholder: string;
  noResultsFor: (query: string) => string;
  noData: string;
  copyCode: string;
  previousSlide: string;
  nextSlide: string;
  slideOf: (index: number, total: number) => string;
  carousel: string;
  emptyList: string;
  viewAsTable: string;
  viewAsChart: string;
  /** The strength words, weakest first: below 0.1, 0.3, 0.6 and above. */
  correlationStrength: readonly [string, string, string, string];
  /** Negative, positive. */
  correlationSign: readonly [string, string];
  trend: string;
  /** "+22% on 2025": a change against another series. */
  changeOn: (change: string, against: string) => string;
  total: string;

  /* feedback */
  closeNotification: string;
  finished: string;
  error: string;
  dismiss: (name: string) => string;
  aiExplained: string;
  aiShowExplanation: string;
  stepComplete: string;
  stepCurrent: string;
  stepIncomplete: string;
  stepInvalid: string;

  /* navigation */
  breadcrumb: string;
  showHiddenLevels: string;
  itemsPerPage: string;
  itemRange: (from: number, to: number, total: number) => string;
  pageNumber: string;
  ofPages: (pages: number) => string;
  previousPage: string;
  nextPage: string;
  page: (n: number) => string;
  pagination: string;
  showingRange: (from: number, to: number, total: number, noun?: string) => string;
  options: string;
  contextMenu: string;
  mainNavigation: string;
  sideNavigation: string;
  openMenu: string;
  closeMenu: string;
  commandSearch: string;
  commandPlaceholder: string;
  commandHint: string;
  commandRun: string;

  /* overlays */
  resizePanels: string;
  scrollableRegion: string;
  hide: string;

  /* conversation */
  conversation: string;
  copyMessage: string;
  helpful: string;
  jumpToLatest: string;
  newMessages: string;
  notHelpful: string;
  typing: string;
  sending: string;
  sent: string;
  read: string;
  stepsDone: (done: number, total: number) => string;
}

const fmtBytes = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)} MB` : `${Math.round(n / 1000)} KB`);
export { fmtBytes as formatBytes };

export const enMessages: Messages = {
  cancel: "Cancel",
  close: "Close",
  save: "Save",
  delete: "Delete",
  remove: (name) => `Remove ${name}`,
  filter: "Filter",
  download: (name) => `Download ${name}`,
  goToSlide: (n) => `Go to slide ${n}`,
  noMatches: "No matches. Try another word.",
  loading: "Loading",
  copy: "Copy",
  copied: "Copied",
  showMore: "Show more",
  showLess: "Show less",

  showPassword: "Show password",
  hidePassword: "Hide password",
  pwStrength: "Strength",
  pwLevels: ["Weak", "Fair", "Good", "Strong"],
  pwRuleLength: "At least 8 characters",
  pwRuleCase: "Upper and lower case letters",
  pwRuleNumber: "A number",
  pwRuleSymbol: "A symbol like ! or #",
  pwRuleMet: "(done)",
  pwRuleNotMet: "(not yet)",
  decrease: "Decrease",
  increase: "Increase",
  numberOutOfRange: (min, max) => `Enter a number from ${min} to ${max}.`,
  search: "Search",
  openSearch: "Open search",
  clearSearch: "Clear search",
  filterBarSearch: "Search by number or subject",
  filters: "Filters",
  reset: "Reset",
  appliedFilters: "Applied filters",
  clearAll: "Clear all",
  clear: "Clear",
  apply: "Apply",
  removeFilter: (name) => `Remove filter ${name}`,
  clearFilter: (name) => `Clear ${name}`,
  nSelected: (n) => `${n} selected`,
  searchIn: (name) => `Search ${name.toLowerCase()}`,
  chooseOption: "Choose an option",
  chooseOptions: "Choose options",
  typeToFilter: "Type to filter",
  clearSelection: "Clear selection",
  clearAllSelected: "Clear all selected items",
  toggleOn: "On",
  toggleOff: "Off",
  sliderValue: (label) => `${label} value`,
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  weekdaysShort: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  previousMonth: "Previous month",
  nextMonth: "Next month",
  openCalendar: "Open calendar",
  datePlaceholder: "dd/mm/yyyy",
  timePlaceholder: () => "hh:mm",
  timeInvalid: (h12) => (h12 ? "Use hh:mm, for example 09:30." : "Use hh:mm, for example 14:30."),
  am: "AM",
  pm: "PM",
  amPm: "AM or PM",
  timeZone: "Time zone",
  uploadTitle: "Upload files",
  chooseFiles: "Choose files",
  dropFilesHint: "or drag and drop them here",
  dropOrChoose: "Drag and drop or choose file to upload",
  fileTooLarge: (max) => `File is over ${max}. Choose a smaller file.`,
  fileTypeNotAllowed: "This file type isn't supported.",
  uploading: "Uploading",
  uploaded: "Uploaded",
  otpLabel: "Verification code",
  otpDigit: (i, n) => `Digit ${i} of ${n}`,
  otpHint: (n) => `Enter the ${n}-digit code we sent you.`,

  selectAllRows: "Select all rows",
  selectRow: (id) => `Select ${id}`,
  itemsSelected: (n) => `${n} item${n === 1 ? "" : "s"} selected`,
  filterTable: "Filter table",
  filterPlaceholder: "Filter",
  noResultsFor: (q) => `Nothing matches “${q}”. Check the spelling or clear the filter.`,
  noData: "No data yet.",
  copyCode: "Copy code",
  previousSlide: "Previous slide",
  nextSlide: "Next slide",
  slideOf: (i, n) => `${i} of ${n}`,
  carousel: "Carousel",
  emptyList: "Nothing here yet.",
  viewAsTable: "View as table",
  viewAsChart: "View as chart",
  correlationStrength: ["no link", "weak", "moderate", "strong"],
  correlationSign: ["negative", "positive"],
  trend: "Trend",
  changeOn: (c, a) => `${c} on ${a}`,
  total: "Total",

  closeNotification: "Close notification",
  finished: "Finished",
  error: "Error",
  dismiss: (name) => `Dismiss ${name}`,
  aiExplained: "AI explained",
  aiShowExplanation: "AI: show explanation",
  stepComplete: "Complete",
  stepCurrent: "Current",
  stepIncomplete: "Not started",
  stepInvalid: "Has an error",

  breadcrumb: "Breadcrumb",
  showHiddenLevels: "Show hidden levels",
  itemsPerPage: "Rows per page",
  itemRange: (from, to, total) => `${from}–${to} of ${total}`,
  pageNumber: "Page number",
  ofPages: (n) => `of ${n} page${n === 1 ? "" : "s"}`,
  previousPage: "Previous page",
  nextPage: "Next page",
  page: (n) => `Page ${n}`,
  pagination: "Pagination",
  showingRange: (from, to, total, noun = "rows") => `Showing ${from}–${to} of ${total} ${noun}`,
  options: "Options",
  contextMenu: "Context menu",
  mainNavigation: "Main",
  sideNavigation: "Side navigation",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  commandSearch: "Command search",
  commandPlaceholder: "Type a command or search…",
  commandHint: "Use arrow keys to move",
  commandRun: "to run",

  resizePanels: "Resize panels",
  scrollableRegion: "Scrollable region",
  hide: "Hide",

  conversation: "Conversation",
  copyMessage: "Copy message",
  helpful: "Helpful",
  jumpToLatest: "Jump to latest",
  newMessages: "New messages",
  notHelpful: "Not helpful",
  typing: "Typing",
  sending: "Sending",
  sent: "Sent",
  read: "Read",
  stepsDone: (d, n) => `Checked ${d} of ${n} steps`,
};

export const arMessages: Messages = {
  cancel: "إلغاء",
  close: "إغلاق",
  save: "حفظ",
  delete: "حذف",
  remove: (name) => `إزالة ${name}`,
  filter: "تصفية",
  download: (name) => `تنزيل ${name}`,
  goToSlide: (n) => `انتقل إلى الشريحة ${n}`,
  noMatches: "لا نتائج مطابقة. جرّب كلمة أخرى.",
  loading: "جارٍ التحميل",
  copy: "نسخ",
  copied: "تم النسخ",
  showMore: "عرض المزيد",
  showLess: "عرض أقل",

  showPassword: "إظهار كلمة المرور",
  hidePassword: "إخفاء كلمة المرور",
  pwStrength: "القوة",
  pwLevels: ["ضعيفة", "مقبولة", "جيدة", "قوية"],
  pwRuleLength: "8 أحرف على الأقل",
  pwRuleCase: "أحرف كبيرة وصغيرة",
  pwRuleNumber: "رقم",
  pwRuleSymbol: "رمز مثل ! أو #",
  pwRuleMet: "(تم)",
  pwRuleNotMet: "(لم يتم بعد)",
  decrease: "إنقاص",
  increase: "زيادة",
  numberOutOfRange: (min, max) => `أدخل رقماً من ${min} إلى ${max}.`,
  search: "بحث",
  openSearch: "فتح البحث",
  clearSearch: "مسح البحث",
  filterBarSearch: "ابحث بالرقم أو الموضوع",
  filters: "عوامل التصفية",
  reset: "إعادة ضبط",
  appliedFilters: "عوامل التصفية المطبقة",
  clearAll: "مسح الكل",
  clear: "مسح",
  apply: "تطبيق",
  removeFilter: (name) => `إزالة عامل ${name}`,
  clearFilter: (name) => `مسح ${name}`,
  nSelected: (n) => `${n} محددة`,
  searchIn: (name) => `ابحث في ${name}`,
  chooseOption: "اختر خياراً",
  chooseOptions: "اختر خيارات",
  typeToFilter: "اكتب للتصفية",
  clearSelection: "مسح الاختيار",
  clearAllSelected: "مسح كل العناصر المختارة",
  toggleOn: "مفعّل",
  toggleOff: "متوقف",
  sliderValue: (label) => `قيمة ${label}`,
  months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  weekdaysShort: ["ن", "ث", "ر", "خ", "ج", "س", "ح"],
  previousMonth: "الشهر السابق",
  nextMonth: "الشهر التالي",
  openCalendar: "فتح التقويم",
  datePlaceholder: "يوم/شهر/سنة",
  timePlaceholder: () => "س:د",
  timeInvalid: (h12) => (h12 ? "استخدم الصيغة س:د، مثل 09:30." : "استخدم الصيغة س:د، مثل 14:30."),
  am: "ص",
  pm: "م",
  amPm: "صباحاً أو مساءً",
  timeZone: "المنطقة الزمنية",
  uploadTitle: "رفع الملفات",
  chooseFiles: "اختر الملفات",
  dropOrChoose: "اسحب وأفلت أو اختر ملفًا للرفع",
  dropFilesHint: "أو اسحبها وأفلتها هنا",
  fileTooLarge: (max) => `حجم الملف أكبر من ${max}. اختر ملفاً أصغر.`,
  fileTypeNotAllowed: "نوع الملف هذا غير مدعوم.",
  uploading: "جارٍ الرفع",
  uploaded: "تم الرفع",
  otpLabel: "رمز التحقق",
  otpDigit: (i, n) => `الخانة ${i} من ${n}`,
  otpHint: (n) => `أدخل الرمز المكوّن من ${n} أرقام الذي أرسلناه إليك.`,

  selectAllRows: "تحديد كل الصفوف",
  selectRow: (id) => `تحديد ${id}`,
  itemsSelected: (n) => `تم تحديد ${n}`,
  filterTable: "تصفية الجدول",
  filterPlaceholder: "تصفية",
  noResultsFor: (q) => `لا شيء يطابق “${q}”. تحقق من الإملاء أو امسح التصفية.`,
  noData: "لا توجد بيانات بعد.",
  copyCode: "نسخ الشيفرة",
  previousSlide: "الشريحة السابقة",
  nextSlide: "الشريحة التالية",
  slideOf: (i, n) => `${i} من ${n}`,
  carousel: "عرض شرائح",
  emptyList: "لا شيء هنا بعد.",
  viewAsTable: "عرض كجدول",
  viewAsChart: "عرض كمخطط",
  correlationStrength: ["لا علاقة", "ضعيف", "متوسط", "قوي"],
  correlationSign: ["سلبي", "إيجابي"],
  trend: "الاتجاه",
  changeOn: (c, a) => `${c} مقارنة بـ ${a}`,
  total: "المجموع",

  closeNotification: "إغلاق الإشعار",
  finished: "اكتمل",
  error: "خطأ",
  dismiss: (name) => `إزالة ${name}`,
  aiExplained: "شرح الذكاء الاصطناعي",
  aiShowExplanation: "ذكاء اصطناعي: عرض الشرح",
  stepComplete: "مكتملة",
  stepCurrent: "الحالية",
  stepIncomplete: "لم تبدأ",
  stepInvalid: "فيها خطأ",

  breadcrumb: "مسار التنقل",
  showHiddenLevels: "إظهار المستويات المخفية",
  itemsPerPage: "صفوف لكل صفحة",
  itemRange: (from, to, total) => `${from}–${to} من ${total}`,
  pageNumber: "رقم الصفحة",
  ofPages: (n) => `من ${n} صفحة`,
  previousPage: "الصفحة السابقة",
  nextPage: "الصفحة التالية",
  page: (n) => `الصفحة ${n}`,
  pagination: "ترقيم الصفحات",
  showingRange: (from, to, total, noun = "صفوف") => `عرض ${from}–${to} من ${total} ${noun}`,
  options: "خيارات",
  contextMenu: "قائمة السياق",
  mainNavigation: "التنقل الرئيسي",
  sideNavigation: "التنقل الجانبي",
  openMenu: "فتح القائمة",
  closeMenu: "إغلاق القائمة",
  commandSearch: "البحث في الأوامر",
  commandPlaceholder: "اكتب أمراً أو ابحث…",
  commandHint: "استخدم الأسهم للتنقل",
  commandRun: "للتنفيذ",

  resizePanels: "تغيير حجم الألواح",
  scrollableRegion: "منطقة قابلة للتمرير",
  hide: "إخفاء",

  conversation: "المحادثة",
  copyMessage: "نسخ الرسالة",
  helpful: "مفيد",
  jumpToLatest: "الانتقال إلى الأحدث",
  newMessages: "رسائل جديدة",
  notHelpful: "غير مفيد",
  typing: "يكتب",
  sending: "جارٍ الإرسال",
  sent: "أُرسلت",
  read: "قُرئت",
  stepsDone: (d, n) => `تم فحص ${d} من ${n} خطوات`,
};

const MessagesContext = createContext<Messages>(enMessages);

/** Sets the built-in text for every component inside it. Nest providers to override parts. */
export function LocaleProvider({ messages, children }: { messages?: Partial<Messages>; children: ReactNode }) {
  const parent = useContext(MessagesContext);
  const value = useMemo(() => ({ ...parent, ...messages }), [parent, messages]);
  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}

/** The text components use. English unless a LocaleProvider says otherwise. */
export function useMessages(): Messages {
  return useContext(MessagesContext);
}
