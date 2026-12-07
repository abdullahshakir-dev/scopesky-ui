"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  Globe,
  Inbox,
  Info,
  Languages,
  Plus,
  RotateCcw,
  SearchX,
} from "@scopesky/ui/icons";
import { cn } from "@scopesky/ui/utils";
import { Button, Link } from "@scopesky/ui/button";
import {
  Checkbox,
  Dropdown,
  FileUploader,
  FormGroup,
  InputOTP,
  PasswordInput,
  TextArea,
  TextInput,
} from "@scopesky/ui/fields";
import { Empty, Loading, Notification, ProgressIndicator } from "@scopesky/ui/feedback";
import { DataTable } from "@scopesky/ui/data";
import { Pagination, Tabs } from "@scopesky/ui/navigation";
import { Sheet } from "@scopesky/ui/overlays";
import { LocaleProvider, arMessages } from "@scopesky/ui/locale";
import { requestColumns, requests } from "./sample-data";
import { PreviewThemeToggle, type UITheme } from "./playground";

type T = (en: string, ar: string) => string;

export function PatternFrame({
  children,
  defaultRtl = false,
  onReplay,
  title,
}: {
  children: (t: T) => ReactNode;
  defaultRtl?: boolean;
  /** Shows a button that replays the entrance animation. */
  onReplay?: () => void;
  title: string;
}) {
  const [rtl, setRtl] = useState(defaultRtl);
  const [theme, setTheme] = useState<UITheme>("white");
  const t: T = (en, ar) => (rtl ? ar : en);
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-box border border-line"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-bg px-3 py-2">
        <span className="me-auto text-sm font-semibold text-ink">{title}</span>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
        <button
          type="button"
          aria-pressed={rtl}
          onClick={() => setRtl(!rtl)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors",
            rtl
              ? "border-focus bg-tint text-ink"
              : "border-line text-ink-2 hover:text-ink",
          )}
        >
          <Languages className="size-3.5" /> Arabic / RTL
        </button>
        {onReplay && (
          <button
            type="button"
            onClick={onReplay}
            aria-label="Replay the entrance"
            title="Replay the entrance"
            className="inline-grid size-8 place-items-center rounded-md border border-line text-ink-2 transition-colors hover:text-ink"
          >
            <RotateCcw className="size-3.5" />
          </button>
        )}
      </div>
      <div
        data-ui-theme={theme}
        dir={rtl ? "rtl" : "ltr"}
        lang={rtl ? "ar" : "en"}
        className="bg-layer text-ink"
      >
        <LocaleProvider messages={rtl ? arMessages : undefined}>
          {children(t)}
        </LocaleProvider>
      </div>
    </section>
  );
}

const SIGN_IN_CSS = `
.si-in-art{animation:siArt .8s cubic-bezier(.22,1,.36,1) both}
[dir="rtl"] .si-in-art{animation-name:siArtR}
@keyframes siArt{from{opacity:0;transform:translateX(48px)}}
@keyframes siArtR{from{opacity:0;transform:translateX(-48px)}}
.si-in-down{animation:siDown .6s cubic-bezier(.22,1,.36,1) both}
@keyframes siDown{from{opacity:0;transform:translateY(-12px)}}
.si-in-up{animation:siUp .55s cubic-bezier(.22,1,.36,1) both}
@keyframes siUp{from{opacity:0;transform:translateY(14px)}}
.si-step{animation:siUp .45s cubic-bezier(.22,1,.36,1) both}
.si-or::before,.si-or::after{content:"";flex:1;height:1px;background:var(--border)}
@media (prefers-reduced-motion:reduce){.si-in-art,.si-in-down,.si-in-up,.si-step{animation:none}}
`;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignInRadar() {
  const lines = Array.from({ length: 15 }, (_, i) => {
    const a = (Math.PI * (i + 0.5)) / 15;
    return { x: (400 - Math.cos(a) * 520).toFixed(1), y: (420 - Math.sin(a) * 520).toFixed(1) };
  });
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 420"
      fill="none"
      stroke="rgba(157,216,243,.55)"
      strokeWidth="1"
      className="pointer-events-none absolute -bottom-0.5 left-1/2 w-[150%] max-w-none -translate-x-1/2 opacity-50"
    >
      {[90, 170, 250, 330, 410].map((r) => (
        <circle key={r} cx="400" cy="420" r={r} />
      ))}
      {lines.map((l, i) => (
        <line key={i} x1="400" y1="420" x2={l.x} y2={l.y} />
      ))}
      {[[400, 90], [248, 236], [552, 236], [160, 330], [640, 330], [330, 180]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" fill="#65C0E9" stroke="none" />
      ))}
    </svg>
  );
}

