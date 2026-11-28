import React from 'react';
import { SixLines } from '../types/iching';
import { getYaoName } from '../data/trigrams';

interface HexagramDiagramProps {
  lines: SixLines;
  movingIndices?: number[];
  previewIndex?: number | null;
  selectedLineIndex?: number | null;
  onLineClick?: (index: number) => void;
  onLineHover?: (index: number | null) => void;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  trigramDivider?: boolean;
}

export const HexagramDiagram: React.FC<HexagramDiagramProps> = ({
  lines,
  movingIndices = [],
  previewIndex = null,
  selectedLineIndex = null,
  onLineClick,
  onLineHover,
  size = 'md',
  showLabels = false,
  trigramDivider = false,
}) => {
  // Display from top (index 5, 上爻) to bottom (index 0, 初爻)
  const indices = [5, 4, 3, 2, 1, 0];

  const dimensions = {
    sm: { width: 'w-14', barH: 'h-1.5', gap: 'gap-1', yinGap: 'w-2', text: 'text-[11px]', pad: 'py-0.5' },
    md: { width: 'w-32', barH: 'h-2.5', gap: 'gap-2', yinGap: 'w-4', text: 'text-xs', pad: 'py-1' },
    lg: { width: 'w-44', barH: 'h-3.5', gap: 'gap-2.5', yinGap: 'w-5', text: 'text-xs', pad: 'py-1.5' },
  }[size];

  const isInteractive = Boolean(onLineClick || onLineHover);

  return (
    <div className={`flex flex-col ${dimensions.gap} select-none`} role="group" aria-label="六爻卦象">
      {indices.map((lineIdx) => {
        const isYang = lines[lineIdx];
        const isMoving = movingIndices.includes(lineIdx);
        const isPreview = previewIndex === lineIdx;
        const isSelected = selectedLineIndex === lineIdx;
        const yaoLabel = getYaoName(lineIdx, isYang);

        const barColor = isMoving || isPreview
          ? 'bg-[#B83B2A]'
          : isSelected
            ? 'bg-[#2E6F5E]'
            : 'bg-[#1C1B18]';

        const rowBg = isSelected
          ? 'bg-[#2E6F5E]/10'
          : isMoving || isPreview
            ? 'bg-[#B83B2A]/8'
            : isInteractive
              ? 'hover:bg-[#1C1B18]/5'
              : '';

        return (
          <React.Fragment key={lineIdx}>
            {trigramDivider && lineIdx === 2 && (
              <div className="flex items-center gap-2 my-0.5" aria-hidden="true">
                <div className="h-px flex-1 border-t border-dashed border-[#1C1B18]/15" />
                {showLabels && (
                  <span className="text-[10px] text-[#1C1B18]/45 font-sans-sc whitespace-nowrap">
                    上外 · 下内
                  </span>
                )}
                <div className="h-px flex-1 border-t border-dashed border-[#1C1B18]/15" />
              </div>
            )}
            <button
              type="button"
              disabled={!isInteractive}
              onClick={() => onLineClick?.(lineIdx)}
              onMouseEnter={() => onLineHover?.(lineIdx)}
              onMouseLeave={() => onLineHover?.(null)}
              className={`group flex items-center gap-3 rounded px-2 ${dimensions.pad} transition-colors duration-150 ${rowBg} ${
                isInteractive
                  ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B2A]'
                  : 'cursor-default'
              }`}
              aria-label={`${yaoLabel}，${isYang ? '阳爻' : '阴爻'}${isMoving ? '，动爻' : ''}`}
            >
              {showLabels && (
                <span
                  className={`w-10 text-left font-mono-num ${dimensions.text} whitespace-nowrap shrink-0 ${
                    isMoving || isPreview
                      ? 'text-[#B83B2A] font-semibold'
                      : isSelected
                        ? 'text-[#2E6F5E] font-semibold'
                        : 'text-[#1C1B18]/60'
                  }`}
                >
                  {yaoLabel}
                </span>
              )}

              <div className={`${dimensions.width} flex items-center justify-between transition-transform duration-150 ${isInteractive ? 'group-hover:scale-[1.02]' : ''}`}>
                {isYang ? (
                  <div className={`w-full ${dimensions.barH} rounded-[1px] ${barColor} transition-colors duration-150`} />
                ) : (
                  <>
                    <div className={`flex-1 ${dimensions.barH} rounded-[1px] ${barColor} transition-colors duration-150`} />
                    <div className={`${dimensions.yinGap} shrink-0`} />
                    <div className={`flex-1 ${dimensions.barH} rounded-[1px] ${barColor} transition-colors duration-150`} />
                  </>
                )}
              </div>

              {showLabels && (
                <span className="w-8 text-right font-mono-num text-[11px] shrink-0">
                  {isMoving ? (
                    <span className="text-[#B83B2A] font-semibold" title="动爻">
                      {isYang ? '○ 动' : '✕ 动'}
                    </span>
                  ) : isPreview ? (
                    <span className="text-[#B83B2A]">将动</span>
                  ) : (
                    <span className="text-[#1C1B18]/35">{isYang ? '阳' : '阴'}</span>
                  )}
                </span>
              )}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
};
