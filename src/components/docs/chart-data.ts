export type T = (en: string, ar: string) => string;

/* ---------- sample data (illustrative, not real ScopeSky figures) ---------- */

const months: [string, string][] = [
  ["Dec", "ك1"],
  ["Jan", "ك2"],
  ["Feb", "شباط"],
  ["Mar", "آذار"],
  ["Apr", "نيسان"],
  ["May", "أيار"],
  ["Jun", "حزيران"],
  ["Jul", "تموز"],
  ["Aug", "آب"],
  ["Sep", "أيلول"],
  ["Oct", "ت1"],
  ["Nov", "ت2"],
];
const downloads = [760, 800, 850, 900, 960, 1080, 1120, 1180, 1240, 1300, 1360, 1420];
const uploads = [205, 215, 228, 240, 262, 290, 300, 316, 332, 350, 370, 388];

export const traffic = (t: T) => months.map(([en, ar], i) => ({ month: t(en, ar), downloads: downloads[i], uploads: uploads[i] }));

export const subscribers = (t: T) => [
  { plan: t("Home fiber", "ألياف منزلية"), lines: 58_900 },
  { plan: t("Business fiber", "ألياف الأعمال"), lines: 30_800 },
  { plan: t("Mobile data", "بيانات الجوال"), lines: 23_100 },
  { plan: t("Enterprise", "المؤسسات"), lines: 15_400 },
];

export const governorates = (t: T) => [
  { name: t("Baghdad", "بغداد"), y2026: 512, y2025: 420 },
  { name: t("Basra", "البصرة"), y2026: 272, y2025: 210 },
  { name: t("Erbil", "أربيل"), y2026: 238, y2025: 182 },
  { name: t("Najaf", "النجف"), y2026: 160, y2025: 120 },
  { name: t("Nineveh", "نينوى"), y2026: 148, y2025: 100 },
  { name: t("Karbala", "كربلاء"), y2026: 122, y2025: 98 },
];

export const tickets = (t: T) => [
  { reason: t("Connection drops", "انقطاع الاتصال"), count: 412 },
  { reason: t("Slow speed", "بطء السرعة"), count: 336 },
  { reason: t("Billing", "الفواتير"), count: 248 },
  { reason: t("Installation", "التركيب"), count: 171 },
  { reason: t("Router setup", "إعداد الراوتر"), count: 129 },
  { reason: t("Other", "أخرى"), count: 64 },
];

// 38 customers surveyed: [plan, measured Mbps, satisfaction score]. Made-up sample; r ≈ 0.91.
const surveyRows: [string, number, number][] = [
  ["home", 110, 63], ["home", 191, 55], ["home", 314, 65], ["home", 202, 64], ["home", 321, 66], ["home", 302, 66], ["home", 339, 61],
  ["home", 215, 64], ["home", 305, 57], ["home", 301, 64], ["home", 368, 72], ["home", 144, 58], ["home", 368, 70], ["home", 290, 65],
  ["home", 365, 73], ["home", 214, 58], ["home", 344, 63], ["home", 153, 55], ["home", 230, 58], ["home", 372, 68], ["home", 314, 71],
  ["home", 126, 53], ["business", 610, 77], ["business", 541, 70], ["business", 784, 77], ["business", 513, 71], ["business", 662, 86],
  ["business", 587, 71], ["business", 533, 71], ["business", 512, 72], ["business", 496, 73], ["business", 637, 74], ["business", 783, 83],
  ["business", 762, 85], ["business", 647, 79], ["business", 582, 79], ["business", 800, 83], ["business", 897, 92],
];
export const survey = surveyRows.map(([plan, speed, score]) => ({ plan, speed, score }));

export const metricLabels = (t: T) => [t("Speed", "السرعة"), t("Uptime", "وقت التشغيل"), t("Latency", "زمن الاستجابة"), t("Tickets", "التذاكر"), t("Satisfaction", "الرضا")];
export const metricMatrix = [
  [1, 0.42, -0.68, -0.52, 0.81],
  [0.42, 1, -0.35, -0.71, 0.64],
  [-0.68, -0.35, 1, 0.58, -0.61],
  [-0.52, -0.71, 0.58, 1, -0.77],
  [0.81, 0.64, -0.61, -0.77, 1],
];

export const tb = (n: number) => `${n.toLocaleString()} TB`;
