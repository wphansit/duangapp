import { suitNames, type Suit, type TarotCard } from "@/data/tarot-cards";

const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
const COURT: Record<number, string> = { 11: "สาร", 12: "อัศวิน", 13: "ราชินี", 14: "ราชา" };

function cardIndex(card: TarotCard): string {
  if (card.arcana === "major") return ROMAN[card.number] ?? String(card.number);
  return COURT[card.number] ?? String(card.number);
}

/** กรอบทองสองชั้น มุมประดับ ใช้ทั้งหน้าและหลังไพ่ viewBox ตรงกับสัดส่วนไพ่ 2 : 3.15 */
function CardFrame() {
  const corner = "M0 14 V4 a4 4 0 0 1 4 -4 H14 M4 10 l6 -6";
  return (
    <svg viewBox="0 0 200 315" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="5" y="5" width="190" height="305" rx="11" fill="none" stroke="#e6c56b" strokeOpacity="0.85" strokeWidth="1.6" />
      <rect x="11" y="11" width="178" height="293" rx="7" fill="none" stroke="#e6c56b" strokeOpacity="0.4" strokeWidth="0.8" />
      <g fill="none" stroke="#e6c56b" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.9">
        <path d={corner} transform="translate(16 16)" />
        <path d={corner} transform="translate(184 16) scale(-1 1)" />
        <path d={corner} transform="translate(16 299) scale(1 -1)" />
        <path d={corner} transform="translate(184 299) scale(-1 -1)" />
      </g>
    </svg>
  );
}

/** วงรัศมีหลังสัญลักษณ์ชุดไพ่ */
function Halo({ className = "" }: { className?: string }) {
  const rays = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="52" fill="none" stroke="#e6c56b" strokeOpacity="0.35" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="44" fill="#e6c56b" fillOpacity="0.06" stroke="#e6c56b" strokeOpacity="0.55" strokeWidth="1" />
      <g stroke="#e6c56b" strokeOpacity="0.35" strokeWidth="0.8" strokeLinecap="round">
        {rays.map((deg) => (
          <line key={deg} x1="60" y1="4" x2="60" y2={deg % 45 === 0 ? 12 : 9} transform={`rotate(${deg} 60 60)`} />
        ))}
      </g>
    </svg>
  );
}

function SuitMark({ suit, className = "" }: { suit: Suit; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (suit === "bamboo") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <g {...common} strokeWidth="2">
          <path d="M26 54V12M38 54V16" />
          <path d="M23 24h6M23 38h6M35 28h6M35 42h6" strokeWidth="1.6" />
          <path d="M26 18c-6-1-10 2-12 6 5 1 9-1 12-6zM38 22c6-1 10 2 12 6-5 1-9-1-12-6z" strokeWidth="1.4" />
        </g>
      </svg>
    );
  }
  if (suit === "dew") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <g {...common} strokeWidth="1.8">
          <path d="M18 22h28c0 10-6 17-14 17s-14-7-14-17z" />
          <path d="M32 39v9M24 52h16M26 48h12" />
          <path d="M32 8c-3 4-4.5 6.5-4.5 8.5a4.5 4.5 0 0 0 9 0c0-2-1.5-4.5-4.5-8.5z" fill="currentColor" fillOpacity="0.25" />
        </g>
      </svg>
    );
  }
  if (suit === "feather") {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <g {...common} strokeWidth="1.8">
          <path d="M16 50C20 30 32 16 50 12c-2 18-14 32-34 38z" />
          <path d="M16 50L42 22" strokeWidth="1.4" />
          <path d="M26 39l-4-6M31 33l-3-7M36 28l-2-7M30 40l6 1M35 34l6 0M40 28l5-1" strokeWidth="1.1" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g {...common} strokeWidth="1.8">
        <circle cx="32" cy="32" r="20" />
        <circle cx="32" cy="32" r="16" strokeWidth="1" />
        <rect x="26" y="26" width="12" height="12" />
      </g>
    </svg>
  );
}

function MajorMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 10l5.5 16.5H55l-14 10 5.5 17L32 43l-14.5 10.5 5.5-17-14-10h17.5z" strokeWidth="1.6" />
        <circle cx="32" cy="34" r="5" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

export function CardBack() {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <div className="face bg-[radial-gradient(circle_at_50%_45%,#3a2268_0%,#1d1036_55%,#120a20_100%)]">
      <svg viewBox="0 0 200 315" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id="tarot-lattice" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M7 0L14 7L7 14L0 7z" fill="none" stroke="#e6c56b" strokeOpacity="0.09" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect x="11" y="11" width="178" height="293" rx="7" fill="url(#tarot-lattice)" />
        <g transform="translate(100 157)" fill="none" stroke="#e6c56b" strokeLinecap="round">
          <circle r="58" strokeOpacity="0.3" strokeWidth="0.8" />
          <circle r="46" strokeOpacity="0.55" strokeWidth="1" />
          {petals.map((deg) => (
            <path key={deg} d="M0 -46 C10 -30 10 -18 0 -12 C-10 -18 -10 -30 0 -46z" transform={`rotate(${deg})`} strokeOpacity="0.6" strokeWidth="0.9" />
          ))}
          <circle r="12" strokeOpacity="0.8" strokeWidth="1.2" />
          <circle r="4" fill="#e6c56b" stroke="none" />
        </g>
        <g fill="#e6c56b" fillOpacity="0.7">
          <circle cx="100" cy="40" r="1.6" />
          <circle cx="100" cy="275" r="1.6" />
        </g>
      </svg>
      <CardFrame />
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
  const index = cardIndex(card);
  const isNumeral = !(card.number in COURT) || card.arcana === "major";
  return (
    <div className="scene aspect-[2/3.15] w-full">
      <div className={`card-3d ${revealed ? "is-up" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
        <CardBack />
        <div className="face face-front bg-[linear-gradient(180deg,#24143e_0%,#170c2a_100%)] @container">
          <CardFrame />
          <div className="relative flex h-full flex-col items-center px-[9%] pt-[9%] pb-[8%] text-center">
            <p className={`text-[clamp(10px,9cqw,18px)] leading-none text-gold ${isNumeral ? "font-serif tracking-[0.12em]" : "font-semibold"}`}>
              {index}
            </p>
            <p className="mt-[3%] truncate text-[clamp(8px,6cqw,11px)] leading-tight text-gold/70">
              {card.suit ? suitNames[card.suit] : "ไพ่ใหญ่"}
            </p>

            <div className={`relative my-auto aspect-square w-[78%] ${reversed ? "rotate-180" : ""}`}>
              <Halo className="absolute inset-0 h-full w-full" />
              <div className="absolute inset-[24%] text-gold">
                {card.suit ? <SuitMark suit={card.suit} className="h-full w-full" /> : <MajorMark className="h-full w-full" />}
              </div>
            </div>

            <div className="w-full border-t border-gold/30 pt-[5%]">
              <p className="line-clamp-2 text-[clamp(10px,7.5cqw,14px)] font-medium leading-tight text-cream">{card.name}</p>
              <p className={`mt-[3%] text-[clamp(8px,6cqw,11px)] ${reversed ? "text-blush" : "text-jade"}`}>
                {reversed ? "กลับหัว" : "หงาย"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
