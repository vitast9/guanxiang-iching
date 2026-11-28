export type TrigramId =
  | 'qian'
  | 'dui'
  | 'li'
  | 'zhen'
  | 'xun'
  | 'kan'
  | 'gen'
  | 'kun';

export interface Trigram {
  id: TrigramId;
  name: string;
  nature: string;
  symbol: string;
  attribute: string;
  element: string;
  family: string;
  /** Bottom-to-top 3 lines: true = Yang (solid), false = Yin (broken) */
  lines: [boolean, boolean, boolean];
  meaning: string;
}

export type SixLines = [boolean, boolean, boolean, boolean, boolean, boolean];

export interface Hexagram {
  number: number;
  name: string;
  fullTitle: string;
  pinyin: string;
  unicode: string;
  upper: TrigramId;
  lower: TrigramId;
  /** Bottom-to-top 6 lines: index 0 = 初爻, index 5 = 上爻 */
  lines: SixLines;
  judgement: string;
  image: string;
  philosophy: string;
  keywords: [string, string, string];
  lifeGuidance: {
    career: string;
    relationships: string;
    mindset: string;
  };
  keyLine: {
    position: string;
    text: string;
    insight: string;
  };
}

export interface LifeMeters {
  yang: number;     // 刚健 · 进取行动力
  yin: number;      // 柔顺 · 包容忍耐力
  harmony: number;  // 人和 · 中正协同力
  clarity: number;  // 明察 · 审时度势力
}

export interface WisdomEntry {
  id: string;
  title: string;
  source: string;
  hexagramNum: number;
  explanation: string;
}

export type ChoiceEvaluation = 'optimal' | 'balanced' | 'caution';

export interface StageChoice {
  id: string;
  label: string;
  actionSummary: string;
  /** Index 0..5 (bottom to top) of the Yao line activated by this decision */
  movingLineIndex: number;
  meterDelta: Partial<LifeMeters>;
  evaluation: ChoiceEvaluation;
  evaluationLabel: string;
  narrativeOutcome: string;
  hexagramTransformationNote: string;
  classicQuote: string;
  wisdom: WisdomEntry;
}

export interface GameStage {
  id: string;
  chapterId: string;
  stageOrder: number;
  title: string;
  subtitle: string;
  dilemmaContext: string;
  primaryHexagramNum: number;
  focalLineIndex: number;
  cluePrompt: string;
  /** Insights shown when inspecting each of the 6 lines (bottom 0 to top 5) */
  lineClues: [string, string, string, string, string, string];
  choices: [StageChoice, StageChoice, StageChoice];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  theme: string;
  bannerImage: string;
  stages: GameStage[];
}

export type AppSection = 'campaign' | 'lab' | 'codex' | 'journal';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY' | 'GAME_OVER';

export interface StageRecord {
  stageId: string;
  choiceId: string;
  primaryHexagramNum: number;
  transformedHexagramNum: number;
  evaluation: ChoiceEvaluation;
}
