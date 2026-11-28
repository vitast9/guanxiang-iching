import React from 'react';

interface TaijiBaguaMarkProps {
  size?: number;
  className?: string;
}

/**
 * Exact Xiantian (Early Heaven) Bagua & Taiji emblem.
 * Order clockwise from 12 o'clock:
 * 0° 乾 [1,1,1], 45° 巽 [0,1,1], 90° 坎 [0,1,0], 135° 艮 [0,0,1],
 * 180° 坤 [0,0,0], 225° 震 [1,0,0], 270° 离 [1,0,1], 315° 兑 [1,1,0]
 * Lines are ordered inner (near center) to outer.
 */
const BAGUA_POSITIONS: { angle: number; lines: [boolean, boolean, boolean] }[] = [
  { angle: 0, lines: [true, true, true] },      // 乾
  { angle: 45, lines: [false, true, true] },    // 巽
  { angle: 90, lines: [false, true, false] },   // 坎
  { angle: 135, lines: [false, false, true] },  // 艮
  { angle: 180, lines: [false, false, false] }, // 坤
  { angle: 225, lines: [true, false, false] },  // 震
  { angle: 270, lines: [true, false, true] },   // 离
  { angle: 315, lines: [true, true, false] },   // 兑
];

export const TaijiBaguaMark: React.FC<TaijiBaguaMarkProps> = ({
  size = 36,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label="太极八卦图"
    >
      {/* Subtle outer ring */}
      <circle
        cx="50"
        cy="50"
        r="47.5"
        fill="#F6F4EE"
        stroke="#1C1B18"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />

      {/* Eight Trigrams radially arranged around the Taiji */}
      {BAGUA_POSITIONS.map(({ angle, lines }) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          {lines.map((isYang, lineIdx) => {
            // Inner line (idx 0) at y=22, middle (idx 1) at y=16.5, outer (idx 2) at y=11
            const y = 21.5 - lineIdx * 5;
            return isYang ? (
              <rect
                key={lineIdx}
                x="41"
                y={y}
                width="18"
                height="2.4"
                rx="0.5"
                fill="#1C1B18"
              />
            ) : (
              <g key={lineIdx} fill="#1C1B18">
                <rect x="41" y={y} width="7.2" height="2.4" rx="0.5" />
                <rect x="51.8" y={y} width="7.2" height="2.4" rx="0.5" />
              </g>
            );
          })}
        </g>
      ))}

      {/* Inner boundary ring around Taiji */}
      <circle
        cx="50"
        cy="50"
        r="21.5"
        fill="#F6F4EE"
        stroke="#1C1B18"
        strokeWidth="1.4"
      />

      {/* Taiji Yin-Yang Core (radius 21) */}
      <g>
        {/* Left half Yin (Ink Black), bulging right at bottom around (50, 60.5) */}
        <path
          d="M 50 29 A 21 21 0 0 0 50 71 A 10.5 10.5 0 0 0 50 50 A 10.5 10.5 0 0 1 50 29 Z"
          fill="#1C1B18"
        />
        {/* Right half Yang (Xuan Paper White), bulging left at top around (50, 39.5) */}
        <path
          d="M 50 29 A 21 21 0 0 1 50 71 A 10.5 10.5 0 0 0 50 50 A 10.5 10.5 0 0 1 50 29 Z"
          fill="#F6F4EE"
        />
        {/* Upper Yin eye inside Yang lobe (centered at 50, 39.5) */}
        <circle cx="50" cy="39.5" r="3" fill="#1C1B18" />
        {/* Lower Yang eye inside Yin lobe (centered at 50, 60.5) */}
        <circle cx="50" cy="60.5" r="3" fill="#F6F4EE" />
      </g>
    </svg>
  );
};
