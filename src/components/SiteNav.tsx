"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "หน้าแรก", short: "หน้าแรก" },
  { href: "/birth", label: "วันเกิด", short: "วันเกิด" },
  { href: "/sompong", label: "สมพงศ์", short: "สมพงศ์" },
  { href: "/lucky-colors", label: "สีมงคล", short: "สีมงคล" },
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
    <nav className="hidden items-center gap-1 overflow-x-auto md:flex" aria-label="หลัก">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-2.5 py-1.5 text-sm whitespace-nowrap ${active ? "bg-gold/15 text-gold" : "text-mist hover:text-cream"}`}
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
      <ul className="mx-auto flex max-w-5xl overflow-x-auto px-1 pb-[env(safe-area-inset-bottom)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <li key={link.href} className="min-w-[4.5rem] flex-1">
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 items-center justify-center px-2 text-center text-xs whitespace-nowrap ${active ? "text-gold" : "text-mist"}`}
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
