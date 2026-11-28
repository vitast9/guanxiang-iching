import { SixLines, Trigram, TrigramId } from '../types/iching';

export const TRIGRAMS: Record<TrigramId, Trigram> = {
  qian: {
    id: 'qian',
    name: '乾',
    nature: '天',
    symbol: '☰',
    attribute: '健',
    element: '金',
    family: '父',
    lines: [true, true, true],
    meaning: '刚健不息，进取创生，如天道运行不止。',
  },
  dui: {
    id: 'dui',
    name: '兑',
    nature: '泽',
    symbol: '☱',
    attribute: '说（悦）',
    element: '金',
    family: '少女',
    lines: [true, true, false],
    meaning: '欣悦沟通，和颜润物，外柔而内刚实。',
  },
  li: {
    id: 'li',
    name: '离',
    nature: '火',
    symbol: '☲',
    attribute: '丽（明）',
    element: '火',
    family: '中女',
    lines: [true, false, true],
    meaning: '光明附丽，洞察明察，外明而中虚包容。',
  },
  zhen: {
    id: 'zhen',
    name: '震',
    nature: '雷',
    symbol: '☳',
    attribute: '动',
    element: '木',
    family: '长男',
    lines: [true, false, false],
    meaning: '震动奋起，破蛰新生，行动力自下而上爆发。',
  },
  xun: {
    id: 'xun',
    name: '巽',
    nature: '风',
    symbol: '☴',
    attribute: '入',
    element: '木',
    family: '长女',
    lines: [false, true, true],
    meaning: '顺入渗透，随风而化，柔顺却能无孔不入。',
  },
  kan: {
    id: 'kan',
    name: '坎',
    nature: '水',
    symbol: '☵',
    attribute: '陷',
    element: '水',
    family: '中男',
    lines: [false, true, false],
    meaning: '险阻深流，外柔而内刚毅，常处忧患而有孚信。',
  },
  gen: {
    id: 'gen',
    name: '艮',
    nature: '山',
    symbol: '☶',
    attribute: '止',
    element: '土',
    family: '少男',
    lines: [false, false, true],
    meaning: '笃实静止，知止有定，如高山稳重而不盲动。',
  },
  kun: {
    id: 'kun',
    name: '坤',
    nature: '地',
    symbol: '☷',
    attribute: '顺',
    element: '土',
    family: '母',
    lines: [false, false, false],
    meaning: '厚德载物，柔顺包容，承接天道而成全万物。',
  },
};

/** Classic Fu Xi / Natural Order for the 8x8 Matrix */
export const TRIGRAM_ORDER: TrigramId[] = [
  'qian',
  'dui',
  'li',
  'zhen',
  'xun',
  'kan',
  'gen',
  'kun',
];

export const YAO_POSITION_NAMES = ['初', '二', '三', '四', '五', '上'] as const;

export function getYaoName(index: number, isYang: boolean): string {
  const numLabel = isYang ? '九' : '六';
  if (index === 0) return `初${numLabel}`;
  if (index === 5) return `上${numLabel}`;
  return `${numLabel}${YAO_POSITION_NAMES[index]}`;
}

export const YAO_POSITION_PHILOSOPHY: {
  title: string;
  role: string;
  principle: string;
}[] = [
  {
    title: '初爻 · 潜藏之始',
    role: '下卦之基，事态初萌',
    principle: '位于最下，宜潜修蓄力，审慎观察，忌轻举妄动。',
  },
  {
    title: '二爻 · 居中得辅',
    role: '下卦之中，臣道实干',
    principle: '居下卦中位，多誉而稳健，贵在守中务实，不越位争功。',
  },
  {
    title: '三爻 · 进退危地',
    role: '下卦之极，承上启下',
    principle: '将离下卦而入上卦，处于过渡瓶颈，故「三多凶」，需格外戒慎。',
  },
  {
    title: '四爻 · 近君审慎',
    role: '上卦之始，伴君之侧',
    principle: '已入外卦高阶之局，临近核心决策，故「四多惧」，贵在柔顺明分寸。',
  },
  {
    title: '五爻 · 尊位中正',
    role: '上卦之中，主事之位',
    principle: '居全卦核心枢纽，「五多功」，统揽全局，尤重中正与格局。',
  },
  {
    title: '上爻 · 物极必反',
    role: '全卦之终，盛极思变',
    principle: '事态已至顶点，盛极将衰、穷极思变，贵在知退知止、留有余地。',
  },
];

export function linesToTrigramId(threeLines: [boolean, boolean, boolean]): TrigramId {
  const match = Object.values(TRIGRAMS).find(
    (t) =>
      t.lines[0] === threeLines[0] &&
      t.lines[1] === threeLines[1] &&
      t.lines[2] === threeLines[2]
  );
  return match ? match.id : 'qian';
}

export function getOppositeLines(lines: SixLines): SixLines {
  return lines.map((l) => !l) as SixLines;
}

export function getInvertedLines(lines: SixLines): SixLines {
  return [lines[5], lines[4], lines[3], lines[2], lines[1], lines[0]];
}

export function getNuclearLines(lines: SixLines): SixLines {
  return [lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]];
}
