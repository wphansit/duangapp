/** ภาพกระบอกเซียมซีไม้ไผ่ลงรักสีแดงคาดทอง กับไม้เซียมซีปลายแดง */

const STICKS = [
  { x: 80, top: 30, tilt: -10 },
  { x: 91, top: 16, tilt: -6 },
  { x: 102, top: 24, tilt: -2 },
  { x: 112, top: 8, tilt: 1 },
  { x: 122, top: 20, tilt: 4 },
  { x: 133, top: 14, tilt: 7 },
  { x: 144, top: 28, tilt: 11 },
];

export function SiamSiCup({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 224 240" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ss-tube" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#4a0f14" />
          <stop offset="0.28" stopColor="#8c2420" />
          <stop offset="0.42" stopColor="#a8322a" />
          <stop offset="0.7" stopColor="#6e1a18" />
          <stop offset="1" stopColor="#3a0b10" />
        </linearGradient>
        <linearGradient id="ss-band" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8a6424" />
          <stop offset="0.35" stopColor="#f3d98c" />
          <stop offset="0.55" stopColor="#e6c56b" />
          <stop offset="1" stopColor="#7a561c" />
        </linearGradient>
        <linearGradient id="ss-stick" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#c9a46a" />
          <stop offset="0.5" stopColor="#f2e2b8" />
          <stop offset="1" stopColor="#b48c50" />
        </linearGradient>
        <radialGradient id="ss-shadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="112" cy="226" rx="70" ry="9" fill="url(#ss-shadow)" />

      {/* ไม้เซียมซี วาดก่อนขอบหน้ากระบอกเพื่อให้ดูเสียบอยู่ข้างใน */}
      {STICKS.map((s) => (
        <g key={s.x} transform={`rotate(${s.tilt} ${s.x} 96)`}>
          <rect x={s.x - 4} y={s.top} width="8" height={100 - s.top} rx="0.8" fill="url(#ss-stick)" />
          <rect x={s.x - 4} y={s.top} width="8" height="22" rx="0.8" fill="#a8261f" />
          <rect x={s.x - 4} y={s.top + 22} width="8" height="1.6" fill="#e6c56b" />
        </g>
      ))}

      {/* ปากกระบอกด้านใน */}
      <ellipse cx="112" cy="92" rx="52" ry="11" fill="#1c0608" />

      {/* ตัวกระบอก */}
      <path d="M60 92 V206 a52 12 0 0 0 104 0 V92 a52 11 0 0 1 -104 0z" fill="url(#ss-tube)" />

      {/* แถบทองที่ข้อไผ่ */}
      <path d="M60 104 a52 11 0 0 0 104 0 v8 a52 11 0 0 1 -104 0z" fill="url(#ss-band)" />
      <path d="M60 186 a52 11 0 0 0 104 0 v8 a52 11 0 0 1 -104 0z" fill="url(#ss-band)" />

      {/* ตราดวงกลางกระบอก */}
      <g transform="translate(112 150)" fill="none" stroke="#e6c56b" strokeLinecap="round">
        <circle r="20" strokeWidth="1.4" opacity="0.9" />
        <circle r="15" strokeWidth="0.8" opacity="0.6" />
        <circle r="3.5" fill="#e6c56b" stroke="none" />
        <path
          d="M0 -12v5M0 7v5M-12 0h5M7 0h5M-8.5 -8.5l3.5 3.5M5 5l3.5 3.5M8.5 -8.5l-3.5 3.5M-5 5l-3.5 3.5"
          strokeWidth="1.3"
        />
      </g>

      {/* แสงสะท้อนบนผิวรัก */}
      <path d="M76 118 V196" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="5" strokeLinecap="round" />

      {/* ขอบปากกระบอก */}
      <ellipse cx="112" cy="92" rx="52" ry="11" fill="none" stroke="url(#ss-band)" strokeWidth="4" />
    </svg>
  );
}

export function SiamSiStickArt({ number, className = "" }: { number: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 200" className={className} role="img" aria-label={`ไม้เซียมซีหมายเลข ${number}`}>
      <defs>
        <linearGradient id="ss-stick-big" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#c9a46a" />
          <stop offset="0.5" stopColor="#f6e8c4" />
          <stop offset="1" stopColor="#b48c50" />
        </linearGradient>
      </defs>
      <rect x="10" y="4" width="28" height="192" rx="3" fill="url(#ss-stick-big)" />
      <rect x="10" y="4" width="28" height="40" rx="3" fill="#a8261f" />
      <rect x="10" y="40" width="28" height="4" fill="#a8261f" />
      <rect x="10" y="44" width="28" height="3" fill="#e6c56b" />
      <text
        x="24"
        y="120"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#3a1a0c"
        fontSize={number >= 10 ? 20 : 24}
        fontWeight="700"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {number}
      </text>
    </svg>
  );
}
