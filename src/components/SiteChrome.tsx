import Link from "next/link";
import { Disclaimer } from "@/components/Disclaimer";
import { DuangMark } from "@/components/DuangMark";
import { HeaderLinks } from "@/components/SiteNav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-gold/15 bg-night/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 text-cream" aria-label="ไปหน้าแรก ดวงแอป">
          <DuangMark className="h-8 w-8 text-gold" />
          <span className="text-lg font-semibold">ดวงแอป</span>
        </Link>
        <HeaderLinks />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-3xl px-4 pt-4 pb-6">
      <Disclaimer />
      <p className="mt-4 text-xs text-mist/70">© 2026 ดวงแอป · DuangApp</p>
    </footer>
  );
}
