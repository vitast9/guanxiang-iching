import React, { useMemo, useState } from 'react';
import { Grid, List, Search } from 'lucide-react';
import {
  HEXAGRAMS,
  findHexagramByTrigrams,
  getHexagramByNumber,
  getInvertedHexagram,
  getNuclearHexagram,
  getOppositeHexagram,
} from '../data/hexagrams';
import { TRIGRAMS, TRIGRAM_ORDER } from '../data/trigrams';
import { TrigramId } from '../types/iching';
import { HexagramDiagram } from './HexagramDiagram';

interface CodexViewProps {
  selectedHexagramNum: number;
  onSelectHexagram: (num: number) => void;
}

export const CodexView: React.FC<CodexViewProps> = ({
  selectedHexagramNum,
  onSelectHexagram,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'matrix'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [upperFilter, setUpperFilter] = useState<TrigramId | 'all'>('all');

  const filteredHexagrams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HEXAGRAMS.filter((h) => {
      if (upperFilter !== 'all' && h.upper !== upperFilter) return false;
      if (!q) return true;
      return (
        h.name.includes(q) ||
        h.fullTitle.includes(q) ||
        h.pinyin.toLowerCase().includes(q) ||
        h.philosophy.includes(q) ||
        h.keywords.some((k) => k.includes(q)) ||
        String(h.number) === q
      );
    });
  }, [searchQuery, upperFilter]);

  const activeHex = getHexagramByNumber(selectedHexagramNum);
  const upperTri = TRIGRAMS[activeHex.upper];
  const lowerTri = TRIGRAMS[activeHex.lower];
  const nuclearHex = getNuclearHexagram(activeHex.number);
  const invertedHex = getInvertedHexagram(activeHex.number);
  const oppositeHex = getOppositeHexagram(activeHex.number);

  return (
    <div className="space-y-6 animate-settle">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1B18]/12 pb-4">
        <div>
          <h1 className="font-serif-sc text-2xl font-semibold text-[#1C1B18]">
            六十四卦图谱 · 周易哲学全览
          </h1>
          <p className="text-sm text-[#1C1B18]/65 mt-1">
            周易六十四卦由八卦两两相重而成。可切换「序卦列表」或「上卦×下卦二维矩阵」探索其严密结构。
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#ECE8DF] rounded-md border border-[#1C1B18]/10">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-[#F6F4EE] text-[#1C1B18] shadow-xs'
                : 'text-[#1C1B18]/65 hover:text-[#1C1B18]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>序卦全表 (64)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap ${
              viewMode === 'matrix'
                ? 'bg-[#F6F4EE] text-[#1C1B18] shadow-xs'
                : 'text-[#1C1B18]/65 hover:text-[#1C1B18]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>八卦重卦矩阵 (8×8)</span>
          </button>
        </div>
      </div>

      {/* Main Split: Left Browser + Right Detailed Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          {viewMode === 'list' ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-[#1C1B18]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="检索卦名、序号或主题词（如：谦、变革、等待）"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#F6F4EE] border border-[#1C1B18]/18 rounded-md focus:outline-none focus:border-[#B83B2A]"
                  />
                </div>
              </div>

              {/* Upper Trigram Filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setUpperFilter('all')}
                  className={`px-3 py-1 text-xs rounded border cursor-pointer transition-colors ${
                    upperFilter === 'all'
                      ? 'bg-[#1C1B18] text-[#F6F4EE] border-[#1C1B18]'
                      : 'bg-[#ECE8DF]/45 text-[#1C1B18]/75 border-[#1C1B18]/12 hover:border-[#1C1B18]/35'
                  }`}
                >
                  全部 64 卦
                </button>
                {TRIGRAM_ORDER.map((tId) => {
                  const t = TRIGRAMS[tId];
                  const active = upperFilter === tId;
                  return (
                    <button
                      key={tId}
                      type="button"
                      onClick={() => setUpperFilter(tId)}
                      className={`px-2.5 py-1 text-xs rounded border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#1C1B18] text-[#F6F4EE] border-[#1C1B18]'
                          : 'bg-[#ECE8DF]/45 text-[#1C1B18]/75 border-[#1C1B18]/12 hover:border-[#1C1B18]/35'
                      }`}
                    >
                      上{t.name}（{t.nature}）
                    </button>
                  );
                })}
              </div>

              {filteredHexagrams.length === 0 ? (
                <div className="p-8 text-center border border-[#1C1B18]/12 rounded-md text-sm text-[#1C1B18]/60">
                  未找到匹配卦象，请更换关键词。
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {filteredHexagrams.map((h) => {
                    const isSelected = h.number === activeHex.number;
                    return (
                      <button
                        key={h.number}
                        type="button"
                        onClick={() => onSelectHexagram(h.number)}
                        className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#B83B2A] bg-[#B83B2A]/8'
                            : 'border-[#1C1B18]/12 bg-[#ECE8DF]/30 hover:bg-[#ECE8DF]/65'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono-num text-[#1C1B18]/50">
                          <span>{String(h.number).padStart(2, '0')}</span>
                          <span className="text-base text-[#1C1B18]">{h.unicode}</span>
                        </div>
                        <div className="font-serif-sc text-sm font-semibold text-[#1C1B18] mt-1 truncate">
                          {h.fullTitle}
                        </div>
                        <div className="text-[11px] text-[#1C1B18]/60 truncate mt-0.5">
                          {h.keywords[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* 8x8 Matrix View */
            <div className="border border-[#1C1B18]/12 bg-[#ECE8DF]/35 rounded-lg p-4 overflow-x-auto">
              <p className="text-xs text-[#1C1B18]/60 mb-3">
                纵向为「下卦（内）」，横向为「上卦（外）」。点击任意交叉格即可查读对应卦象。
              </p>
              <table className="w-full border-collapse text-center min-w-[560px]">
                <thead>
                  <tr>
                    <th className="p-2 text-[11px] text-[#1C1B18]/55 font-normal border-b border-[#1C1B18]/12">
                      下 \ 上
                    </th>
                    {TRIGRAM_ORDER.map((upId) => {
                      const t = TRIGRAMS[upId];
                      return (
                        <th
                          key={upId}
                          className="p-2 text-xs font-medium text-[#1C1B18] border-b border-[#1C1B18]/12"
                        >
                          {t.symbol} {t.name}
                          <span className="block text-[10px] font-normal text-[#1C1B18]/50">
                            {t.nature}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {TRIGRAM_ORDER.map((lowId) => {
                    const lowT = TRIGRAMS[lowId];
                    return (
                      <tr key={lowId}>
                        <th className="p-2 text-xs font-medium text-[#1C1B18] border-r border-[#1C1B18]/12 whitespace-nowrap">
                          {lowT.symbol} {lowT.name}
                          <span className="text-[10px] font-normal text-[#1C1B18]/50 ml-1">
                            {lowT.nature}
                          </span>
                        </th>
                        {TRIGRAM_ORDER.map((upId) => {
                          const h = findHexagramByTrigrams(upId, lowId);
                          const isSelected = h.number === activeHex.number;
                          return (
                            <td key={upId} className="p-1">
                              <button
                                type="button"
                                onClick={() => onSelectHexagram(h.number)}
                                className={`w-full py-2 px-1 rounded text-center cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#B83B2A] text-[#F6F4EE]'
                                    : 'bg-[#F6F4EE] hover:bg-[#1C1B18]/8 text-[#1C1B18]'
                                }`}
                              >
                                <span className="block text-base leading-none">
                                  {h.unicode}
                                </span>
                                <span className="block text-[11px] font-serif-sc mt-1 truncate">
                                  {h.name}
                                </span>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Detail Inspector */}
        <aside className="lg:col-span-5 border border-[#1C1B18]/12 bg-[#ECE8DF]/45 rounded-lg p-6 space-y-5 lg:sticky lg:top-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#1C1B18]/12 pb-4">
            <div className="space-y-1">
              <p className="text-xs font-mono-num text-[#1C1B18]/55">
                第 {String(activeHex.number).padStart(2, '0')} 卦 · {activeHex.pinyin}
              </p>
              <h2 className="font-serif-sc text-2xl font-semibold text-[#1C1B18]">
                {activeHex.unicode} {activeHex.fullTitle}
              </h2>
              <p className="text-xs text-[#1C1B18]/70">
                上{upperTri.name}{upperTri.nature}（{upperTri.attribute}） · 下{lowerTri.name}{lowerTri.nature}（{lowerTri.attribute}）
              </p>
            </div>
            <HexagramDiagram lines={activeHex.lines} size="sm" trigramDivider />
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <div>
              <span className="text-xs text-[#1C1B18]/55 block">卦辞与大象</span>
              <p className="font-serif-sc text-[#1C1B18] mt-0.5">
                「{activeHex.judgement}」
              </p>
              <p className="font-serif-sc text-[#1C1B18]/80 mt-1">
                {activeHex.image}
              </p>
            </div>

            <div>
              <span className="text-xs text-[#1C1B18]/55 block">哲学内核</span>
              <p className="text-[#1C1B18]/85 mt-0.5">{activeHex.philosophy}</p>
            </div>
          </div>

          {/* Key Line Wisdom */}
          <div className="bg-[#F6F4EE] border border-[#1C1B18]/10 rounded-md p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#B83B2A]">
                名爻点拨 · {activeHex.keyLine.position}
              </span>
            </div>
            <p className="font-serif-sc text-sm text-[#1C1B18]">
              {activeHex.keyLine.text}
            </p>
            <p className="text-xs text-[#1C1B18]/75 leading-relaxed">
              {activeHex.keyLine.insight}
            </p>
          </div>

          {/* Three Realms Guidance */}
          <div className="space-y-2 text-xs leading-relaxed border-t border-[#1C1B18]/10 pt-4">
            <p>
              <span className="font-semibold text-[#2E6F5E]">事业抉择：</span>
              {activeHex.lifeGuidance.career}
            </p>
            <p>
              <span className="font-semibold text-[#2E6F5E]">人际相处：</span>
              {activeHex.lifeGuidance.relationships}
            </p>
            <p>
              <span className="font-semibold text-[#2E6F5E]">心境修持：</span>
              {activeHex.lifeGuidance.mindset}
            </p>
          </div>

          {/* Related Hexagrams */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#1C1B18]/10">
            {[
              { label: '互卦', hex: nuclearHex },
              { label: '综卦', hex: invertedHex },
              { label: '错卦', hex: oppositeHex },
            ].map((rel) => (
              <button
                key={rel.label}
                type="button"
                onClick={() => onSelectHexagram(rel.hex.number)}
                className="p-2.5 bg-[#F6F4EE] border border-[#1C1B18]/12 rounded text-left hover:border-[#B83B2A] cursor-pointer transition-colors"
              >
                <span className="text-[10px] text-[#1C1B18]/50 block">{rel.label}</span>
                <span className="font-serif-sc text-xs font-semibold text-[#1C1B18]">
                  {rel.hex.unicode} {rel.hex.name}
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
