import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/docs/site-header";
import { Sidebar } from "@/components/docs/sidebar";
import { themeScript } from "@/components/docs/theme";
import "./globals.css";

// Vazirmatn v33.0.3 (OFL, see fonts/Vazirmatn-OFL.txt), self-hosted: one variable file
// covers Arabic and Latin and every weight.
// The font's own ascent (1.0254em) is nearly twice its descent (0.5371em), so text sits
// about 0.09em high in its line box and looks off-center beside icons. These overrides keep
// the same total height (1.5625em) but center the line on the letters (between x-height
// 0.528em and cap height 0.80em). README "Fonts" shows the same values for other apps.
const vazirmatn = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
  declarations: [
    { prop: "ascent-override", value: "111.33%" },
    { prop: "descent-override", value: "44.92%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ScopeSky UI", template: "%s · ScopeSky UI" },
  description: "Components, tokens and patterns for every ScopeSky website, hand-built with React and Tailwind CSS and themed in ScopeSky blue.",
  icons: { icon: "/scopesky-logo.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${vazirmatn.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-canvas antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-[100] focus:rounded-box focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-white">
          Skip to content
        </a>
        <div className="flex min-h-dvh flex-col gap-2 p-2">
          <SiteHeader />
          <div className="flex flex-1 items-start gap-2">
            <Sidebar />
            <main id="main" className="min-h-[calc(100dvh-80px)] min-w-0 flex-1 self-stretch rounded-box border border-line bg-bg">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
