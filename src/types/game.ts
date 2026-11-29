export type GameMode = 'explore' | 'mpi' | 'quiz' | 'leaderboard';

export type SimpleMachineCategory =
  | 'tuas'
  | 'katrol'
  | 'bidang_miring'
  | 'roda_berporos';

export type LeverPartId = 'tumpu' | 'kuasa' | 'beban';

export type LeverClass = 1 | 2 | 3;

export interface LeverBlockSpec {
  id: LeverPartId;
  keyNumber: 1 | 2 | 3;
  label: string;
  shortLabel: string;
  hintJenis: string;
  colorHex: string;
}

export interface QuizQuestion {
  id: number;
  toolId: string;
  toolName: string;
  leverClass: LeverClass;
  correctOrder: [LeverPartId, LeverPartId, LeverPartId];
  positionDescriptions: [string, string, string];
  middleRoleNote: string;
  explanation: string;
  mechanicalAdvantageNote: string;
  villageUseCase: string;
}

export interface LearningConcept {
  id: string;
  category: SimpleMachineCategory;
  title: string;
  subtitle: string;
  definition: string;
  keyTerms: Array<{ term: string; detail: string }>;
  formulaLabel: string;
  formulaText: string;
  benefits: string[];
  examples: Array<{
    name: string;
    roleNote: string;
    toolId: string;
  }>;
}

export interface CollectibleSpec {
  id: string;
  name: string;
  category: SimpleMachineCategory;
  points: number;
  position: [number, number];
  fact: string;
}

export interface NPCSpec {
  id: string;
  name: string;
  role: string;
  locationLabel: string;
  position: [number, number];
  rotationY: number;
  questLevel: number;
  accentColor: string;
  greeting: string;
  story: string;
  learningPrompt: string;
  actionType: 'open_mpi' | 'open_quiz' | 'quest_complete';
  targetTopic?: SimpleMachineCategory;
}

export interface LevelSpec {
  level: number;
  title: string;
  subtitle: string;
  npcId: string;
  requiredCollectibles: string[];
  targetTopic: SimpleMachineCategory | 'quiz';
  rewardPoints: number;
  badgeId: string;
  constructionReward: string;
}

export interface BadgeSpec {
  id: string;
  title: string;
  description: string;
  category: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  stars: number;
  quizScore: number;
  quizCorrect: number;
  durationSeconds: number;
  dateISO: string;
}

export interface SavedProgress {
  playerName: string;
  score: number;
  stars: number;
  lives: number;
  maxLives: number;
  unlockedLevel: number;
  completedLevels: number[];
  collectedIds: string[];
  studiedTopics: SimpleMachineCategory[];
  unlockedBadges: string[];
  bestQuizCorrect: number;
  bestQuizScore: number;
  elapsedSeconds: number;
  muted: boolean;
}
