import Link from "next/link";
import type { ReactNode } from "react";

type IconName = "phone" | "cards" | "sticks" | "moon" | "mask" | "image" | "scroll" | "bag";

function Icon({ name }: { name: IconName }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const paths: Record<IconName, ReactNode> = {
    phone: <path {...common} d="M8 4.5h8.5v15H8zM11 16.5h2.5" />,
    cards: (
      <>
        <rect {...common} x="7" y="6" width="10" height="14" rx="1.5" />
        <path {...common} d="M10 4.5h8.5V16" />
      </>
    ),
    sticks: (
      <>
        <path {...common} d="M9 19c0-6 2-9 3-12M15 19c0-6-2-9-3-12M12 19v-8" />
        <path {...common} d="M6.5 19.5h11" />
      </>
    ),
    moon: <path {...common} d="M15 6.5a6.5 6.5 0 1 0 3 12.2A7 7 0 0 1 15 6.5z" />,
    mask: (
      <>
        <circle {...common} cx="9" cy="12" r="3" />
        <circle {...common} cx="15" cy="12" r="3" />
        <path {...common} d="M8 16.5c1.2 1.4 2.6 2 4 2s2.8-.6 4-2" />
      </>
    ),
    image: (
      <>
        <rect {...common} x="4.5" y="6" width="15" height="12" rx="1.5" />
        <path {...common} d="m7 15 3-3 2 2 2-2.5L17 15" />
      </>
    ),
    scroll: (
      <>
        <path {...common} d="M8 5.5h8.5V18H8z" />
        <path {...common} d="M10.5 9h4M10.5 12h4M10.5 15h2.5" />
      </>
    ),
    bag: (
      <>
        <path {...common} d="M7 9h10l-.8 9.5H7.8z" />
        <path {...common} d="M9.5 9V7.5a2.5 2.5 0 0 1 5 0V9" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export function FeatureCard({
  href,
  title,
  description,
  icon,
  soon = false,
}: {
  href?: string;
  title: string;
  description: string;
  icon: IconName;
  soon?: boolean;
}) {
  const body = (
    <>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="font-semibold text-cream">{title}</span>
          {soon ? (
            <span className="rounded-full border border-gold/30 px-2 py-0.5 text-[11px] text-gold">เร็วๆ นี้</span>
          ) : (
            <span className="text-gold" aria-hidden="true">
              →
            </span>
          )}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-mist">{description}</span>
      </span>
    </>
  );

  if (href && !soon) {
    return (
      <Link href={href} className="panel flex h-full gap-3 p-4 transition hover:border-gold/50">
        {body}
      </Link>
    );
  }

  return (
    <div className="panel flex h-full gap-3 p-4 opacity-80" aria-disabled="true">
      {body}
    </div>
  );
}
