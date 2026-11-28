import { useEffect, useState } from 'react';
import { CHAPTERS } from './data/chapters';
import {
  AppSection,
  GameStage,
  GameState,
  LifeMeters,
  StageChoice,
  StageRecord,
  WisdomEntry,
} from './types/iching';
import { soundEngine } from './utils/sound';
import { CampaignView } from './components/CampaignView';
import { HexagramLabView } from './components/HexagramLabView';
import { CodexView } from './components/CodexView';
import { JournalView } from './components/JournalView';
import { TaijiBaguaMark } from './components/TaijiBaguaMark';

const STORAGE_KEY = 'guanxiang_yijing_save_v1';

const DEFAULT_METERS: LifeMeters = {
  yang: 50,
  yin: 50,
  harmony: 50,
  clarity: 50,
};

interface SavedProgress {
  currentChapterIdx: number;
  currentStageIdx: number;
  meters: LifeMeters;
  records: Record<string, StageRecord>;
  unlockedWisdoms: WisdomEntry[];
}

function clampMeter(val: number): number {
  return Math.max(0, Math.min(100, val));
}

function loadSavedProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      return {
        currentChapterIdx: parsed.currentChapterIdx ?? 0,
        currentStageIdx: parsed.currentStageIdx ?? 0,
        meters: parsed.meters ?? { ...DEFAULT_METERS },
        records: parsed.records ?? {},
        unlockedWisdoms: parsed.unlockedWisdoms ?? [],
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    currentChapterIdx: 0,
    currentStageIdx: 0,
    meters: { ...DEFAULT_METERS },
    records: {},
    unlockedWisdoms: [],
  };
}

