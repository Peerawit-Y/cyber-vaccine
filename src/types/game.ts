export type ScreenId =
  | 'title'
  | 'intro'
  | 'hub'
  | 'stage-intro'
  | 'quiz'
  | 'stage-complete'
  | 'boss'
  | 'victory';

export type StageId = 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4';

export type ArmorTierId = 'starter' | 'blue' | 'silver' | 'gold';

export interface DropItem {
  id: string;
  name: string;
  image: string;
  rarity: 'rare' | 'epic' | 'legendary';
}

export interface MasterRelic {
  id: string;
  name: string;
  enName: string;
  image: string;
  attackName: string;
  accent: string;
}

export interface ArmorVisuals {
  id: ArmorTierId;
  name: string;
  accent: string;
  boyIdle: string;
  girlIdle: string;
  boyCheer: string;
  girlCheer: string;
  boyFall: string;
  girlFall: string;
  items?: {
    armor: string;
    shield: string;
    dagger: string;
    boot: string;
  };
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  choices: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  wrongPopup: string;
  correctPopup: string;
  vaccineTip: string;
  dropItem: DropItem;
}

export interface StageData {
  id: StageId;
  order: number;
  title: string;
  shortTitle: string;
  ctaLabel: string;
  summary: string;
  background: string;
  accent: string;
  armorTier: ArmorTierId;
  unlocksArmor?: ArmorTierId;
  masterRelic: MasterRelic;
  questions: QuizQuestion[];
}

export interface BossWave {
  id: string;
  stageId: StageId;
  relicName: string;
  relicImage: string;
  attackName: string;
  phaseLabel: string;
  prompt: string;
  choices: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  wrongPopup: string;
  correctPopup: string;
}

export interface BossData {
  name: string;
  thaiName: string;
  subtitle: string;
  maxHp: number;
  damagePerHit: number;
  playerMaxShield: number;
  introLine: string;
  defeatLine: string;
  waves: BossWave[];
}

export interface IntroDialogueLine {
  speaker: 'girl' | 'boy';
  speakerName: string;
  text: string;
}

export interface PersistedProgress {
  completedQuestions: Record<StageId, string[]>;
  completedStages: StageId[];
  bossDefeated: boolean;
  recipientName: string;
  certId: string;
  completedDate: string | null;
  stats: {
    totalAttempts: number;
    correctAnswers: number;
  };
}
