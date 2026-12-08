import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import { BottomNav } from "@/components/SiteNav";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  subsets: ["latin", "thai"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ดวงแอป",
    template: "%s · ดวงแอป",
  },
  description:
    "เว็บดูดวงภาษาไทยเพื่อความบันเทิง อ่านดวงวันเกิด สมพงศ์คู่ สีมงคล วิเคราะห์เบอร์โทร เปิดไพ่ทาโร่ และเขย่าเซียมซีออนไลน์",
  applicationName: "DuangApp",
};

export const viewport: Viewport = {
  themeColor: "#100818",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${notoSansThai.variable} h-full`}>
      <body className="flex min-h-full flex-col font-sans antialiased">
        <div className="sky" aria-hidden="true" />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-night"
        >
          ข้ามไปเนื้อหา
        </a>
        <SiteHeader />
        <main id="content" className="relative z-10 flex-1">
          {children}
        </main>
        <SiteFooter />
        <div className="h-16 md:hidden" aria-hidden="true" />
        <BottomNav />
      </body>
    </html>
  );
}
