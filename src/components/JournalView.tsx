import React from 'react';
import { CHAPTERS, CORE_PHILOSOPHY_CONCEPTS } from '../data/chapters';
import { getHexagramByNumber } from '../data/hexagrams';
import { StageRecord, WisdomEntry } from '../types/iching';

interface JournalViewProps {
  unlockedWisdoms: WisdomEntry[];
  records: Record<string, StageRecord>;
  onInspectHexagramInCodex: (num: number) => void;
  onJumpToStage: (chapterIdx: number, stageIdx: number) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  unlockedWisdoms,
  records,
  onInspectHexagramInCodex,
  onJumpToStage,
}) => {
  const totalStages = CHAPTERS.reduce((acc, c) => acc + c.stages.length, 0);
  const completedList = Object.values(records);

  return (
    <div className="space-y-10 animate-settle">
      <div className="border-b border-[#1C1B18]/12 pb-4">
        <h1 className="font-serif-sc text-2xl font-semibold text-[#1C1B18]">
          修行手札 · 心法与游历印记
        </h1>
        <p className="text-sm text-[#1C1B18]/65 mt-1">
          收录你在「问道关卡」中亲身经历并领悟的易学哲理，以及《易经》最核心的四大思维框架。
        </p>
      </div>

      {/* 4 Core Philosophical Frameworks */}
      <section className="space-y-4">
        <h2 className="font-serif-sc text-lg font-semibold text-[#1C1B18]">
          易学四大核心思维框架
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CORE_PHILOSOPHY_CONCEPTS.map((concept, idx) => (
            <div
              key={concept.id}
              className="border border-[#1C1B18]/12 bg-[#ECE8DF]/40 rounded-lg p-5 space-y-2"
            >
              <div className="text-xs font-mono-num text-[#B83B2A]">
                0{idx + 1}. {concept.subtitle}
              </div>
              <h3 className="font-serif-sc text-lg font-semibold text-[#1C1B18]">
                {concept.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#1C1B18]/80">
                {concept.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Unlocked Wisdom Cards */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif-sc text-lg font-semibold text-[#1C1B18]">
            已悟心法（{unlockedWisdoms.length} 条）
          </h2>
          <span className="text-xs font-mono-num text-[#1C1B18]/55">
            重演同一关卡的不同抉择，可解锁更多分支心法
          </span>
        </div>

        {unlockedWisdoms.length === 0 ? (
          <div className="border border-[#1C1B18]/12 bg-[#ECE8DF]/30 rounded-lg p-8 text-center space-y-3">
            <p className="text-sm text-[#1C1B18]/70">
              手札尚为空白。前往「问道关卡」做出你的第一道人生抉择，即可收录第一条易理心法。
            </p>
            <button
              type="button"
              onClick={() => onJumpToStage(0, 0)}
              className="px-5 py-2 bg-[#B83B2A] text-[#F6F4EE] text-xs font-medium rounded-md hover:bg-[#9E3122] cursor-pointer"
            >
              前往第一境
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {unlockedWisdoms.map((w) => {
              const hex = getHexagramByNumber(w.hexagramNum);
              return (
                <div
                  key={w.id}
                  className="border border-[#1C1B18]/12 bg-[#F6F4EE] rounded-lg p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono-num text-[#1C1B18]/55">
                      <span>{w.source}</span>
                      <span className="text-base text-[#1C1B18]">{hex.unicode}</span>
                    </div>
                    <h3 className="font-serif-sc text-base font-semibold text-[#1C1B18]">
                      {w.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#1C1B18]/80">
                      {w.explanation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectHexagramInCodex(w.hexagramNum)}
                    className="text-left text-xs text-[#2E6F5E] hover:underline cursor-pointer pt-2 border-t border-[#1C1B18]/8"
                  >
                    查阅关联卦象：{hex.fullTitle}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Stage History */}
      {completedList.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif-sc text-lg font-semibold text-[#1C1B18]">
            历练轨迹（{completedList.length} / {totalStages} 关）
          </h2>
          <div className="border border-[#1C1B18]/12 rounded-lg overflow-hidden bg-[#F6F4EE]">
            <div className="divide-y divide-[#1C1B18]/10">
              {CHAPTERS.flatMap((ch, cIdx) =>
                ch.stages.map((st, sIdx) => {
                  const rec = records[st.id];
                  if (!rec) return null;
                  const before = getHexagramByNumber(rec.primaryHexagramNum);
                  const after = getHexagramByNumber(rec.transformedHexagramNum);
                  return (
                    <div
                      key={st.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-sm"
                    >
                      <div className="space-y-0.5">
                        <span className="text-xs text-[#1C1B18]/55">
                          {ch.title} · {st.title}
                        </span>
                        <p className="font-serif-sc font-medium text-[#1C1B18]">
                          {before.unicode} {before.fullTitle} → {after.unicode}{' '}
                          {after.fullTitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span
                          className={`text-xs font-medium ${
                            rec.evaluation === 'optimal'
                              ? 'text-[#2E6F5E]'
                              : rec.evaluation === 'balanced'
                                ? 'text-[#9A6B2F]'
                                : 'text-[#B83B2A]'
                          }`}
                        >
                          {rec.evaluation === 'optimal'
                            ? '契合时位'
                            : rec.evaluation === 'balanced'
                              ? '守中谨行'
                              : '逆势警醒'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onJumpToStage(cIdx, sIdx)}
                          className="text-xs text-[#1C1B18]/70 hover:text-[#1C1B18] underline cursor-pointer whitespace-nowrap"
                        >
                          重演
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