// Shakes a field's box when it fails validation.
function shakeField(box: HTMLElement | null) {
  const el = box?.querySelector<HTMLElement>(".field-line");
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.animate(
    [{ transform: "none" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }],
    { duration: 360, easing: "cubic-bezier(.36,.07,.19,.97)" },
  );
}

function SignInDemo({ t }: { t: T }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [first, setFirst] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [toast, setToast] = useState<{ id: number; title: string; text: string } | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const emailBox = useRef<HTMLDivElement>(null);
  const passwordBox = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (step === 2) otpRef.current?.focus();
  }, [step]);

  const notify = (title: string, text: string) => setToast({ id: Date.now(), title, text });

  // Staggered entrance: each row fades in .06s after the one before it.
  let k = 0;
  const nx = () => ({ animationDelay: `${((first ? 0.15 : 0) + k++ * 0.06).toFixed(2)}s` });

  const submit = () => {
    if (loading) return;
    const next = {
      email: EMAIL_RE.test(email.trim())
        ? undefined
        : t("Enter your email address, like name@example.com.", "أدخل بريدك الإلكتروني مثل name@example.com."),
      password:
        password.length >= 6
          ? undefined
          : t("The password needs at least 6 characters.", "تحتاج كلمة المرور إلى 6 أحرف على الأقل."),
    };
    setErrors(next);
    if (next.email) shakeField(emailBox.current);
    if (next.password) shakeField(passwordBox.current);
    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();
    setLoading(true);
    later(() => {
      setLoading(false);
      setFirst(false);
      setCode("");
      setCodeError("");
      setStep(2);
    }, 900);
  };

  const onEnter = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") submit();
  };

  return (
    <div className="relative grid min-h-160 gap-6 bg-layer p-6 md:grid-cols-[1fr_1.05fr]">
      <style>{SIGN_IN_CSS}</style>
      <div className="grid place-items-center px-2 py-6">
        <div className="grid w-full max-w-95 gap-3.5">
          {step === 1 && (
            <>
              <div className="si-in-down" style={nx()}>
                <h2 className="text-[34px] font-normal text-heading">{t("Welcome back", "مرحبًا بعودتك")}</h2>
              </div>
              <p className="si-in-down -mt-1.5 mb-1.5 text-ink-2" style={nx()}>
                {t(
                  "Sign in to manage your services, invoices and support requests.",
                  "سجّل الدخول لإدارة خدماتك وفواتيرك وطلبات الدعم.",
                )}
              </p>
              <div ref={emailBox} className="si-in-up" style={nx()}>
                <TextInput
                  ref={emailRef}
                  label={t("Email address", "البريد الإلكتروني")}
                  type="email"
                  dir="ltr"
                  autoComplete="username"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={onEnter}
                  invalid={errors.email}
                />
              </div>
              <div ref={passwordBox} className="si-in-up" style={nx()}>
                <PasswordInput
                  ref={passwordRef}
                  label={t("Password", "كلمة المرور")}
                  autoComplete="current-password"
                  leading={null}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={onEnter}
                  invalid={errors.password}
                />
              </div>
              <div className="si-in-up flex flex-wrap items-center justify-between gap-3" style={nx()}>
                <Checkbox label={t("Keep me signed in", "إبقني مسجلًا")} name="remember" />
                <Link
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    notify(t("Reset link sent", "تم إرسال رابط إعادة التعيين"), t("Check your email", "تحقق من بريدك"));
                  }}
                >
                  {t("Reset password", "إعادة تعيين كلمة المرور")}
                </Link>
              </div>
              <Button
                size="md"
                full
                className="si-in-up"
                style={nx()}
                onClick={submit}
                aria-busy={loading || undefined}
                icon={loading ? <Loading size="small" label="" className="[&_circle:first-child]:stroke-white/30 [&_svg]:text-white" /> : <ArrowRight className="rtl:-scale-x-100" />}
              >
                {t("Sign in", "تسجيل الدخول")}
              </Button>
              <div className="si-or si-in-up flex items-center gap-3 text-[12.5px] text-ink-3" style={nx()}>
                {t("Or continue with", "أو تابع باستخدام")}
              </div>
              <Button
                kind="tertiary"
                size="md"
                full
                className="si-in-up flex-row-reverse"
                style={nx()}
                icon={<Globe />}
                onClick={() =>
                  notify(t("Google sign-in", "الدخول عبر Google"), t("Not connected in this demo", "غير متصل في هذا العرض"))
                }
              >
                {t("Continue with Google", "المتابعة باستخدام Google")}
              </Button>
              <div className="si-in-up text-center text-[13px] text-ink-2" style={nx()}>
                {t("New to ScopeSky? ", "جديد في سكوب سكاي؟ ")}
                <Link href="#" className="text-[13px]" onClick={(e) => e.preventDefault()}>
                  {t("Create an account", "أنشئ حسابًا")}
                </Link>
              </div>
            </>
          )}
          {step === 2 && (
            <div className="si-step grid gap-4">
              <Button
                kind="ghost"
                size="sm"
                className="flex-row-reverse justify-self-start"
                icon={<ArrowLeft className="rtl:-scale-x-100" />}
                onClick={() => setStep(1)}
              >
                {t("Back", "رجوع")}
              </Button>
              <h2 className="text-[28px] font-normal text-heading">{t("Check your phone", "تحقق من هاتفك")}</h2>
              <InputOTP
                ref={otpRef}
                value={code}
                onValueChange={(c) => {
                  setCode(c);
                  if (codeError) setCodeError("");
                }}
                onComplete={(c) => {
                  if (c === "123456") later(() => setStep(3), 700);
                  else setCodeError(t("That code is not right. Check it and try again.", "الرمز غير صحيح. تحقق منه وحاول مجددًا."));
                }}
                invalid={codeError || undefined}
              />
              <p className="m-0 text-[13px] text-ink-3">{t("Code: 123456", "الرمز: 123456")}</p>
            </div>
          )}
          {step === 3 && (
            <div className="si-step grid justify-items-center gap-3 text-center">
              <CheckCircle2 aria-hidden className="size-14 animate-[pop_.4s_var(--ss-ease-spring)] text-success" />
              <h2 className="text-[28px] font-normal text-heading">{t("Welcome back, Ahmed", "مرحبًا بعودتك يا أحمد")}</h2>
              <p className="m-0 text-ink-2">{t("Opening your portal…", "جارٍ فتح البوابة…")}</p>
              <Loading variant="luma" size="sm" label={t("Opening your portal…", "جارٍ فتح البوابة…")} />
            </div>
          )}
        </div>
      </div>
      <aside className="si-in-art relative order-first flex min-h-105 flex-col overflow-hidden rounded-box bg-[radial-gradient(circle_at_50%_110%,#0a5f86_0,#004969_45%,#003a55_100%)] p-6 text-white md:order-0 md:min-h-140">
        <span
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.28)_1px,transparent_1.4px)] bg-size-[22px_22px] opacity-55"
        />
        <SignInRadar />
        <div
          className="si-in-down relative self-start rounded-box bg-white px-3.5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,.2)]"
          style={{ animationDelay: ".25s" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/scopesky-logo.png" alt="ScopeSky Communications" className="block h-16 w-auto" />
        </div>
        <div className="relative mt-auto pb-4.5">
          <div className="si-in-up text-[11px] uppercase tracking-[.08em] opacity-80" style={{ animationDelay: ".35s" }}>
            {t("Customer portal", "بوابة العملاء")}
          </div>
          <h3 className="si-in-up my-2.5 text-balance text-[30px] leading-tight text-white" style={{ animationDelay: ".42s" }}>
            {t("Fast, reliable internet for every home and business.", "إنترنت سريع وموثوق لكل منزل وعمل.")}
          </h3>
          <p className="si-in-up m-0 max-w-95 text-sm opacity-85" style={{ animationDelay: ".5s" }}>
            {t(
              "Dependable connectivity, with your services, invoices and support in one place.",
              "اتصال يعتمد عليه، مع خدماتك وفواتيرك والدعم في مكان واحد.",
            )}
          </p>
        </div>
        <div className="relative grid grid-cols-3 gap-2.5">
          {[
            [<Globe key="g" />, t("My plan", "باقتي"), t("Fiber 300 · active", "ألياف 300 · فعّالة")],
            [<FileText key="f" />, t("Invoices", "الفواتير"), t("Nothing due", "لا مستحقات")],
            [<Info key="i" />, t("Support", "الدعم"), t("Replies within a day", "الرد خلال يوم")],
          ].map(([icon, title, sub], i) => (
            <div
              key={i}
              className="si-in-up flex min-h-24 flex-col justify-between rounded-box bg-white p-3 text-[13px] text-[#0F172A] [&_svg]:size-5 [&_svg]:text-[#0183BE]"
              style={{ animationDelay: `${0.6 + i * 0.08}s` }}
            >
              {icon}
              <span>
                <b className="font-semibold">{title}</b>
                <small className="block text-[11.5px] text-[#64748B]">{sub}</small>
              </span>
            </div>
          ))}
        </div>
      </aside>
      {toast && (
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-4">
          <Notification
            key={toast.id}
            variant="toast"
            kind="info"
            title={toast.title}
            subtitle={toast.text}
            onClose={() => setToast(null)}
            className="pointer-events-auto"
          />
        </div>
      )}
    </div>
  );
}

