import React, { useState } from 'react';
import { ArrowRight, RefreshCw, Shuffle } from 'lucide-react';
import {
  findHexagramByLines,
  findHexagramByTrigrams,
  getInvertedHexagram,
  getNuclearHexagram,
  getOppositeHexagram,
  getTransformedHexagram,
} from '../data/hexagrams';
import {
  TRIGRAMS,
  TRIGRAM_ORDER,
  getYaoName,
} from '../data/trigrams';
import { SixLines, TrigramId } from '../types/iching';
import { soundEngine } from '../utils/sound';
import { AncientCoin } from './AncientCoin';
import { HexagramDiagram } from './HexagramDiagram';

type LabMode = 'sandbox' | 'coins';

interface CoinThrow {
  coins: [2 | 3, 2 | 3, 2 | 3]; // 2 = 字(阴), 3 = 背(阳)
  sum: 6 | 7 | 8 | 9;
  isYang: boolean;
  isMoving: boolean;
}

const TOPICS = [
  '事业抉择：进取与守成之间如何取舍？',
  '人际合作：如何化解分歧或推进信任？',
  '内心修行：面对当下焦虑该往何处着力？',
  '新局筹谋：眼下新计划的时机是否成熟？',
];

interface HexagramLabViewProps {
  onInspectHexagramInCodex: (num: number) => void;
}

