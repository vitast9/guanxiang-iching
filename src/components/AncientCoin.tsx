import React, { useId } from 'react';

interface AncientCoinProps {
  /** 'bei' = 背面 (阳=3), 'zi' = 字面 (阴=2) */
  face: 'bei' | 'zi';
  size?: 'sm' | 'lg';
  animate?: boolean;
}

export const AncientCoin: React.FC<AncientCoinProps> = ({
  face,
  size = 'sm',
  animate = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const px = size === 'lg' ? 68 : 30;
  const isBei = face === 'bei';

  // Unique IDs for SVG gradients and masks
  const rimGradId = `rim-${uid}`;
  const fieldGradId = `field-${uid}`;
  const holeMaskId = `hole-${uid}`;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 100 100"
      className={`shrink-0 drop-shadow-[0_2px_3px_rgba(28,27,24,0.18)] select-none ${
        animate ? 'animate-coin-settle' : ''
      }`}
      role="img"
      aria-label={isBei ? '铜钱背面（阳，计3）' : '铜钱字面（阴，计2）'}
    >
      <defs>
        {/* Raised bronze rim metallic gradient */}
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isBei ? '#E4C27A' : '#D3AE65'} />
          <stop offset="45%" stopColor={isBei ? '#B88B3E' : '#9E7430'} />
          <stop offset="100%" stopColor={isBei ? '#7A561E' : '#664617'} />
        </linearGradient>

        {/* Recessed coin field patina gradient */}
        <radialGradient id={fieldGradId} cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor={isBei ? '#C59A4B' : '#8A6C3B'} />
          <stop offset="65%" stopColor={isBei ? '#9A722E' : '#654C26'} />
          <stop offset="100%" stopColor={isBei ? '#6F4E1B' : '#4A3619'} />
        </radialGradient>

        {/* True transparent center square hole mask */}
        <mask id={holeMaskId}>
          <circle cx="50" cy="50" r="48" fill="white" />
          <rect x="36" y="36" width="28" height="28" rx="1.5" fill="black" />
        </mask>
      </defs>

      <g mask={`url(#${holeMaskId})`}>
        {/* Outer bevel & base */}
        <circle cx="50" cy="50" r="48" fill={`url(#${rimGradId})`} />

        {/* Recessed inner surface */}
        <circle cx="50" cy="50" r="41" fill={`url(#${fieldGradId})`} />

        {/* Subtle inner patina ring */}
        <circle
          cx="50"
          cy="50"
          r="40.5"
          fill="none"
          stroke="#4A3516"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Raised rim around the center square hole (郭) */}
        <rect
          x="33"
          y="33"
          width="34"
          height="34"
          rx="2"
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="4.5"
        />
        <rect
          x="32"
          y="32"
          width="36"
          height="36"
          rx="2.5"
          fill="none"
          stroke="#4A3516"
          strokeOpacity="0.4"
          strokeWidth="0.9"
        />

        {isBei ? (
          /* Reverse side (背 · 阳=3): burnished bronze with traditional twin Manchu/scroll motifs */
          <g fill="#E5C581" fillOpacity="0.92" stroke="#5A3E15" strokeWidth="0.6">
            {/* Left ornamental scroll */}
            <path d="M19,40 C23,37 26,41 24,46 C22,50 26,53 23,58 C21,62 18,60 19,56 C20,52 17,49 18,45 Z" />
            <circle cx="21" cy="36" r="1.8" />
            {/* Right ornamental scroll */}
            <path d="M81,40 C77,37 74,41 76,46 C78,50 74,53 77,58 C79,62 82,60 81,56 C80,52 83,49 82,45 Z" />
            <circle cx="79" cy="36" r="1.8" />
            {/* Top & bottom subtle auspicious dots */}
            <circle cx="50" cy="21" r="2.2" />
            <circle cx="50" cy="79" r="2.2" />
          </g>
        ) : (
          /* Obverse side (字 · 阴=2): classic four relief characters 乾隆通宝 */
          <g
            fill="#E7C986"
            stroke="#3F2D12"
            strokeWidth="0.5"
            fontFamily="Songti SC, STSong, SimSun, serif"
            fontWeight="700"
            fontSize="14.5"
            textAnchor="middle"
            dominantBaseline="central"
          >
            <text x="50" y="21.5">乾</text>
            <text x="50" y="79">隆</text>
            <text x="79" y="50.5">通</text>
            <text x="21" y="50.5">宝</text>
          </g>
        )}

        {/* Outer metallic specular highlight */}
        <circle
          cx="50"
          cy="50"
          r="46.5"
          fill="none"
          stroke="#FFF3D1"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
};
