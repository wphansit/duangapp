"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "หน้าแรก", short: "หน้าแรก" },
  { href: "/phone", label: "เบอร์โทร", short: "เบอร์" },
  { href: "/tarot", label: "ทาโร่", short: "ทาโร่" },
  { href: "/siamsi", label: "เซียมซี", short: "เซียมซี" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function HeaderLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="หลัก">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm ${active ? "bg-gold/15 text-gold" : "text-mist hover:text-cream"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/20 bg-night/90 backdrop-blur md:hidden"
      aria-label="หลัก"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 pb-[env(safe-area-inset-bottom)]">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 items-center justify-center text-xs ${active ? "text-gold" : "text-mist"}`}
              >
                {link.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