export const HexagramLabView: React.FC<HexagramLabViewProps> = ({
  onInspectHexagramInCodex,
}) => {
  const [mode, setMode] = useState<LabMode>('sandbox');

  // Sandbox state (default: 11 地天泰 with 93 moving)
  const [lines, setLines] = useState<SixLines>([
    true,
    true,
    true,
    false,
    false,
    false,
  ]);
  const [movingFlags, setMovingFlags] = useState<boolean[]>([
    false,
    false,
    true,
    false,
    false,
    false,
  ]);

  // Coin divination state
  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0]);
  const [throws, setThrows] = useState<CoinThrow[]>([]);

  const primaryHex = findHexagramByLines(lines);
  const movingIndices = movingFlags
    .map((flag, idx) => (flag ? idx : -1))
    .filter((idx) => idx !== -1);
  const transformedHex = getTransformedHexagram(primaryHex.number, movingIndices);
  const nuclearHex = getNuclearHexagram(primaryHex.number);
  const invertedHex = getInvertedHexagram(primaryHex.number);
  const oppositeHex = getOppositeHexagram(primaryHex.number);

  const upperTri = TRIGRAMS[primaryHex.upper];
  const lowerTri = TRIGRAMS[primaryHex.lower];

  const handleToggleLine = (idx: number) => {
    const next = [...lines] as SixLines;
    next[idx] = !next[idx];
    setLines(next);
    soundEngine.playYaoFlip(next[idx]);
  };

  const handleToggleMoving = (idx: number) => {
    const next = [...movingFlags];
    next[idx] = !next[idx];
    setMovingFlags(next);
    soundEngine.playYaoFlip(!lines[idx]);
  };

  const handleSetTrigram = (pos: 'upper' | 'lower', triId: TrigramId) => {
    const target = findHexagramByTrigrams(
      pos === 'upper' ? triId : primaryHex.upper,
      pos === 'lower' ? triId : primaryHex.lower
    );
    setLines(target.lines);
    soundEngine.playYaoFlip(true);
  };

  const handleRandomHexagram = () => {
    const randLines = Array.from({ length: 6 }, () => Math.random() > 0.5) as SixLines;
    const randMoving = Array.from({ length: 6 }, (_, i) => i === Math.floor(Math.random() * 6));
    setLines(randLines);
    setMovingFlags(randMoving);
    soundEngine.playCoinCast();
  };

  const handleLoadHexagram = (num: number) => {
    const h = getTransformedHexagram(num, []);
    setLines(h.lines);
    setMovingFlags([false, false, false, false, false, false]);
    soundEngine.playYaoFlip(true);
  };

  // Coin toss helpers
  const generateSingleThrow = (): CoinThrow => {
    const c1: 2 | 3 = Math.random() > 0.5 ? 3 : 2;
    const c2: 2 | 3 = Math.random() > 0.5 ? 3 : 2;
    const c3: 2 | 3 = Math.random() > 0.5 ? 3 : 2;
    const sum = (c1 + c2 + c3) as 6 | 7 | 8 | 9;
    return {
      coins: [c1, c2, c3],
      sum,
      isYang: sum === 7 || sum === 9,
      isMoving: sum === 6 || sum === 9,
    };
  };

  const handleCastOne = () => {
    if (throws.length >= 6) return;
    const nextThrow = generateSingleThrow();
    const nextThrows = [...throws, nextThrow];
    setThrows(nextThrows);
    soundEngine.playCoinCast();
    if (nextThrows.length === 6) {
      soundEngine.playInsightChord(true);
    }
  };

  const handleCastAll = () => {
    const remaining = 6 - throws.length;
    if (remaining <= 0) return;
    const batch = Array.from({ length: remaining }, () => generateSingleThrow());
    setThrows([...throws, ...batch]);
    soundEngine.playInsightChord(true);
  };

  const handleResetCoins = () => {
    setThrows([]);
    soundEngine.playYaoFlip(false);
  };

  const coinLines: SixLines = [
    throws[0]?.isYang ?? true,
    throws[1]?.isYang ?? true,
    throws[2]?.isYang ?? true,
    throws[3]?.isYang ?? true,
    throws[4]?.isYang ?? true,
    throws[5]?.isYang ?? true,
  ];
  const coinMovingIndices = throws
    .map((t, i) => (t.isMoving ? i : -1))
    .filter((i) => i !== -1);
  const coinComplete = throws.length === 6;
  const coinPrimaryHex = coinComplete ? findHexagramByLines(coinLines) : null;
  const coinTransformedHex = coinPrimaryHex
    ? getTransformedHexagram(coinPrimaryHex.number, coinMovingIndices)
    : null;

  return (
    <div className="space-y-6 animate-settle">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1C1B18]/12 pb-4">
        <div>
          <h1 className="font-serif-sc text-2xl font-semibold text-[#1C1B18]">
            演卦悟理 · 象数推演台
          </h1>
          <p className="text-sm text-[#1C1B18]/65 mt-1">
            通过拨动六爻或模拟三枚铜钱起卦，直观观察「本卦、之卦、互卦、综卦、错卦」之间的哲学流转。
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#ECE8DF] rounded-md border border-[#1C1B18]/10">
          <button
            type="button"
            onClick={() => setMode('sandbox')}
            className={`px-4 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'sandbox'
                ? 'bg-[#F6F4EE] text-[#1C1B18] shadow-xs'
                : 'text-[#1C1B18]/65 hover:text-[#1C1B18]'
            }`}
          >
            自由演卦推演
          </button>
          <button
            type="button"
            onClick={() => setMode('coins')}
            className={`px-4 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'coins'
                ? 'bg-[#F6F4EE] text-[#1C1B18] shadow-xs'
                : 'text-[#1C1B18]/65 hover:text-[#1C1B18]'
            }`}
          >
            铜钱起卦模拟
          </button>
        </div>
      </div>

      {mode === 'sandbox' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Stage: Interactive 6-Line Workbench */}
          <section className="lg:col-span-6 border border-[#1C1B18]/12 bg-[#ECE8DF]/40 rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1B18]/10 pb-4">
              <div>
                <p className="text-xs text-[#1C1B18]/55">交互工作台</p>
                <h2 className="font-serif-sc text-xl font-semibold text-[#1C1B18]">
                  {primaryHex.unicode} {primaryHex.fullTitle}
                  {movingIndices.length > 0 && (
                    <span className="text-[#B83B2A] font-normal text-base ml-2">
                      → {transformedHex.unicode} {transformedHex.fullTitle}
                    </span>
                  )}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleRandomHexagram}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#1C1B18]/20 bg-[#F6F4EE] rounded text-xs font-medium hover:bg-[#1C1B18]/5 cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>随机起卦</span>
              </button>
            </div>

            {/* Trigram Quick Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[#1C1B18]/65 block">
                  上卦（外境 · {upperTri.name}为{upperTri.nature}）
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {TRIGRAM_ORDER.map((tId) => {
                    const t = TRIGRAMS[tId];
                    const active = primaryHex.upper === tId;
                    return (
                      <button
                        key={tId}
                        type="button"
                        onClick={() => handleSetTrigram('upper', tId)}
                        className={`py-1.5 text-xs rounded border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#1C1B18] text-[#F6F4EE] border-[#1C1B18]'
                            : 'bg-[#F6F4EE] text-[#1C1B18] border-[#1C1B18]/15 hover:bg-[#1C1B18]/5'
                        }`}
                      >
                        {t.symbol} {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[#1C1B18]/65 block">
                  下卦（内修 · {lowerTri.name}为{lowerTri.nature}）
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {TRIGRAM_ORDER.map((tId) => {
                    const t = TRIGRAMS[tId];
                    const active = primaryHex.lower === tId;
                    return (
                      <button
                        key={tId}
                        type="button"
                        onClick={() => handleSetTrigram('lower', tId)}
                        className={`py-1.5 text-xs rounded border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#1C1B18] text-[#F6F4EE] border-[#1C1B18]'
                            : 'bg-[#F6F4EE] text-[#1C1B18] border-[#1C1B18]/15 hover:bg-[#1C1B18]/5'
                        }`}
                      >
                        {t.symbol} {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Interactive Lines + Moving Toggles */}
            <div className="bg-[#F6F4EE] border border-[#1C1B18]/10 rounded-md p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#1C1B18]/55">
                <span>点击爻线切换阴阳 · 点击右侧设动爻</span>
                <span>由下至上 初→上</span>
              </div>

              <div className="space-y-2">
                {[5, 4, 3, 2, 1, 0].map((idx) => {
                  const isYang = lines[idx];
                  const isMoving = movingFlags[idx];
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="w-10 text-xs font-mono-num text-[#1C1B18]/65">
                        {getYaoName(idx, isYang)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleToggleLine(idx)}
                        className="flex-1 py-2 px-3 rounded hover:bg-[#1C1B18]/5 cursor-pointer flex items-center justify-between"
                        title="点击翻转阴阳"
                      >
                        {isYang ? (
                          <div
                            className={`w-full h-3 rounded-[1px] transition-colors ${
                              isMoving ? 'bg-[#B83B2A]' : 'bg-[#1C1B18]'
                            }`}
                          />
                        ) : (
                          <>
                            <div
                              className={`flex-1 h-3 rounded-[1px] transition-colors ${
                                isMoving ? 'bg-[#B83B2A]' : 'bg-[#1C1B18]'
                              }`}
                            />
                            <div className="w-5 shrink-0" />
                            <div
                              className={`flex-1 h-3 rounded-[1px] transition-colors ${
                                isMoving ? 'bg-[#B83B2A]' : 'bg-[#1C1B18]'
                              }`}
                            />
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleMoving(idx)}
                        className={`px-2.5 py-1 text-xs font-mono-num rounded border cursor-pointer transition-colors whitespace-nowrap ${
                          isMoving
                            ? 'bg-[#B83B2A] text-[#F6F4EE] border-[#B83B2A]'
                            : 'bg-transparent text-[#1C1B18]/60 border-[#1C1B18]/18 hover:border-[#1C1B18]/40'
                        }`}
                      >
                        {isMoving ? (isYang ? '老阳 动' : '老阴 动') : '静爻'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4 Structural Relatives */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              {[
                { label: '互卦（内在过程）', hex: nuclearHex },
                { label: '综卦（换位视角）', hex: invertedHex },
                { label: '错卦（阴阳对立）', hex: oppositeHex },
              ].map((rel) => (
                <button
                  key={rel.label}
                  type="button"
                  onClick={() => handleLoadHexagram(rel.hex.number)}
                  className="text-left p-3 bg-[#F6F4EE] border border-[#1C1B18]/12 rounded hover:border-[#2E6F5E] transition-colors cursor-pointer"
                >
                  <p className="text-[11px] text-[#1C1B18]/55">{rel.label}</p>
                  <p className="font-serif-sc text-sm font-semibold text-[#1C1B18] mt-1">
                    {rel.hex.unicode} {rel.hex.fullTitle}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Right Panel: Interpretation & Transformation Analysis */}
          <section className="lg:col-span-6 border border-[#1C1B18]/12 bg-[#F6F4EE] rounded-lg p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#1C1B18]/10 pb-4">
                <div>
                  <p className="text-xs font-mono-num text-[#1C1B18]/55">
                    第 {String(primaryHex.number).padStart(2, '0')} 卦 · {primaryHex.pinyin}
                  </p>
                  <h3 className="font-serif-sc text-2xl font-semibold text-[#1C1B18] mt-0.5">
                    {primaryHex.fullTitle}
                  </h3>
                  <p className="text-xs text-[#2E6F5E] mt-1">
                    {primaryHex.keywords.join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectHexagramInCodex(primaryHex.number)}
                  className="text-xs text-[#2E6F5E] hover:underline cursor-pointer whitespace-nowrap"
                >
                  去图谱看完整解读
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-[#ECE8DF]/45 p-4 rounded-md border border-[#1C1B18]/10 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold text-[#1C1B18]">
                    上{upperTri.name}（{upperTri.nature} · {upperTri.attribute}）
                  </span>
                  <p className="text-[#1C1B18]/70 mt-1">{upperTri.meaning}</p>
                </div>
                <div>
                  <span className="font-semibold text-[#1C1B18]">
                    下{lowerTri.name}（{lowerTri.nature} · {lowerTri.attribute}）
                  </span>
                  <p className="text-[#1C1B18]/70 mt-1">{lowerTri.meaning}</p>
                </div>
              </div>

              <div className="space-y-3 text-sm leading-relaxed">
                <div>
                  <span className="text-xs text-[#1C1B18]/55 block">卦辞与大象</span>
                  <p className="font-serif-sc text-[#1C1B18] mt-0.5">
                    {primaryHex.judgement} —— {primaryHex.image}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#1C1B18]/55 block">哲学内核</span>
                  <p className="text-[#1C1B18]/85 mt-0.5">{primaryHex.philosophy}</p>
                </div>
              </div>

              {/* Transformation Comparison */}
              {movingIndices.length > 0 ? (
                <div className="border border-[#B83B2A]/25 bg-[#B83B2A]/5 rounded-md p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#B83B2A]">
                      动爻化变（共 {movingIndices.length} 爻动）
                    </span>
                    <button
                      type="button"
                      onClick={() => onInspectHexagramInCodex(transformedHex.number)}
                      className="text-xs text-[#B83B2A] hover:underline cursor-pointer"
                    >
                      查看「{transformedHex.fullTitle}」
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <HexagramDiagram
                      lines={primaryHex.lines}
                      movingIndices={movingIndices}
                      size="sm"
                    />
                    <ArrowRight className="w-4 h-4 text-[#B83B2A] shrink-0" />
                    <HexagramDiagram
                      lines={transformedHex.lines}
                      size="sm"
                    />
                    <div className="text-xs space-y-1">
                      <p className="font-serif-sc text-base font-semibold text-[#1C1B18]">
                        {transformedHex.unicode} {transformedHex.fullTitle}
                      </p>
                      <p className="text-[#1C1B18]/75">{transformedHex.philosophy}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-[#1C1B18]/10 bg-[#ECE8DF]/30 rounded-md p-4 text-xs text-[#1C1B18]/65">
                  当前六爻皆静，以「{primaryHex.fullTitle}」本卦卦辞与大象为主。尝试点击左侧任意「静爻」设为动爻，即可观察事物如何向「之卦」转化。
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#1C1B18]/10 text-xs text-[#1C1B18]/60 leading-relaxed">
              结构启发：互卦「{nuclearHex.fullTitle}」揭示隐藏的中间过程；综卦「{invertedHex.fullTitle}」代表把局面倒过来看的换位思考；错卦「{oppositeHex.fullTitle}」则是阴阳全反的互补参照。
            </div>
          </section>
        </div>
      ) : (
        /* THREE-COIN SIMULATOR */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <section className="lg:col-span-6 border border-[#1C1B18]/12 bg-[#ECE8DF]/40 rounded-lg p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-xs text-[#1C1B18]/65 block">
                静心择定所思之境（易经不占不疑之事）
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F6F4EE] border border-[#1C1B18]/20 rounded-md text-[#1C1B18]"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-[#F6F4EE] border border-[#1C1B18]/10 rounded-md p-5 space-y-5">
              <div className="flex items-center justify-between text-xs text-[#1C1B18]/60 font-mono-num">
                <span>三枚铜钱起卦（背为阳3 · 字为阴2）</span>
                <span>已投 {throws.length} / 6 爻</span>
              </div>

              {/* Active Coin Casting Tray */}
              <div className="border border-[#1C1B18]/12 bg-[#ECE8DF]/50 rounded-md px-4 py-5 flex flex-col items-center justify-center space-y-3">
                {throws.length > 0 ? (
                  <>
                    <div
                      key={throws.length}
                      className="flex items-center justify-center gap-6 sm:gap-8"
                    >
                      {throws[throws.length - 1].coins.map((c, cIdx) => (
                        <div
                          key={cIdx}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <AncientCoin
                            face={c === 3 ? 'bei' : 'zi'}
                            size="lg"
                            animate
                          />
                          <span className="text-[11px] font-mono-num text-[#1C1B18]/70">
                            {c === 3 ? '背 · 阳3' : '字 · 阴2'}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs font-mono-num text-[#1C1B18]/80 pt-1">
                      第 {throws.length} 爻落定：点数之和为{' '}
                      <span className="font-semibold text-[#1C1B18]">
                        {throws[throws.length - 1].sum}
                      </span>{' '}
                      ·{' '}
                      <span
                        className={
                          throws[throws.length - 1].isMoving
                            ? 'text-[#B83B2A] font-semibold'
                            : 'text-[#2E6F5E] font-medium'
                        }
                      >
                        {throws[throws.length - 1].sum === 9
                          ? '老阳 ○（阳极变阴）'
                          : throws[throws.length - 1].sum === 7
                            ? '少阳 —（静爻）'
                            : throws[throws.length - 1].sum === 8
                              ? '少阴 --（静爻）'
                              : '老阴 ✕（阴极变阳）'}
                      </span>
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-center gap-8">
                      <div className="flex flex-col items-center gap-1.5">
                        <AncientCoin face="bei" size="lg" />
                        <span className="text-[11px] font-mono-num text-[#1C1B18]/70">
                          背（满文花纹 · 阳 3）
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1.5">
                        <AncientCoin face="zi" size="lg" />
                        <span className="text-[11px] font-mono-num text-[#1C1B18]/70">
                          字（乾隆通宝 · 阴 2）
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#1C1B18]/55">
                      点击下方「投掷铜钱」，三枚铜钱依次落盘成爻（自初爻至上爻）
                    </p>
                  </>
                )}
              </div>

              {/* 6-row Coin Cast Log (Top 6 down to Bottom 1) */}
              <div className="space-y-2">
                {[5, 4, 3, 2, 1, 0].map((idx) => {
                  const t = throws[idx];
                  const isCurrent = idx === throws.length;
                  const rowStyle = t
                    ? t.isMoving
                      ? 'border-[#B83B2A]/35 bg-[#B83B2A]/10'
                      : 'border-[#1C1B18]/12 bg-[#ECE8DF]/40'
                    : isCurrent
                      ? 'border-[#B83B2A]/40 bg-[#F6F4EE]'
                      : 'border-dashed border-[#1C1B18]/12';

                  return (
                    <div
                      key={idx}
                      className={`grid grid-cols-[3.5rem_1fr_6.75rem] items-center px-3 py-2 rounded border text-xs ${rowStyle}`}
                    >
                      <span
                        className={`font-mono-num whitespace-nowrap ${
                          t?.isMoving ? 'text-[#B83B2A] font-semibold' : 'text-[#1C1B18]/65'
                        }`}
                      >
                        第 {idx + 1} 爻
                      </span>

                      {t ? (
                        <>
                          <div className="flex items-center justify-center gap-2.5">
                            {t.coins.map((c, cIdx) => (
                              <AncientCoin
                                key={cIdx}
                                face={c === 3 ? 'bei' : 'zi'}
                                size="sm"
                              />
                            ))}
                          </div>
                          <span
                            className={`font-mono-num text-right whitespace-nowrap ${
                              t.isMoving ? 'text-[#B83B2A] font-semibold' : 'text-[#1C1B18]/75'
                            }`}
                          >
                            和={t.sum} ·{' '}
                            {t.sum === 9
                              ? '老阳 ○'
                              : t.sum === 7
                                ? '少阳'
                                : t.sum === 8
                                  ? '少阴'
                                  : '老阴 ✕'}
                          </span>
                        </>
                      ) : (
                        <span className="col-span-2 text-[#1C1B18]/40 text-right">
                          {isCurrent ? '待投掷' : '未落定'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={coinComplete}
                  onClick={handleCastOne}
                  className={`px-5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    coinComplete
                      ? 'bg-[#1C1B18]/12 text-[#1C1B18]/40 cursor-not-allowed'
                      : 'bg-[#B83B2A] text-[#F6F4EE] hover:bg-[#9E3122] cursor-pointer'
                  }`}
                >
                  投掷铜钱（第 {Math.min(throws.length + 1, 6)} 爻）
                </button>
                {!coinComplete && (
                  <button
                    type="button"
                    onClick={handleCastAll}
                    className="px-4 py-2.5 border border-[#1C1B18]/20 text-sm font-medium rounded-md hover:bg-[#1C1B18]/5 cursor-pointer whitespace-nowrap"
                  >
                    一键成卦
                  </button>
                )}
                {throws.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetCoins}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#1C1B18]/20 text-sm font-medium rounded-md hover:bg-[#1C1B18]/5 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>重新起卦</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 border border-[#1C1B18]/12 bg-[#F6F4EE] rounded-lg p-6 flex flex-col justify-between space-y-5">
            {coinPrimaryHex && coinTransformedHex ? (
              <div className="space-y-5 animate-settle">
                <div className="flex items-start justify-between gap-4 border-b border-[#1C1B18]/10 pb-4">
                  <div>
                    <p className="text-xs text-[#1C1B18]/55">所问：{selectedTopic}</p>
                    <h3 className="font-serif-sc text-2xl font-semibold text-[#1C1B18] mt-1">
                      本卦：{coinPrimaryHex.unicode} {coinPrimaryHex.fullTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectHexagramInCodex(coinPrimaryHex.number)}
                    className="text-xs text-[#2E6F5E] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    图谱详析
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-6 bg-[#ECE8DF]/40 p-4 rounded-md border border-[#1C1B18]/10">
                  <HexagramDiagram
                    lines={coinPrimaryHex.lines}
                    movingIndices={coinMovingIndices}
                    size="sm"
                    showLabels
                  />
                  {coinMovingIndices.length > 0 && (
                    <>
                      <ArrowRight className="w-4 h-4 text-[#B83B2A]" />
                      <div className="flex items-center gap-4">
                        <HexagramDiagram
                          lines={coinTransformedHex.lines}
                          size="sm"
                        />
                        <div className="text-xs space-y-1">
                          <span className="text-[#B83B2A] font-medium block">
                            之卦（趋势所向）
                          </span>
                          <span className="font-serif-sc text-base font-semibold text-[#1C1B18] block">
                            {coinTransformedHex.unicode} {coinTransformedHex.fullTitle}
                          </span>
                          <span className="text-[#1C1B18]/65 block">
                            {coinTransformedHex.keywords.join(' · ')}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-3 text-sm leading-relaxed">
                  <p className="font-serif-sc text-[#1C1B18]">
                    {coinPrimaryHex.judgement} —— {coinPrimaryHex.image}
                  </p>
                  <p className="text-[#1C1B18]/85">{coinPrimaryHex.philosophy}</p>
                  <div className="p-4 bg-[#ECE8DF]/45 rounded border border-[#1C1B18]/10 space-y-1.5 text-xs">
                    <p>
                      <span className="font-semibold text-[#1C1B18]">事业：</span>
                      {coinPrimaryHex.lifeGuidance.career}
                    </p>
                    <p>
                      <span className="font-semibold text-[#1C1B18]">关系：</span>
                      {coinPrimaryHex.lifeGuidance.relationships}
                    </p>
                    <p>
                      <span className="font-semibold text-[#1C1B18]">心境：</span>
                      {coinPrimaryHex.lifeGuidance.mindset}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-center space-y-4 py-8 text-sm text-[#1C1B18]/70">
                <h3 className="font-serif-sc text-lg font-semibold text-[#1C1B18]">
                  铜钱起卦的数理规律
                </h3>
                <p className="leading-relaxed">
                  三枚铜钱同时落下，每枚正面（字，阴）记作 2，背面（背，阳）记作 3。三枚之和只会有四种结果：
                </p>
                <ul className="space-y-1.5 text-xs font-mono-num text-[#1C1B18]/80">
                  <li>· 三字之和为 6（概率 1/8）：老阴 ✕ —— 阴极变阳，为动爻</li>
                  <li>· 两字一背为 7（概率 3/8）：少阳 — —— 阳爻稳定不变</li>
                  <li>· 两背一字为 8（概率 3/8）：少阴 -- —— 阴爻稳定不变</li>
                  <li>· 三背之和为 9（概率 1/8）：老阳 ○ —— 阳极变阴，为动爻</li>
                </ul>
                <p className="text-xs text-[#1C1B18]/55">
                  点击左侧「投掷铜钱」从初爻至上爻投满六次，即可生成专属当下心境的本卦与变卦指引。
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
