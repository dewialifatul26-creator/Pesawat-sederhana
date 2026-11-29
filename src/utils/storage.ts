import { LeaderboardEntry, SavedProgress } from '../types/game';

const PROGRESS_KEY = 'desa_mekanika_3d_progress_v1';
const LEADERBOARD_KEY = 'desa_mekanika_3d_leaderboard_v1';

export const DEFAULT_PROGRESS: SavedProgress = {
  playerName: 'Insinyur Muda',
  score: 0,
  stars: 0,
  lives: 5,
  maxLives: 5,
  unlockedLevel: 1,
  completedLevels: [],
  collectedIds: [],
  studiedTopics: [],
  unlockedBadges: [],
  bestQuizCorrect: 0,
  bestQuizScore: 0,
  elapsedSeconds: 0,
  muted: false,
};

const SEED_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'seed_1',
    playerName: 'Rafi Pratama (SMPN 1)',
    score: 2650,
    stars: 12,
    quizScore: 1150,
    quizCorrect: 10,
    durationSeconds: 194,
    dateISO: '2026-11-20',
  },
  {
    id: 'seed_2',
    playerName: 'Aulia Putri',
    score: 2240,
    stars: 10,
    quizScore: 980,
    quizCorrect: 9,
    durationSeconds: 228,
    dateISO: '2026-11-22',
  },
  {
    id: 'seed_3',
    playerName: 'Dimas Wijaya',
    score: 1850,
    stars: 8,
    quizScore: 820,
    quizCorrect: 8,
    durationSeconds: 265,
    dateISO: '2026-11-25',
  },
];

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      collectedIds: Array.isArray(parsed.collectedIds) ? parsed.collectedIds : [],
      studiedTopics: Array.isArray(parsed.studiedTopics) ? parsed.studiedTopics : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgressStorage(): SavedProgress {
  const fresh = { ...DEFAULT_PROGRESS };
  saveProgress(fresh);
  return fresh;
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(SEED_LEADERBOARD));
      return [...SEED_LEADERBOARD];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [...SEED_LEADERBOARD];
    }
    return parsed as LeaderboardEntry[];
  } catch {
    return [...SEED_LEADERBOARD];
  }
}

export function addLeaderboardEntry(entry: Omit<LeaderboardEntry, 'id' | 'dateISO'>): LeaderboardEntry[] {
  const current = loadLeaderboard();
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: `run_${Date.now()}`,
    dateISO: new Date().toISOString().slice(0, 10),
  };
  const updated = [...current, newEntry]
    .sort((a, b) => b.score - a.score || b.quizCorrect - a.quizCorrect || a.durationSeconds - b.durationSeconds)
    .slice(0, 12);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}