export default function App() {
  const initial = loadSavedProgress();

  const [section, setSection] = useState<AppSection>('campaign');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [currentChapterIdx, setCurrentChapterIdx] = useState<number>(
    initial.currentChapterIdx
  );
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(
    initial.currentStageIdx
  );
  const [meters, setMeters] = useState<LifeMeters>(initial.meters);
  const [records, setRecords] = useState<Record<string, StageRecord>>(
    initial.records
  );
  const [unlockedWisdoms, setUnlockedWisdoms] = useState<WisdomEntry[]>(
    initial.unlockedWisdoms
  );
  const [codexHexagramNum, setCodexHexagramNum] = useState<number>(1);
  const [muted, setMuted] = useState<boolean>(false);

  useEffect(() => {
    try {
      const payload: SavedProgress = {
        currentChapterIdx,
        currentStageIdx,
        meters,
        records,
        unlockedWisdoms,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [currentChapterIdx, currentStageIdx, meters, records, unlockedWisdoms]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleStartOrJump = (chapterIdx: number, stageIdx: number) => {
    setCurrentChapterIdx(chapterIdx);
    setCurrentStageIdx(stageIdx);
    setSection('campaign');
    setGameState('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCommitChoice = (
    stage: GameStage,
    choice: StageChoice,
    transformedNum: number
  ) => {
    setMeters((prev) => ({
      yang: clampMeter(prev.yang + (choice.meterDelta.yang ?? 0)),
      yin: clampMeter(prev.yin + (choice.meterDelta.yin ?? 0)),
      harmony: clampMeter(prev.harmony + (choice.meterDelta.harmony ?? 0)),
      clarity: clampMeter(prev.clarity + (choice.meterDelta.clarity ?? 0)),
    }));

    setRecords((prev) => ({
      ...prev,
      [stage.id]: {
        stageId: stage.id,
        choiceId: choice.id,
        primaryHexagramNum: stage.primaryHexagramNum,
        transformedHexagramNum: transformedNum,
        evaluation: choice.evaluation,
      },
    }));

    setUnlockedWisdoms((prev) => {
      if (prev.some((w) => w.id === choice.wisdom.id)) return prev;
      return [choice.wisdom, ...prev];
    });
  };

  const handleNextStage = () => {
    const currentChapter = CHAPTERS[currentChapterIdx];
    if (currentStageIdx + 1 < currentChapter.stages.length) {
      setCurrentStageIdx(currentStageIdx + 1);
      setGameState('PLAYING');
    } else if (currentChapterIdx + 1 < CHAPTERS.length) {
      setCurrentChapterIdx(currentChapterIdx + 1);
      setCurrentStageIdx(0);
      setGameState('PLAYING');
    } else {
      setGameState('GAME_OVER');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestartCampaign = () => {
    setCurrentChapterIdx(0);
    setCurrentStageIdx(0);
    setMeters({ ...DEFAULT_METERS });
    setRecords({});
    setUnlockedWisdoms([]);
    setSection('campaign');
    setGameState('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetToHome = () => {
    setCurrentChapterIdx(0);
    setCurrentStageIdx(0);
    setMeters({ ...DEFAULT_METERS });
    setRecords({});
    setUnlockedWisdoms([]);
    setSection('campaign');
    setGameState('TITLE_MENU');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectHexagramInCodex = (hexNum: number) => {
    setCodexHexagramNum(hexNum);
    setSection('codex');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'campaign', label: '问道关卡' },
    { id: 'lab', label: '演卦悟理' },
    { id: 'codex', label: '六十四卦' },
    { id: 'journal', label: '修行手札' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EE] text-[#1C1B18]">
      {/* Top Bar Contract: [Brand title] — [4 nav links] — [1 primary action] */}
      <header className="border-b border-[#1C1B18]/12 bg-[#F6F4EE]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark with Taiji Bagua emblem */}
          <button
            type="button"
            onClick={() => {
              setSection('campaign');
              setGameState('TITLE_MENU');
            }}
            className="inline-flex items-center gap-2.5 font-serif-sc text-xl font-bold tracking-tight text-[#1C1B18] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <TaijiBaguaMark size={34} />
            <span>观象玩辞</span>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="主导航"
          >
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                    active
                      ? 'text-[#B83B2A] border-[#B83B2A]'
                      : 'text-[#1C1B18]/70 border-transparent hover:text-[#1C1B18] hover:border-[#1C1B18]/25'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setSection('campaign');
                setGameState('PLAYING');
              }}
              className="px-4 py-2 text-xs font-medium text-[#F6F4EE] bg-[#B83B2A] rounded-md hover:bg-[#9E3122] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {Object.keys(records).length > 0 ? '继续推演' : '开始修行'}
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          className="md:hidden border-t border-[#1C1B18]/8 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
          aria-label="移动端导航"
        >
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'text-[#B83B2A] border-[#B83B2A]'
                    : 'text-[#1C1B18]/70 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {section === 'campaign' && (
          <CampaignView
            gameState={gameState}
            setGameState={setGameState}
            currentChapterIdx={currentChapterIdx}
            currentStageIdx={currentStageIdx}
            meters={meters}
            records={records}
            unlockedWisdoms={unlockedWisdoms}
            onStartOrJump={handleStartOrJump}
            onCommitChoice={handleCommitChoice}
            onNextStage={handleNextStage}
            onRestartCampaign={handleRestartCampaign}
            onResetToHome={handleResetToHome}
            onInspectHexagramInCodex={handleInspectHexagramInCodex}
            muted={muted}
            onToggleMute={handleToggleMute}
          />
        )}

        {section === 'lab' && (
          <HexagramLabView
            onInspectHexagramInCodex={handleInspectHexagramInCodex}
          />
        )}

        {section === 'codex' && (
          <CodexView
            selectedHexagramNum={codexHexagramNum}
            onSelectHexagram={setCodexHexagramNum}
          />
        )}

        {section === 'journal' && (
          <JournalView
            unlockedWisdoms={unlockedWisdoms}
            records={records}
            onInspectHexagramInCodex={handleInspectHexagramInCodex}
            onJumpToStage={handleStartOrJump}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#1C1B18]/12 py-6 mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#1C1B18]/55">
          <span>观象玩辞 · 君子居则观其象而玩其辞，动则观其变而玩其占</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSection('codex')}
              className="hover:text-[#1C1B18] cursor-pointer"
            >
              六十四卦全览
            </button>
            <button
              type="button"
              onClick={() => setSection('lab')}
              className="hover:text-[#1C1B18] cursor-pointer"
            >
              演卦悟理台
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
