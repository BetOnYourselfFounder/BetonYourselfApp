"use client";

type SceneName = "dawn" | "path" | "care" | "together" | "home" | "peace" | "sprout";

const skies: Record<SceneName, [string, string]> = {
  dawn: ["#FFE0C2", "#C9EBFA"],
  path: ["#D7F6E4", "#FFE7C4"],
  care: ["#D5EEF8", "#E6DCF8"],
  together: ["#FFE4C8", "#D8F3C8"],
  home: ["#FFE7C8", "#F7D6EA"],
  peace: ["#D4F0F8", "#D8F6E2"],
  sprout: ["#E7F8C8", "#FFE8C4"],
};

const labelFor: Record<SceneName, string> = {
  dawn: "A colorful sunrise over an open path, a fresh start.",
  path: "A path through green and peach hills.",
  care: "Two people sitting together under a soft sky.",
  together: "A small group gathered, each in a different warm color.",
  home: "A coral-roofed house with a green garden.",
  peace: "Blue water, a green hill, and a settled check.",
  sprout: "A bright sprout with peach and green leaves.",
};

export function Scene({ name, className = "" }: { name: SceneName; className?: string }) {
  const id = `scene-${name}`;
  const [top, bottom] = skies[name];
  return (
    <svg role="img" aria-label={labelFor[name]} viewBox="0 0 360 200" className={`w-full ${className}`}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="360" height="200" rx="28" fill={`url(#${id}-sky)`} />
      <circle cx="78" cy="48" r="22" fill="#F08A5A" />
      <circle cx="250" cy="42" r="14" fill="#7E6BC4" />
      <circle cx="300" cy="70" r="10" fill="#3E9FD4" />
      <path d="M0 146c48-36 84-20 128 4 40 22 78 10 118-12 36-20 70-16 114 10v52H0z" fill="#7DCA8A" />
      <path d="M0 168c56-22 96-8 146 12 42 16 86 6 126-10 28-12 58-8 88 8v22H0z" fill="#1F8A72" />
      {name === "dawn" || name === "path" ? (
        <path d="M48 170c28-46 58-78 86-78s22 34 8 78" fill="none" stroke="#FFF7EE" strokeWidth="7" strokeLinecap="round" />
      ) : null}
      {name === "care" ? (
        <g>
          <circle cx="140" cy="112" r="12" fill="#F08A5A" />
          <circle cx="196" cy="112" r="12" fill="#3E9FD4" />
          <path d="M124 150c10-18 22-18 32 0" fill="#1F8A72" />
          <path d="M180 150c10-18 22-18 32 0" fill="#7E6BC4" />
        </g>
      ) : null}
      {name === "together" ? (
        <g>
          <circle cx="128" cy="118" r="13" fill="#F08A5A" />
          <circle cx="164" cy="108" r="16" fill="#3E9FD4" />
          <circle cx="202" cy="118" r="13" fill="#7E6BC4" />
          <path d="M110 168c12-24 26-24 36 0 10-20 28-20 38 0 10-18 24-16 32 2v12H110z" fill="#1F8A72" />
        </g>
      ) : null}
      {name === "home" ? (
        <g>
          <path d="M128 138l32-26 32 26v30h-64z" fill="#FFF7EE" />
          <path d="M120 138l40-34 40 34" fill="#E07A4A" />
          <rect x="152" y="150" width="14" height="18" rx="2" fill="#1F8A72" />
          <circle cx="214" cy="150" r="8" fill="#7DCA8A" />
        </g>
      ) : null}
      {name === "peace" ? (
        <g>
          <ellipse cx="150" cy="158" rx="50" ry="12" fill="#3E9FD4" />
          <path d="M116 154c12 6 24 6 36 0" fill="none" stroke="#FFF7EE" strokeWidth="3" />
          <circle cx="230" cy="124" r="16" fill="#1F8A72" />
          <path d="M222 124l5 6 10-12" fill="none" stroke="#FFF7EE" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : null}
      {name === "sprout" ? (
        <g>
          <path d="M176 172v-36" stroke="#1F8A72" strokeWidth="5" strokeLinecap="round" />
          <path d="M176 146c-18-6-26-20-16-30 14 4 20 16 16 30z" fill="#F08A5A" />
          <path d="M176 152c16-2 26-14 18-26-14 6-18 16-18 26z" fill="#7DCA8A" />
          <circle cx="176" cy="128" r="5" fill="#E0B23A" />
        </g>
      ) : null}
    </svg>
  );
}

const LEAVES = ["#F08A5A", "#E0B23A", "#1F8A72", "#3E9FD4", "#7E6BC4"];

export function StreakPlant({ days }: { days: number }) {
  const leaves = Math.max(1, Math.min(5, Math.ceil(days / 2) || 1));
  return (
    <svg role="img" aria-label={days > 0 ? `A colorful plant with ${leaves} leaves for ${days} days in a row.` : "A colorful sprout, ready to grow."} viewBox="0 0 80 80" className="h-16 w-16">
      <ellipse cx="40" cy="68" rx="22" ry="6" fill="#C8EFB8" />
      <path d="M40 66V30" stroke="#1F8A72" strokeWidth="4" strokeLinecap="round" />
      {Array.from({ length: leaves }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const y = 58 - index * 6;
        return (
          <ellipse
            key={index}
            cx={40 + side * 9}
            cy={y}
            rx="9"
            ry="5"
            fill={LEAVES[index]}
            transform={`rotate(${side * -28} ${40 + side * 9} ${y})`}
          />
        );
      })}
    </svg>
  );
}
