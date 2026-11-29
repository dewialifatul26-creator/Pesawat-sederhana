import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Heart,
  HelpCircle,
  MessageCircle,
  Play,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GuideModal } from './components/GuideModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { LearningMPIModal } from './components/LearningMPIModal';
import { MobileControls } from './components/MobileControls';
import { NPCDialogModal } from './components/NPCDialogModal';
import { QuizWordBlockOverlay } from './components/QuizWordBlockOverlay';
import { WorldCanvas3D } from './components/WorldCanvas3D';
import { BADGES, COLLECTIBLES, LEVELS, QUIZ_QUESTIONS } from './data/learningContent';
import {
  CollectibleSpec,
  GameMode,
  LeaderboardEntry,
  LeverPartId,
  NPCSpec,
  SavedProgress,
  SimpleMachineCategory,
} from './types/game';
import { soundEngine } from './utils/audio';
import {
  addLeaderboardEntry,
  loadLeaderboard,
  loadProgress,
  resetProgressStorage,
  saveProgress,
} from './utils/storage';

interface ToastMessage {
  id: number;
  title: string;
  body: string;
  tone: 'amber' | 'emerald' | 'rose' | 'sky';
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [mode, setMode] = useState<GameMode>('explore');
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [mpiTopic, setMpiTopic] = useState<SimpleMachineCategory>('tuas');
  const [activeNpc, setActiveNpc] = useState<NPCSpec | null>(null);
  const [nearbyNpc, setNearbyNpc] = useState<NPCSpec | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // 10-question 3D Word-Block Quiz state
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizSlots, setQuizSlots] = useState<Array<LeverPartId | null>>([null, null, null]);
  const [showQuizHints, setShowQuizHints] = useState<boolean>(false);
  const [quizResultState, setQuizResultState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizCorrectCount, setQuizCorrectCount] = useState<number>(0);
  const [quizElapsed, setQuizElapsed] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const mobileInputRef = useRef({ moveX: 0, moveY: 0, jump: false });
  const audioStartedRef = useRef(false);

  const showNotice = useCallback(
    (title: string, body: string, tone: ToastMessage['tone'] = 'amber') => {
      setToast({ id: Date.now(), title, body, tone });
    },
    []
  );

  // Auto-hide toast after 4.5s
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist progress & sync audio mute
  useEffect(() => {
    saveProgress(progress);
    soundEngine.setMuted(progress.muted);
  }, [progress]);

  // Start background music cleanly on first user interaction
  useEffect(() => {
    const unlockAudio = () => {
      if (!audioStartedRef.current) {
        audioStartedRef.current = true;
        soundEngine.setMuted(progress.muted);
        soundEngine.startMusic();
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [progress.muted]);

  // Global play timer + Quiz timer
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => ({ ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }));
      if (mode === 'quiz' && !quizFinished && progress.lives > 0) {
        setQuizElapsed((s) => s + 1);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, quizFinished, progress.lives]);

  const grantBadge = useCallback(
    (badgeId: string, currentBadges: string[]): string[] => {
      if (currentBadges.includes(badgeId)) return currentBadges;
      const spec = BADGES.find((b) => b.id === badgeId);
      if (spec) {
        soundEngine.playLevelUp();
        showNotice(`Lencana Terbuka: ${spec.title}`, spec.description, 'emerald');
      }
      return [...currentBadges, badgeId];
    },
    [showNotice]
  );

  const handleCollect = useCallback(
    (item: CollectibleSpec) => {
      soundEngine.playCollect();
      setProgress((prev) => {
        if (prev.collectedIds.includes(item.id)) return prev;
        const nextCollected = [...prev.collectedIds, item.id];
        let nextBadges = prev.unlockedBadges;
        if (nextCollected.length >= COLLECTIBLES.length) {
          nextBadges = grantBadge('badge_kolektor', nextBadges);
        }
        return {
          ...prev,
          score: prev.score + item.points,
          collectedIds: nextCollected,
          unlockedBadges: nextBadges,
        };
      });
      showNotice(`+${item.points} Poin · ${item.name}`, item.fact, 'sky');
    },
    [grantBadge, showNotice]
  );

  const handleInteractNpc = useCallback(
    (npc: NPCSpec) => {
      soundEngine.playNpcGreet();
      setActiveNpc(npc);
      setProgress((prev) => ({
        ...prev,
        unlockedBadges: grantBadge('badge_penjelajah', prev.unlockedBadges),
      }));
    },
    [grantBadge]
  );

  const handleCompleteLevel = useCallback(
    (levelNum: number) => {
      const levelSpec = LEVELS.find((l) => l.level === levelNum);
      if (!levelSpec) return;
      soundEngine.playLevelUp();
      setProgress((prev) => {
        if (prev.completedLevels.includes(levelNum)) return prev;
        const nextCompleted = [...prev.completedLevels, levelNum];
        const nextUnlocked = Math.max(prev.unlockedLevel, Math.min(4, levelNum + 1));
        const nextBadges = grantBadge(levelSpec.badgeId, prev.unlockedBadges);
        return {
          ...prev,
          score: prev.score + levelSpec.rewardPoints,
          stars: prev.stars + 3,
          completedLevels: nextCompleted,
          unlockedLevel: nextUnlocked,
          unlockedBadges: nextBadges,
        };
      });
      setActiveNpc(null);
      showNotice(
        `Misi ${levelNum} Selesai! (+${levelSpec.rewardPoints} Poin)`,
        levelSpec.constructionReward,
        'emerald'
      );
    },
    [grantBadge, showNotice]
  );

  const handleWaterHazard = useCallback(() => {
    soundEngine.playWrong();
    setProgress((prev) => {
      const nextLives = Math.max(1, prev.lives - 1);
      return { ...prev, lives: nextLives };
    });
    showNotice(
      'Terjatuh ke Sungai!',
      'Gunakan jembatan kayu untuk menyeberangi sungai. (-1 Nyawa)',
      'rose'
    );
  }, [showNotice]);

  const handleMarkTopicStudied = useCallback(
    (topic: SimpleMachineCategory) => {
      soundEngine.playClick();
      setProgress((prev) => {
        if (prev.studiedTopics.includes(topic)) return prev;
        const nextTopics = [...prev.studiedTopics, topic];
        let nextBadges = prev.unlockedBadges;
        if (nextTopics.length >= 4) {
          nextBadges = grantBadge('badge_pembelajar', nextBadges);
        }
        return {
          ...prev,
          score: prev.score + 50,
          studiedTopics: nextTopics,
          unlockedBadges: nextBadges,
        };
      });
    },
    [grantBadge]
  );

  // Quiz Handlers
  const startQuiz = useCallback(() => {
    soundEngine.playClick();
    setActiveNpc(null);
    setQuizIndex(0);
    setQuizSlots([null, null, null]);
    setShowQuizHints(false);
    setQuizResultState('idle');
    setQuizScore(0);
    setQuizCorrectCount(0);
    setQuizElapsed(0);
    setQuizFinished(false);
    setProgress((prev) => ({
      ...prev,
      lives: prev.lives <= 0 ? prev.maxLives : prev.lives,
    }));
    setMode('quiz');
  }, []);

  const handleQuizToggleBlock = useCallback(
    (partId: LeverPartId) => {
      if (quizResultState !== 'idle' || quizFinished) return;
      soundEngine.playBlockSelect();
      setQuizSlots((prev) => {
        const existingIdx = prev.indexOf(partId);
        const next = [...prev];
        if (existingIdx !== -1) {
          next[existingIdx] = null;
          return next;
        }
        const emptyIdx = next.indexOf(null);
        if (emptyIdx !== -1) {
          next[emptyIdx] = partId;
        }
        return next;
      });
    },
    [quizFinished, quizResultState]
  );

  const handleCheckQuizAnswer = useCallback(() => {
    if (quizResultState !== 'idle' || quizSlots.some((s) => s === null)) return;
    const currentQ = QUIZ_QUESTIONS[quizIndex];
    const isCorrect =
      quizSlots[0] === currentQ.correctOrder[0] &&
      quizSlots[1] === currentQ.correctOrder[1] &&
      quizSlots[2] === currentQ.correctOrder[2];

    if (isCorrect) {
      soundEngine.playCorrect();
      setQuizResultState('correct');
      setQuizScore((s) => s + 100);
      setQuizCorrectCount((c) => c + 1);
      setProgress((prev) => ({
        ...prev,
        score: prev.score + 100,
      }));
    } else {
      soundEngine.playWrong();
      setQuizResultState('wrong');
      setProgress((prev) => ({
        ...prev,
        lives: Math.max(0, prev.lives - 1),
      }));
    }
  }, [quizIndex, quizResultState, quizSlots]);

  const handleNextQuizQuestion = useCallback(() => {
    soundEngine.playClick();
    if (progress.lives <= 0 || quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizFinished(true);
      const earnedStars =
        quizCorrectCount >= 9 ? 3 : quizCorrectCount >= 7 ? 2 : quizCorrectCount >= 4 ? 1 : 0;

      setProgress((prev) => {
        let nextBadges = prev.unlockedBadges;
        if (quizCorrectCount >= 7) {
          nextBadges = grantBadge('badge_master', nextBadges);
        }
        if (quizCorrectCount === 10) {
          nextBadges = grantBadge('badge_sempurna', nextBadges);
        }
        const nextCompleted =
          quizCorrectCount >= 7 && !prev.completedLevels.includes(4)
            ? [...prev.completedLevels, 4]
            : prev.completedLevels;

        return {
          ...prev,
          stars: Math.max(prev.stars, earnedStars + prev.completedLevels.length * 3),
          bestQuizCorrect: Math.max(prev.bestQuizCorrect, quizCorrectCount),
          bestQuizScore: Math.max(prev.bestQuizScore, quizScore),
          completedLevels: nextCompleted,
          unlockedBadges: nextBadges,
        };
      });
      return;
    }

    setQuizIndex((i) => i + 1);
    setQuizSlots([null, null, null]);
    setShowQuizHints(false);
    setQuizResultState('idle');
  }, [grantBadge, progress.lives, quizCorrectCount, quizIndex, quizScore]);

  const handleSaveRunToLeaderboard = useCallback(
    (name: string) => {
      const updated = addLeaderboardEntry({
        playerName: name,
        score: progress.score,
        stars: progress.stars,
        quizScore: Math.max(progress.bestQuizScore, quizScore),
        quizCorrect: Math.max(progress.bestQuizCorrect, quizCorrectCount),
        durationSeconds: progress.elapsedSeconds,
      });
      setLeaderboard(updated);
      showNotice('Peringkat Diperbarui', `Skor ${name} tersimpan di papan peringkat lokal.`, 'emerald');
    },
    [
      progress.bestQuizCorrect,
      progress.bestQuizScore,
      progress.elapsedSeconds,
      progress.score,
      progress.stars,
      quizCorrectCount,
      quizScore,
      showNotice,
    ]
  );

  const handleResetAll = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    setShowGuide(false);
    setMode('explore');
    showNotice('Progres Direset', 'Petualangan dimulai kembali dari Misi 1.', 'amber');
  }, [showNotice]);

  // Overall learning progress percentage
  const overallProgressPct = Math.round(
    ((progress.collectedIds.length / COLLECTIBLES.length) * 45 +
      (progress.studiedTopics.length / 4) * 25 +
      (progress.completedLevels.length / 4) * 30)
  );

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const currentQuestSpec = LEVELS.find((l) => l.level === progress.unlockedLevel) ?? LEVELS[3];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* Isolated Full-Viewport 3D WebGL Canvas */}
      <WorldCanvas3D
        mode={mode}
        collectedIds={progress.collectedIds}
        completedLevels={progress.completedLevels}
        quizToolId={currentQuestion.toolId}
        quizSlots={quizSlots}
        showQuizHints={showQuizHints}
        quizResultState={quizResultState}
        mobileInputRef={mobileInputRef}
        onCollect={handleCollect}
        onNearbyNpcChange={setNearbyNpc}
        onInteractNpc={handleInteractNpc}
        onWaterHazard={handleWaterHazard}
        onQuizBlockClick={handleQuizToggleBlock}
        onJumpAudio={() => soundEngine.playJump()}
      />

      {/* Top Navigation & Compact Status Header (Single Row, Clean Contrast, Guide on Top-Right) */}
      <header className="fixed top-0 inset-x-0 z-20 h-14 px-3 sm:px-5 bg-slate-900/92 border-b border-slate-700/80 flex items-center justify-between gap-3">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => setMode('explore')}
          className="text-left font-display font-bold text-sm sm:text-base text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          Desa Mekanika 3D
        </button>

        {/* Zone 2: Mode Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode('explore');
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              mode === 'explore'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Desa 3D</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode('mpi');
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              mode === 'mpi'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Materi MPI</span>
          </button>

          <button
            type="button"
            onClick={startQuiz}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              mode === 'quiz'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Kuis 3D</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode('leaderboard');
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              mode === 'leaderboard'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Peringkat</span>
          </button>
        </nav>

        {/* Zone 3: Stats + Audio Mute + Top-Right Panduan Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-3 text-xs font-mono-num text-slate-200 mr-1">
            <span className="flex items-center gap-1 text-amber-300">
              <Award className="w-3.5 h-3.5" />
              {progress.score}
            </span>
            <span className="flex items-center gap-1 text-sky-300">
              <Star className="w-3.5 h-3.5 fill-sky-400" />
              {progress.stars}
            </span>
            <span className="flex items-center gap-1 text-rose-400">
              <Heart className="w-3.5 h-3.5 fill-rose-500" />
              {progress.lives}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setProgress((prev) => ({ ...prev, muted: !prev.muted }))
            }
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            aria-label={progress.muted ? 'Nyalakan Suara' : 'Matikan Suara'}
            title={progress.muted ? 'Nyalakan Suara' : 'Matikan Suara'}
          >
            {progress.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowGuide(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Panduan</span>
          </button>
        </div>
      </header>

      {/* Notification Toast */}
      {toast && (
        <div className="fixed top-16 right-4 z-30 max-w-sm bg-slate-900/95 border border-slate-600 rounded-xl p-3.5 shadow-2xl text-slate-100 pointer-events-auto">
          <div
            className={`text-xs font-bold ${
              toast.tone === 'emerald'
                ? 'text-emerald-400'
                : toast.tone === 'rose'
                ? 'text-rose-400'
                : toast.tone === 'sky'
                ? 'text-sky-400'
                : 'text-amber-400'
            }`}
          >
            {toast.title}
          </div>
          <p className="text-xs text-slate-200 mt-1 leading-relaxed">{toast.body}</p>
        </div>
      )}

      {/* Exploration Mode HUD: NPC Proximity Prompt & Collapsible Bottom Quest Dock */}
      {mode === 'explore' && (
        <>
          {/* Nearby NPC Action Banner */}
          {nearbyNpc && !activeNpc && (
            <div className="fixed bottom-44 lg:bottom-24 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
              <button
                type="button"
                onClick={() => handleInteractNpc(nearbyNpc)}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xl flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Bicara dengan {nearbyNpc.name} (Tekan E)</span>
              </button>
            </div>
          )}

          {/* Responsive Touch Controls on Mobile/Tablet */}
          <MobileControls
            mobileInputRef={mobileInputRef}
            nearbyNpc={nearbyNpc}
            dockOpen={dockOpen}
            onInteractNpc={handleInteractNpc}
          />

          {/* Collapsible Bottom Quest & Progress Dock (Zero Viewport Occlusion) */}
          <div className="fixed bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(900px,96vw)] flex flex-col items-center pointer-events-none">
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              className="pointer-events-auto px-3 py-1 rounded-t-lg bg-slate-900/92 border border-b-0 border-slate-700 text-[11px] font-medium text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" /> Sembunyikan Panel
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" /> Tampilkan Misi & Kontrol
                </>
              )}
            </button>

            {dockOpen && (
              <div className="pointer-events-auto w-full bg-slate-900/92 border border-slate-700 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-amber-300 truncate">{currentQuestSpec.title}</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="font-mono-num text-slate-300 shrink-0">
                      Artefak {progress.collectedIds.length}/{COLLECTIBLES.length}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${overallProgressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    Sentuh & seret layar kiri / ketuk tanah untuk jalan · Tombol panah & WASD aktif
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setMpiTopic(
                        currentQuestSpec.targetTopic === 'quiz' ? 'tuas' : currentQuestSpec.targetTopic
                      );
                      setMode('mpi');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    Pelajari Materi
                  </button>
                  <button
                    type="button"
                    onClick={startQuiz}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Kuis Balok 3D
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* 10-Question 3D Word-Block Quiz HUD */}
      {mode === 'quiz' && (
        <QuizWordBlockOverlay
          currentIndex={quizIndex}
          slots={quizSlots}
          showHints={showQuizHints}
          resultState={quizResultState}
          quizScore={quizScore}
          quizCorrectCount={quizCorrectCount}
          lives={progress.lives}
          maxLives={progress.maxLives}
          elapsedSeconds={quizElapsed}
          finished={quizFinished}
          onToggleBlock={handleQuizToggleBlock}
          onResetSlots={() => setQuizSlots([null, null, null])}
          onToggleHints={() => setShowQuizHints((h) => !h)}
          onCheckAnswer={handleCheckQuizAnswer}
          onNextQuestion={handleNextQuizQuestion}
          onRestartQuiz={startQuiz}
          onSaveToLeaderboard={() => {
            handleSaveRunToLeaderboard(progress.playerName);
            setMode('leaderboard');
          }}
          onOpenGuide={() => setShowGuide(true)}
          onExitToExplore={() => setMode('explore')}
        />
      )}

      {/* MPI Interactive Learning Module */}
      {mode === 'mpi' && (
        <LearningMPIModal
          initialTopic={mpiTopic}
          studiedTopics={progress.studiedTopics}
          onMarkStudied={handleMarkTopicStudied}
          onStartQuiz={startQuiz}
          onClose={() => setMode('explore')}
        />
      )}

      {/* Local Leaderboard & Badges */}
      {mode === 'leaderboard' && (
        <LeaderboardModal
          playerName={progress.playerName}
          currentScore={progress.score}
          currentStars={progress.stars}
          bestQuizScore={progress.bestQuizScore}
          bestQuizCorrect={progress.bestQuizCorrect}
          elapsedSeconds={progress.elapsedSeconds}
          unlockedBadges={progress.unlockedBadges}
          entries={leaderboard}
          onUpdatePlayerName={(name) =>
            setProgress((prev) => ({ ...prev, playerName: name }))
          }
          onSaveRun={handleSaveRunToLeaderboard}
          onClose={() => setMode('explore')}
        />
      )}

      {/* NPC Interactive Dialog */}
      {activeNpc && (
        <NPCDialogModal
          npc={activeNpc}
          collectedIds={progress.collectedIds}
          completedLevels={progress.completedLevels}
          onOpenMpi={(topic) => {
            setActiveNpc(null);
            setMpiTopic(topic);
            setMode('mpi');
          }}
          onStartQuiz={startQuiz}
          onCompleteLevel={handleCompleteLevel}
          onClose={() => setActiveNpc(null)}
        />
      )}

      {/* Panduan & Identitas Pembelajaran */}
      {showGuide && (
        <GuideModal
          unlockedLevel={progress.unlockedLevel}
          completedLevels={progress.completedLevels}
          onSelectLevelJump={(lvl) => {
            setShowGuide(false);
            if (lvl === 4) {
              startQuiz();
            } else {
              const targetLvl = LEVELS.find((l) => l.level === lvl);
              if (targetLvl && targetLvl.targetTopic !== 'quiz') {
                setMpiTopic(targetLvl.targetTopic);
                setMode('mpi');
              }
            }
          }}
          onResetProgress={handleResetAll}
          onClose={() => setShowGuide(false)}
        />
      )}
    </div>
  );
}
