import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Home,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { getHexagramByNumber, getTransformedHexagram } from '../data/hexagrams';
import { TRIGRAMS, YAO_POSITION_PHILOSOPHY, getYaoName } from '../data/trigrams';
import {
  GameStage,
  GameState,
  LifeMeters,
  StageChoice,
  StageRecord,
  WisdomEntry,
} from '../types/iching';
import { soundEngine } from '../utils/sound';
import { HexagramDiagram } from './HexagramDiagram';

interface CampaignViewProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  currentChapterIdx: number;
  currentStageIdx: number;
  meters: LifeMeters;
  records: Record<string, StageRecord>;
  unlockedWisdoms: WisdomEntry[];
  onStartOrJump: (chapterIdx: number, stageIdx: number) => void;
  onCommitChoice: (stage: GameStage, choice: StageChoice, transformedNum: number) => void;
  onNextStage: () => void;
  onRestartCampaign: () => void;
  onResetToHome: () => void;
  onInspectHexagramInCodex: (hexagramNum: number) => void;
  muted: boolean;
  onToggleMute: () => void;
}

const METER_META: {
  key: keyof LifeMeters;
  label: string;
  desc: string;
}[] = [
  { key: 'yang', label: '刚健', desc: '进取行动力' },
  { key: 'yin', label: '柔顺', desc: '包容定力' },
  { key: 'harmony', label: '人和', desc: '中正协同' },
  { key: 'clarity', label: '明察', desc: '审时度势' },
];

function getMeterStatusLabel(val: number): string {
  if (val >= 75) return '充盈';
  if (val >= 40) return '中和';
  return '薄弱';
}