export function SignInPattern() {
  const [run, setRun] = useState(0);
  return (
    <PatternFrame title="Sign-in form" defaultRtl onReplay={() => setRun((r) => r + 1)}>
      {(t) => <SignInDemo key={`${run}-${t("en", "ar")}`} t={t} />}
    </PatternFrame>
  );
}

export function DataViewPattern() {
  const [sheet, setSheet] = useState(false);
  return (
    <PatternFrame title="Data view">
      {(t) => (
        <div className="flex flex-col gap-6 bg-bg p-4 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-ink-2">
                {t("Home / Service requests", "الرئيسية / طلبات الخدمة")}
              </p>
              <h3 className="mt-1 text-[1.75rem] text-ink">
                {t("Service requests", "طلبات الخدمة")}
              </h3>
            </div>
            <div className="flex gap-2">
              <Button kind="tertiary" size="md" icon={<Download />}>
                {t("Export", "تصدير")}
              </Button>
              <Button size="md" icon={<Plus />} onClick={() => setSheet(true)}>
                {t("New request", "طلب جديد")}
              </Button>
            </div>
          </div>
          <Tabs
            label={t("Request status", "حالة الطلب")}
            tabs={[
              {
                label: t("All", "الكل") + " (6)",
                content: (
                  <DataTable
                    columns={requestColumns(t)}
                    data={requests}
                    selectable
                    title={t("All requests", "كل الطلبات")}
                    description={t(
                      "Sorted by newest first.",
                      "مرتبة من الأحدث.",
                    )}
                    zebra
                  />
                ),
              },
              {
                label: t("Open", "مفتوحة") + " (3)",
                content: (
                  <DataTable
                    columns={requestColumns(t)}
                    data={requests.filter((r) => r.status !== "Active")}
                    selectable
                    title={t("Open requests", "الطلبات المفتوحة")}
                    tone="sky"
                  />
                ),
              },
              {
                label: t("Closed", "مغلقة") + " (3)",
                content: (
                  <Empty
                    icon={<Inbox />}
                    title={t(
                      "No closed requests this month",
                      "لا طلبات مغلقة هذا الشهر",
                    )}
                    body={t(
                      "Closed requests stay here for 12 months.",
                      "تبقى الطلبات المغلقة هنا 12 شهراً.",
                    )}
                  />
                ),
              },
            ]}
          />
          <Pagination total={6} />
          <Sheet
            open={sheet}
            onOpenChange={setSheet}
            title={t("New request", "طلب جديد")}
            description={t(
              "We reply within one working day.",
              "نرد خلال يوم عمل واحد.",
            )}
            footer={
              <>
                <Button
                  kind="tertiary"
                  size="md"
                  onClick={() => setSheet(false)}
                >
                  {t("Cancel", "إلغاء")}
                </Button>
                <Button size="md" onClick={() => setSheet(false)}>
                  {t("Send request", "إرسال الطلب")}
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-4 pb-6">
              <TextInput
                label={t("Customer", "العميل")}
                placeholder="Al-Noor Clinic"
              />
              <TextArea
                label={t("What do you need?", "ما الذي تحتاجه؟")}
                maxCount={300}
              />
            </div>
          </Sheet>
        </div>
      )}
    </PatternFrame>
  );
}

export function RequestFormPattern() {
  const [sent, setSent] = useState(false);
  return (
    <PatternFrame title="Request form">
      {(t) => (
        <div className="grid gap-8 bg-bg p-4 sm:p-8 lg:grid-cols-[14rem_1fr]">
          <ProgressIndicator
            vertical
            current={1}
            steps={[
              { label: t("Service", "الخدمة") },
              { label: t("Details", "التفاصيل") },
              { label: t("Documents", "المستندات") },
              { label: t("Review", "المراجعة") },
            ]}
          />
          <form
            className="flex max-w-xl flex-col gap-8"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            {sent && (
              <Notification
                kind="success"
                title={t("Request sent", "تم إرسال الطلب")}
                subtitle={t(
                  "Reference SR-20482. We will call you within one working day.",
                  "المرجع SR-20482. سنتصل بك خلال يوم عمل واحد.",
                )}
                onClose={() => setSent(false)}
              />
            )}
            <FormGroup legend={t("Contact", "التواصل")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label={t("Full name", "الاسم الكامل")}
                  placeholder="Sara Hassan"
                />
                <TextInput
                  label={t("Phone number", "رقم الهاتف")}
                  placeholder="0770 000 0000"
                  dir="ltr"
                />
              </div>
            </FormGroup>
            <FormGroup legend={t("Request", "الطلب")}>
              <Dropdown
                label={t("Request type", "نوع الطلب")}
                options={[
                  "New line",
                  "Move my line",
                  "Upgrade plan",
                  "Fault report",
                ]}
                defaultValue="Upgrade plan"
                name="requestType"
              />
              <TextArea
                label={t("Details", "التفاصيل")}
                placeholder={t("Tell us what you need", "أخبرنا بما تحتاجه")}
                maxCount={500}
              />
            </FormGroup>
            <FileUploader title={t("Supporting documents", "مستندات داعمة")} />
            <div className="flex gap-px">
              <Button kind="secondary" className="flex-1">
                {t("Back", "رجوع")}
              </Button>
              <Button type="submit" className="flex-1">
                {t("Send request", "إرسال الطلب")}
              </Button>
            </div>
          </form>
        </div>
      )}
    </PatternFrame>
  );
}

export function EmptyStatesPattern() {
  return (
    <PatternFrame title="Empty states">
      {(t) => (
        <div className="grid gap-6 bg-bg p-4 sm:p-8 md:grid-cols-2">
          <div className="flex flex-col items-center gap-3">
            <p className="self-start text-xs text-ink-2">
              {t("First use", "الاستخدام الأول")}
            </p>
            <Empty
              icon={<Inbox />}
              title={t("No requests yet", "لا توجد طلبات بعد")}
              body={t(
                "When you open a service request, it shows up here with its status.",
                "عندما تفتح طلب خدمة، يظهر هنا مع حالته.",
              )}
              action={
                <Button size="md" icon={<Plus />}>
                  {t("New request", "طلب جديد")}
                </Button>
              }
            />
          </div>
          <div className="flex flex-col items-center gap-3">
            <p className="self-start text-xs text-ink-2">
              {t("No search results", "لا نتائج بحث")}
            </p>
            <Empty
              icon={<SearchX />}
              title={t("Nothing matches “fibre 2”", "لا شيء يطابق “fibre 2”")}
              body={t(
                "Check the spelling, or remove a filter to see more requests.",
                "تحقق من الإملاء، أو أزل عامل تصفية لرؤية المزيد.",
              )}
              action={
                <Button size="md" kind="tertiary" icon={<Filter />}>
                  {t("Clear filters", "مسح عوامل التصفية")}
                </Button>
              }
            />
          </div>
        </div>
      )}
    </PatternFrame>
  );
}
