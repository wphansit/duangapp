import type { Suit, TarotCard } from "@/data/tarot-cards";
import { DuangMark } from "@/components/DuangMark";

function SuitMark({ suit }: { suit: Suit }) {
  if (suit === "bamboo") {
    return (
      <svg viewBox="0 0 64 64" className="h-12 w-12 text-gold" aria-hidden="true">
        <path d="M24 50V16M32 50V12M40 50V18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 22c4-6 8-6 8 0M32 18c4-6 8-6 8 0" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (suit === "dew") {
    return (
      <svg viewBox="0 0 64 64" className="h-12 w-12 text-gold" aria-hidden="true">
        <path d="M22 24h20l-3 16a8 8 0 0 1-14 0z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M32 18v6M26 48h12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (suit === "feather") {
    return (
      <svg viewBox="0 0 64 64" className="h-12 w-12 text-gold" aria-hidden="true">
        <path d="M18 46c12-2 22-14 28-28-10 4-20 12-28 28z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M24 40c6-4 12-10 16-16" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="h-12 w-12 text-gold" aria-hidden="true">
      <circle cx="32" cy="32" r="14" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="32" cy="32" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function CardBack() {
  return (
    <div className="face flex flex-col items-center justify-center gap-3 border border-gold/70 bg-gradient-to-b from-[#3a2268] to-[#140a24] shadow-[inset_0_0_0_4px_rgba(16,8,24,0.65)]">
      <DuangMark className="h-10 w-10 text-gold" />
      <span className="text-[10px] tracking-[0.25em] text-gold/80">DUANG</span>
    </div>
  );
}

export function TarotCardView({
  card,
  reversed,
  revealed,
  delay = 0,
}: {
  card: TarotCard;
  reversed: boolean;
  revealed: boolean;
  delay?: number;
}) {
  return (
    <div className="scene aspect-[2/3.15] w-full">
      <div
        className={`card-3d ${revealed ? "is-up" : ""}`}
        style={{ transitionDelay: `${delay}ms` }}
      >
        <CardBack />
        <div className="face face-front flex flex-col border border-gold/80 bg-[#1a0e2e] px-1.5 py-2 text-center shadow-[inset_0_0_0_3px_rgba(16,8,24,0.8)]">
          <p className="text-[10px] leading-tight text-gold/90">{card.rankLabel}</p>
          <div className="flex flex-1 flex-col items-center justify-center gap-1">
            {card.suit ? <SuitMark suit={card.suit} /> : <DuangMark className="h-10 w-10 text-gold" />}
            <p className="text-sm font-semibold leading-tight text-gold">{card.number}</p>
          </div>
          <p className="line-clamp-2 text-[11px] leading-tight font-medium text-cream">{card.name}</p>
          <p className={`mt-1 text-[10px] ${reversed ? "text-blush" : "text-jade"}`}>{reversed ? "กลับหัว" : "หงาย"}</p>
        </div>
      </div>
    </div>
  );
}