export const CampaignView: React.FC<CampaignViewProps> = ({
  gameState,
  setGameState,
  currentChapterIdx,
  currentStageIdx,
  meters,
  records,
  unlockedWisdoms,
  onStartOrJump,
  onCommitChoice,
  onNextStage,
  onRestartCampaign,
  onResetToHome,
  onInspectHexagramInCodex,
  muted,
  onToggleMute,
}) => {
  const [inspectedLine, setInspectedLine] = useState<number | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<StageChoice | null>(null);
  const [hoveredChoice, setHoveredChoice] = useState<StageChoice | null>(null);
  const [lastOutcome, setLastOutcome] = useState<{
    stage: GameStage;
    choice: StageChoice;
    transformedNum: number;
  } | null>(null);
  const [showClassicRef, setShowClassicRef] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleReturnHome = () => {
    setSelectedChoice(null);
    setHoveredChoice(null);
    setInspectedLine(null);
    setConfirmReset(false);
    setLastOutcome(null);
    setShowClassicRef(false);
    setGameState('TITLE_MENU');
  };

  const handleConfirmFullReset = () => {
    setSelectedChoice(null);
    setHoveredChoice(null);
    setInspectedLine(null);
    setConfirmReset(false);
    setLastOutcome(null);
    setShowClassicRef(false);
    onResetToHome();
  };

  const chapter = CHAPTERS[currentChapterIdx] ?? CHAPTERS[0];
  const stage = chapter.stages[currentStageIdx] ?? chapter.stages[0];
  const totalStages = CHAPTERS.reduce((acc, c) => acc + c.stages.length, 0);
  const completedCount = Object.keys(records).length;

  const primaryHex = getHexagramByNumber(stage.primaryHexagramNum);
  const upperTri = TRIGRAMS[primaryHex.upper];
  const lowerTri = TRIGRAMS[primaryHex.lower];

  const activeLineIndex =
    inspectedLine !== null ? inspectedLine : stage.focalLineIndex;

  const previewChoice = hoveredChoice ?? selectedChoice;
  const previewLineIdx = previewChoice ? previewChoice.movingLineIndex : null;

  const handleSelectChoice = (choice: StageChoice) => {
    setSelectedChoice(choice);
    setInspectedLine(choice.movingLineIndex);
    soundEngine.playYaoFlip(primaryHex.lines[choice.movingLineIndex]);
  };

  const handleConfirmChoice = () => {
    if (!selectedChoice) return;
    const transformed = getTransformedHexagram(
      stage.primaryHexagramNum,
      [selectedChoice.movingLineIndex]
    );
    soundEngine.playInsightChord(selectedChoice.evaluation === 'optimal');
    setLastOutcome({
      stage,
      choice: selectedChoice,
      transformedNum: transformed.number,
    });
    onCommitChoice(stage, selectedChoice, transformed.number);
    setSelectedChoice(null);
    setHoveredChoice(null);
    setInspectedLine(null);
    setGameState('ROUND_SUMMARY');
  };

  const handleProceedNext = () => {
    setLastOutcome(null);
    setSelectedChoice(null);
    setInspectedLine(null);
    setShowClassicRef(false);
    onNextStage();
  };

  const handleReplayCurrent = () => {
    setLastOutcome(null);
    setSelectedChoice(null);
    setInspectedLine(null);
    setGameState('PLAYING');
  };

  // ==================== 1. TITLE MENU ====================
  if (gameState === 'TITLE_MENU') {
    const hasProgress = completedCount > 0;
    return (
      <div className="space-y-12 animate-settle">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border border-[#1C1B18]/12 bg-[#ECE8DF]/45 rounded-lg overflow-hidden">
          <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-xs text-[#1C1B18]/60 tracking-wide">
                六境修行 · 六十四卦决策模拟 · 互动悟理
              </p>
              <h1 className="font-serif-sc text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#1C1B18] leading-tight text-balance">
                观其象，玩其辞，于进退取舍间照见本心
              </h1>
              <p className="text-[15px] leading-relaxed text-[#1C1B18]/75 max-w-xl">
                《易经》不是宿命的占卜，而是一套关于「时位」与「变通」的人生坐标系。你将历经人生六大境遇，在十八道真实两难抉择中观察六爻动静、见证本卦如何化为之卦，平衡刚健与柔顺。
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onStartOrJump(currentChapterIdx, currentStageIdx)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#B83B2A] text-[#F6F4EE] text-sm font-medium rounded-md hover:bg-[#9E3122] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B2A]"
                >
                  <span>{hasProgress ? '继续修行' : '开始修行'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {hasProgress && (
                  <button
                    type="button"
                    onClick={onRestartCampaign}
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[#1C1B18]/20 text-[#1C1B18] text-sm font-medium rounded-md hover:bg-[#1C1B18]/5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>重新开始</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#1C1B18]/60 font-mono-num">
                <span>已完成关卡 {completedCount}/{totalStages}</span>
                <span aria-hidden="true">·</span>
                <span>已悟心法 {unlockedWisdoms.length} 条</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-full bg-[#ECE8DF]">
            <img
              src="/src/assets/images/hero_yijing_sanctuary_1795601162264.jpg"
              alt="水墨山水与远山平湖意境画"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover"
            />
          </div>
        </section>

        {/* Six Realms Chapter Navigator */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between border-b border-[#1C1B18]/12 pb-3">
            <h2 className="font-serif-sc text-xl font-semibold text-[#1C1B18]">
              六境修行图谱
            </h2>
            <span className="text-xs text-[#1C1B18]/60">
              任选一境进入或重演不同抉择分支
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CHAPTERS.map((ch, cIdx) => {
              const chCompleted = ch.stages.filter((s) => records[s.id]).length;
              return (
                <div
                  key={ch.id}
                  className="flex flex-col justify-between border border-[#1C1B18]/12 bg-[#ECE8DF]/35 rounded-lg p-5 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#1C1B18]/55 font-mono-num">
                      <span>第 0{ch.number} 境</span>
                      <span>{chCompleted}/{ch.stages.length} 关</span>
                    </div>
                    <h3 className="font-serif-sc text-lg font-semibold text-[#1C1B18]">
                      {ch.title.replace(/^第[一二三四五六]境\s*·\s*/, '')}
                    </h3>
                    <p className="text-xs text-[#2E6F5E] font-medium">{ch.subtitle}</p>
                    <p className="text-sm text-[#1C1B18]/70 leading-relaxed">
                      {ch.theme}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#1C1B18]/10 space-y-2">
                    {ch.stages.map((st, sIdx) => {
                      const rec = records[st.id];
                      const hex = getHexagramByNumber(st.primaryHexagramNum);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onStartOrJump(cIdx, sIdx)}
                          className="w-full flex items-center justify-between text-left px-3 py-2 rounded hover:bg-[#1C1B18]/6 transition-colors cursor-pointer text-sm"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="font-serif-sc text-base text-[#1C1B18]/80 shrink-0">
                              {hex.unicode}
                            </span>
                            <span className="truncate text-[#1C1B18]">{st.title}</span>
                          </span>
                          <span className="text-xs font-mono-num shrink-0 ml-2">
                            {rec ? (
                              <span className="text-[#2E6F5E]">已悟</span>
                            ) : (
                              <span className="text-[#1C1B18]/45">前往</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ==================== 2. GAME OVER / COMPLETION ====================
  if (gameState === 'GAME_OVER') {
    const optimalCount = Object.values(records).filter(
      (r) => r.evaluation === 'optimal'
    ).length;
    const balanceSpread =
      Math.max(meters.yang, meters.yin, meters.harmony, meters.clarity) -
      Math.min(meters.yang, meters.yin, meters.harmony, meters.clarity);

    let archetype = '行稳致远之士';
    let archetypeDesc =
      '你懂得在刚健进取与柔顺包容之间寻求平衡，面对变化不慌不躁，已初步领会“中正时位”的要义。';

    if (balanceSpread <= 18 && optimalCount >= 10) {
      archetype = '太和通达之君子';
      archetypeDesc =
        '四象心境平和匀称，进退皆合时位。你既能在潜龙之时沉得住气，也能在鼎革之际担得起事，盛时防微，低谷守光。';
    } else if (meters.yang > meters.yin + 15) {
      archetype = '自强破局之行者';
      archetypeDesc =
        '你行动力沛然刚健，敢于直面僵局与变革。若能再多一分“以虚受人”与“甘节”之柔韧，便可达刚柔并济之境。';
    } else if (meters.clarity >= 70) {
      archetype = '观象明微之智者';
      archetypeDesc =
        '你善于退一步审视全局、见微知著，总能避开鲁莽陷阱。下一步不妨在关键节点多一分“震雷”之果决。';
    }

    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-settle">
        <div className="border border-[#1C1B18]/12 bg-[#ECE8DF]/45 rounded-lg overflow-hidden">
          <div className="h-44 relative bg-[#ECE8DF]">
            <img
              src="/src/assets/images/chapter_moon_river_1795601164336.jpg"
              alt="月夜渡舟山水"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B18]/75 via-[#1C1B18]/30 to-transparent flex items-end p-6">
              <div className="text-[#F6F4EE]">
                <p className="text-xs opacity-85">六境圆满 · 未济新生</p>
                <h1 className="font-serif-sc text-2xl sm:text-3xl font-semibold mt-1">
                  {archetype}
                </h1>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <p className="text-[15px] leading-relaxed text-[#1C1B18]/80">
              {archetypeDesc}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              {METER_META.map((m) => (
                <div
                  key={m.key}
                  className="border border-[#1C1B18]/12 bg-[#F6F4EE] rounded-md p-4 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs text-[#1C1B18]/60">
                    <span>{m.label}</span>
                    <span>{getMeterStatusLabel(meters[m.key])}</span>
                  </div>
                  <div className="font-mono-num text-2xl font-semibold text-[#1C1B18]">
                    {meters[m.key]}
                  </div>
                  <div className="text-[11px] text-[#1C1B18]/50">{m.desc}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1C1B18]/10 text-sm text-[#1C1B18]/70">
              <span className="font-mono-num">
                已完成 {completedCount}/{totalStages} 关 · 契合时位 {optimalCount} 次 · 收录心法 {unlockedWisdoms.length} 条
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setGameState('TITLE_MENU')}
                  className="px-4 py-2 border border-[#1C1B18]/20 text-sm font-medium rounded-md hover:bg-[#1C1B18]/5 cursor-pointer whitespace-nowrap"
                >
                  返回六境目录
                </button>
                <button
                  type="button"
                  onClick={onRestartCampaign}
                  className="px-5 py-2 bg-[#B83B2A] text-[#F6F4EE] text-sm font-medium rounded-md hover:bg-[#9E3122] cursor-pointer whitespace-nowrap"
                >
                  再修一轮
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 3. ROUND SUMMARY ====================
  if (gameState === 'ROUND_SUMMARY' && lastOutcome) {
    const { stage: doneStage, choice, transformedNum } = lastOutcome;
    const beforeHex = getHexagramByNumber(doneStage.primaryHexagramNum);
    const afterHex = getHexagramByNumber(transformedNum);
    const movingYaoLabel = getYaoName(
      choice.movingLineIndex,
      beforeHex.lines[choice.movingLineIndex]
    );

    const evalStyle =
      choice.evaluation === 'optimal'
        ? 'text-[#2E6F5E] border-[#2E6F5E]/30 bg-[#2E6F5E]/8'
        : choice.evaluation === 'balanced'
          ? 'text-[#9A6B2F] border-[#9A6B2F]/30 bg-[#9A6B2F]/8'
          : 'text-[#B83B2A] border-[#B83B2A]/30 bg-[#B83B2A]/8';

    const isLastStage =
      currentChapterIdx === CHAPTERS.length - 1 &&
      currentStageIdx === chapter.stages.length - 1;

    return (
      <div className="max-w-5xl mx-auto space-y-6 animate-settle">
        {/* Compact Equilibrium HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1C1B18]/12 pb-3">
          <div className="flex items-center gap-3 text-xs text-[#1C1B18]/60 font-mono-num">
            <button
              type="button"
              onClick={handleReturnHome}
              className="inline-flex items-center gap-1 text-[#1C1B18]/75 hover:text-[#1C1B18] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              <span>返回首页</span>
            </button>
            <span className="text-[#1C1B18]/30" aria-hidden="true">/</span>
            <span>
              {chapter.title} · 第 {doneStage.stageOrder}/3 关推演结果
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-num">
            {METER_META.map((m) => {
              const delta = choice.meterDelta[m.key] ?? 0;
              return (
                <span key={m.key} className="flex items-center gap-1.5">
                  <span className="text-[#1C1B18]/65">{m.label}</span>
                  <span className="font-semibold text-[#1C1B18]">{meters[m.key]}</span>
                  {delta !== 0 && (
                    <span className={delta > 0 ? 'text-[#2E6F5E]' : 'text-[#B83B2A]'}>
                      ({delta > 0 ? `+${delta}` : delta})
                    </span>
                  )}
                </span>
              );
            })}
            <button
              type="button"
              onClick={() => setConfirmReset((v) => !v)}
              className="inline-flex items-center gap-1 text-[#B83B2A] hover:underline cursor-pointer whitespace-nowrap ml-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>从头再来</span>
            </button>
          </div>
        </div>

        {confirmReset && (
          <div className="border border-[#B83B2A]/30 bg-[#B83B2A]/6 rounded-md px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 animate-settle">
            <span className="text-sm text-[#1C1B18]">
              确定清空当前关卡进度、四象心境与已悟手札，返回首页从头开始吗？
            </span>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-1.5 border border-[#1C1B18]/20 text-xs font-medium rounded hover:bg-[#1C1B18]/5 cursor-pointer whitespace-nowrap"
              >
                继续保留进度
              </button>
              <button
                type="button"
                onClick={handleConfirmFullReset}
                className="px-3.5 py-1.5 bg-[#B83B2A] text-[#F6F4EE] text-xs font-medium rounded hover:bg-[#9E3122] cursor-pointer whitespace-nowrap"
              >
                确认从头再来
              </button>
            </div>
          </div>
        )}

        {/* Hexagram Transformation Showcase */}
        <div className="border border-[#1C1B18]/12 bg-[#ECE8DF]/45 rounded-lg p-6 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded border ${evalStyle}`}>
                {choice.evaluationLabel}
              </span>
              <h2 className="font-serif-sc text-2xl font-semibold text-[#1C1B18] pt-1">
                {choice.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onInspectHexagramInCodex(afterHex.number)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2E6F5E] hover:underline cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>查阅「{afterHex.fullTitle}」全卦详析</span>
            </button>
          </div>

          {/* Before -> After Diagram Pair */}
          <div className="grid grid-cols-1 md:grid-cols-11 gap-6 items-center border border-[#1C1B18]/10 bg-[#F6F4EE] rounded-md p-6">
            <div className="md:col-span-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-[#1C1B18]/55">本卦 · 当下处境</p>
                <p className="font-serif-sc text-xl font-semibold text-[#1C1B18]">
                  {beforeHex.unicode} {beforeHex.fullTitle}
                </p>
                <p className="text-xs text-[#1C1B18]/65">
                  第 {beforeHex.number} 卦 · 动爻：{movingYaoLabel}
                </p>
              </div>
              <HexagramDiagram
                lines={beforeHex.lines}
                movingIndices={[choice.movingLineIndex]}
                size="sm"
              />
            </div>

            <div className="md:col-span-1 flex flex-col items-center justify-center text-[#B83B2A]">
              <ArrowRight className="w-5 h-5" />
              <span className="text-[11px] font-mono-num mt-1 whitespace-nowrap">爻变</span>
            </div>

            <div className="md:col-span-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-[#2E6F5E]">之卦 · 抉择所向</p>
                <p className="font-serif-sc text-xl font-semibold text-[#1C1B18]">
                  {afterHex.unicode} {afterHex.fullTitle}
                </p>
                <p className="text-xs text-[#1C1B18]/65">
                  第 {afterHex.number} 卦 · {afterHex.keywords.join(' / ')}
                </p>
              </div>
              <HexagramDiagram
                lines={afterHex.lines}
                selectedLineIndex={choice.movingLineIndex}
                size="sm"
              />
            </div>
          </div>

          {/* Outcome & Philosophy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h3 className="text-xs font-medium text-[#1C1B18]/55 mb-1">事态推演</h3>
                <p className="text-[15px] leading-relaxed text-[#1C1B18]">
                  {choice.narrativeOutcome}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-medium text-[#1C1B18]/55 mb-1">象变悟理</h3>
                <p className="text-sm leading-relaxed text-[#1C1B18]/80">
                  {choice.hexagramTransformationNote}
                </p>
              </div>
              <p className="font-serif-sc text-sm text-[#1C1B18]/75 pt-2 border-t border-[#1C1B18]/10">
                {choice.classicQuote}
              </p>
            </div>

            <div className="lg:col-span-5 border border-[#2E6F5E]/25 bg-[#2E6F5E]/6 rounded-md p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#2E6F5E]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>收录入修行手札</span>
                </div>
                <h4 className="font-serif-sc text-lg font-semibold text-[#1C1B18]">
                  {choice.wisdom.title}
                </h4>
                <p className="text-xs text-[#1C1B18]/55 font-mono-num">
                  {choice.wisdom.source}
                </p>
                <p className="text-sm leading-relaxed text-[#1C1B18]/80">
                  {choice.wisdom.explanation}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1C1B18]/12">
            <button
              type="button"
              onClick={handleReplayCurrent}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#1C1B18]/20 text-sm font-medium rounded-md hover:bg-[#1C1B18]/5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重演此关（探索其他变卦）</span>
            </button>

            <button
              type="button"
              onClick={handleProceedNext}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#B83B2A] text-[#F6F4EE] text-sm font-medium rounded-md hover:bg-[#9E3122] cursor-pointer whitespace-nowrap"
            >
              <span>{isLastStage ? '完成六境 · 查看总结' : '进入下一关'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 4. PLAYING STAGE ====================
  return (
    <div className="space-y-6 animate-settle">
      {/* Tidy Equilibrium HUD */}
      <div className="border border-[#1C1B18]/12 bg-[#ECE8DF]/55 rounded-lg px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={handleReturnHome}
            className="inline-flex items-center gap-1 text-xs text-[#1C1B18]/75 hover:text-[#1C1B18] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5" />
            <span>返回首页</span>
          </button>
          <span className="text-[#1C1B18]/30" aria-hidden="true">/</span>
          <span className="font-serif-sc font-semibold text-[#1C1B18]">
            {chapter.title}
          </span>
          <span className="text-xs font-mono-num text-[#1C1B18]/60">
            第 {stage.stageOrder} / {chapter.stages.length} 关
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          {METER_META.map((m) => {
            const val = meters[m.key];
            const status = getMeterStatusLabel(val);
            const barColor =
              val >= 75
                ? 'bg-[#2E6F5E]'
                : val >= 40
                  ? 'bg-[#1C1B18]'
                  : 'bg-[#B83B2A]';
            return (
              <div key={m.key} className="flex items-center gap-2 min-w-[94px]">
                <span className="text-xs text-[#1C1B18]/70 shrink-0">{m.label}</span>
                <div className="w-12 sm:w-14 h-1.5 bg-[#1C1B18]/12 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColor} transition-all duration-200`}
                    style={{ width: `${val}%` }}
                  />
                </div>
                <span className="text-xs font-mono-num text-[#1C1B18] shrink-0">
                  {val}
                </span>
                <span className="sr-only">{status}</span>
              </div>
            );
          })}

          <div className="flex items-center gap-2 pl-2 border-l border-[#1C1B18]/12">
            <button
              type="button"
              onClick={() => setConfirmReset((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#B83B2A] rounded hover:bg-[#B83B2A]/8 cursor-pointer whitespace-nowrap"
              title="清空当前进度并返回首页从头开始"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>从头再来</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? '开启音效' : '静音'}
              className="p-1.5 rounded hover:bg-[#1C1B18]/8 text-[#1C1B18]/70 cursor-pointer"
              title={muted ? '开启音效' : '关闭音效'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {confirmReset && (
        <div className="border border-[#B83B2A]/30 bg-[#B83B2A]/6 rounded-md px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 animate-settle">
          <span className="text-sm text-[#1C1B18]">
            确定放弃当前推演并返回首页从头再来？这将清空本轮四象心境、已通关记录与手札。
          </span>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-1.5 border border-[#1C1B18]/20 text-xs font-medium rounded hover:bg-[#1C1B18]/5 cursor-pointer whitespace-nowrap"
            >
              继续当前关卡
            </button>
            <button
              type="button"
              onClick={handleConfirmFullReset}
              className="px-3.5 py-1.5 bg-[#B83B2A] text-[#F6F4EE] text-xs font-medium rounded hover:bg-[#9E3122] cursor-pointer whitespace-nowrap"
            >
              确认从头再来
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Column Play Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Stage: Hexagram Observation Workbench */}
        <section className="lg:col-span-5 border border-[#1C1B18]/12 bg-[#ECE8DF]/40 rounded-lg p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#1C1B18]/10 pb-4">
              <div>
                <p className="text-xs font-mono-num text-[#1C1B18]/55">
                  本卦 · 第 {String(primaryHex.number).padStart(2, '0')} 卦
                </p>
                <h2 className="font-serif-sc text-2xl font-semibold text-[#1C1B18] mt-0.5">
                  {primaryHex.unicode} {primaryHex.fullTitle}
                </h2>
                <p className="text-xs text-[#1C1B18]/65 mt-1">
                  上{upperTri.name}（{upperTri.nature}·{upperTri.attribute}） · 下{lowerTri.name}（{lowerTri.nature}·{lowerTri.attribute}）
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowClassicRef((v) => !v)}
                className="text-xs text-[#2E6F5E] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                {showClassicRef ? '收起原典' : '看卦辞大象'}
              </button>
            </div>

            {showClassicRef && (
              <div className="p-3.5 bg-[#F6F4EE] border border-[#1C1B18]/10 rounded-md space-y-1.5 text-xs leading-relaxed text-[#1C1B18]/80 animate-settle">
                <p>
                  <span className="font-semibold text-[#1C1B18]">卦辞：</span>
                  {primaryHex.judgement}
                </p>
                <p>
                  <span className="font-semibold text-[#1C1B18]">大象：</span>
                  {primaryHex.image}
                </p>
                <p className="text-[#1C1B18]/65">{primaryHex.philosophy}</p>
              </div>
            )}

            {/* Interactive 6-Line Diagram */}
            <div className="flex flex-col items-center py-3 bg-[#F6F4EE] border border-[#1C1B18]/10 rounded-md">
              <p className="text-[11px] text-[#1C1B18]/50 mb-2">
                点击或悬停下方六爻，体察各爻时位线索
              </p>
              <HexagramDiagram
                lines={primaryHex.lines}
                previewIndex={previewLineIdx}
                selectedLineIndex={activeLineIndex}
                onLineClick={(idx) => {
                  setInspectedLine(idx);
                  soundEngine.playYaoFlip(primaryHex.lines[idx]);
                }}
                size="lg"
                showLabels
                trigramDivider
              />
            </div>
          </div>

          {/* Line Clue Readout */}
          <div className="border-t border-[#1C1B18]/10 pt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#2E6F5E]">
                {getYaoName(activeLineIndex, primaryHex.lines[activeLineIndex])} ·{' '}
                {YAO_POSITION_PHILOSOPHY[activeLineIndex].title}
              </span>
              {activeLineIndex === stage.focalLineIndex && (
                <span className="text-[#B83B2A] font-medium">当前主线索</span>
              )}
            </div>
            <p className="text-sm leading-relaxed text-[#1C1B18]/85">
              {stage.lineClues[activeLineIndex]}
            </p>
            <p className="text-xs text-[#1C1B18]/55">
              时位通则：{YAO_POSITION_PHILOSOPHY[activeLineIndex].principle}
            </p>
          </div>
        </section>

        {/* Right Stage: Life Dilemma & Choices */}
        <section className="lg:col-span-7 border border-[#1C1B18]/12 bg-[#F6F4EE] rounded-lg p-6 lg:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center gap-4 border-b border-[#1C1B18]/10 pb-4">
              <img
                src={chapter.bannerImage}
                alt={chapter.title}
                referrerPolicy="no-referrer"
                className="w-20 h-12 object-cover rounded border border-[#1C1B18]/10 shrink-0"
              />
              <div>
                <p className="text-xs text-[#1C1B18]/55">{stage.subtitle}</p>
                <h1 className="font-serif-sc text-2xl font-semibold text-[#1C1B18]">
                  {stage.title}
                </h1>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[15.5px] leading-[1.75] text-[#1C1B18]">
                {stage.dilemmaContext}
              </p>
              <div className="flex items-start gap-2 text-xs text-[#2E6F5E] pt-1">
                <Compass className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{stage.cluePrompt}</span>
              </div>
            </div>

            {/* 3 Decision Options */}
            <div className="space-y-3 pt-2">
              {stage.choices.map((choice, idx) => {
                const isSelected = selectedChoice?.id === choice.id;
                const yaoName = getYaoName(
                  choice.movingLineIndex,
                  primaryHex.lines[choice.movingLineIndex]
                );
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleSelectChoice(choice)}
                    onMouseEnter={() => setHoveredChoice(choice)}
                    onMouseLeave={() => setHoveredChoice(null)}
                    className={`w-full text-left p-4 rounded-md border transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-[#B83B2A] bg-[#B83B2A]/6'
                        : 'border-[#1C1B18]/14 bg-[#ECE8DF]/30 hover:border-[#1C1B18]/35 hover:bg-[#ECE8DF]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="font-medium text-[15px] text-[#1C1B18]">
                          {idx + 1}. {choice.label}
                        </div>
                        <p className="text-xs leading-relaxed text-[#1C1B18]/70">
                          {choice.actionSummary}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-mono-num shrink-0 mt-0.5 ${
                          isSelected ? 'text-[#B83B2A] font-semibold' : 'text-[#1C1B18]/45'
                        }`}
                      >
                        动 {yaoName}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#1C1B18]/10 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-[#1C1B18]/55">
              {selectedChoice
                ? `已择定：触动「${getYaoName(
                    selectedChoice.movingLineIndex,
                    primaryHex.lines[selectedChoice.movingLineIndex]
                  )}」，点击右侧确认演观变卦`
                : '选择一种应对方式，观察左盘动爻感应'}
            </span>

            <button
              type="button"
              disabled={!selectedChoice}
              onClick={handleConfirmChoice}
              className={`inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedChoice
                  ? 'bg-[#B83B2A] text-[#F6F4EE] hover:bg-[#9E3122] cursor-pointer'
                  : 'bg-[#1C1B18]/12 text-[#1C1B18]/40 cursor-not-allowed'
              }`}
            >
              <span>确认抉择</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
