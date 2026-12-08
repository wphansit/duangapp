import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <header className="mb-6">
      <p className="text-sm tracking-wide text-gold">{eyebrow}</p>
      <h1 className="mt-1 text-3xl font-semibold text-cream">{title}</h1>
      <p className="mt-3 leading-relaxed text-mist">{children}</p>
    </header>
  );
}
