import React, { useEffect } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  Heart,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
} from 'lucide-react';
import { LEVER_BLOCKS, QUIZ_QUESTIONS } from '../data/learningContent';
import { LeverPartId } from '../types/game';
import { ToolIllustration } from './ToolIllustration';

interface QuizWordBlockOverlayProps {
  currentIndex: number;
  slots: Array<LeverPartId | null>;
  showHints: boolean;
  resultState: 'idle' | 'correct' | 'wrong';
  quizScore: number;
  quizCorrectCount: number;
  lives: number;
  maxLives: number;
  elapsedSeconds: number;
  finished: boolean;
  onToggleBlock: (partId: LeverPartId) => void;
  onResetSlots: () => void;
  onToggleHints: () => void;
  onCheckAnswer: () => void;
  onNextQuestion: () => void;
  onRestartQuiz: () => void;
  onSaveToLeaderboard: () => void;
  onOpenGuide: () => void;
  onExitToExplore: () => void;
}

export const QuizWordBlockOverlay: React.FC<QuizWordBlockOverlayProps> = ({
  currentIndex,
  slots,
  showHints,
  resultState,
  quizScore,
  quizCorrectCount,
  lives,
  maxLives,
  elapsedSeconds,
  finished,
  onToggleBlock,
  onResetSlots,
  onToggleHints,
  onCheckAnswer,
  onNextQuestion,
  onRestartQuiz,
  onSaveToLeaderboard,
  onOpenGuide,
  onExitToExplore,
}) => {
  const question = QUIZ_QUESTIONS[currentIndex];
  const allFilled = slots.every((s) => s !== null);

  // Keyboard shortcuts: 1-3 to select blocks, Backspace to clear, Enter to check or advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (finished) return;

      if (e.key === '1') {
        e.preventDefault();
        if (resultState === 'idle') onToggleBlock('tumpu');
      } else if (e.key === '2') {
        e.preventDefault();
        if (resultState === 'idle') onToggleBlock('kuasa');
      } else if (e.key === '3') {
        e.preventDefault();
        if (resultState === 'idle') onToggleBlock('beban');
      } else if (e.key === 'Backspace') {
        if (resultState === 'idle') {
          e.preventDefault();
          onResetSlots();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (resultState === 'idle' && allFilled) {
          onCheckAnswer();
        } else if (resultState !== 'idle') {
          onNextQuestion();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [allFilled, finished, onCheckAnswer, onNextQuestion, onResetSlots, onToggleBlock, resultState]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (finished || lives <= 0) {
    const passed = quizCorrectCount >= 7 && lives > 0;
    const stars = quizCorrectCount >= 9 ? 3 : quizCorrectCount >= 7 ? 2 : quizCorrectCount >= 4 ? 1 : 0;

    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/75 pointer-events-auto">
        <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-amber-400">
                {lives <= 0 ? 'Nyawa Habis' : 'Kuis Selesai'} · Kuis Balok Kata Tuas 3D
              </p>
              <h2 className="text-2xl font-bold mt-1">
                {lives <= 0
                  ? 'Kesempatan Habis, Coba Lagi!'
                  : passed
                  ? 'Selamat! Kamu Menguasai Prinsip Tuas'
                  : 'Bagus! Terus Berlatih Urutan Tuas'}
              </h2>
            </div>
            <Award className={`w-9 h-9 shrink-0 ${passed ? 'text-amber-400' : 'text-slate-400'}`} />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3">
              <div className="text-xs text-slate-400">Jawaban Benar</div>
              <div className="text-2xl font-bold font-mono-num text-emerald-400 mt-1">
                {quizCorrectCount}/{QUIZ_QUESTIONS.length}
              </div>
            </div>
            <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3">
              <div className="text-xs text-slate-400">Skor Kuis</div>
              <div className="text-2xl font-bold font-mono-num text-amber-400 mt-1">{quizScore}</div>
            </div>
            <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3">
              <div className="text-xs text-slate-400">Bintang</div>
              <div className="text-2xl font-bold font-mono-num text-sky-400 mt-1">{stars}/3</div>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            Ingat kunci utama Tuas: <strong className="text-amber-300">Jenis 1</strong> (Titik Tumpu di tengah),{' '}
            <strong className="text-emerald-300">Jenis 2</strong> (Beban di tengah), dan{' '}
            <strong className="text-sky-300">Jenis 3</strong> (Kuasa di tengah).
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={onSaveToLeaderboard}
              className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Simpan ke Peringkat Lokal
            </button>
            <button
              onClick={onRestartQuiz}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-medium text-sm transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Ulangi Kuis
            </button>
            <button
              onClick={onExitToExplore}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Kembali ke Desa 3D
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-2 sm:p-4 pt-15 sm:pt-18">
      {/* Top Quiz Header + Tool Diagram Card (Compact on mobile so 3D Workbench & Blocks below remain clear!) */}
      <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-3 pointer-events-auto">
        {/* Left: Question & Tool Illustration */}
        <div className="md:col-span-7 bg-slate-900/92 border border-slate-700/90 rounded-2xl p-2.5 sm:p-4 text-slate-100 shadow-xl">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="text-[11px] sm:text-xs font-medium text-amber-300 font-mono-num">
              Soal {currentIndex + 1}/{QUIZ_QUESTIONS.length} · Urutan Titik Tuas
            </div>
            <div className="flex items-center gap-2.5 text-[11px] sm:text-xs font-mono-num text-slate-300">
              <span className="flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-sky-400" />
                {formatTime(elapsedSeconds)}
              </span>
              <span className="flex items-center gap-1 text-rose-400">
                <Heart className="w-3.5 h-3.5 fill-rose-500" />
                {lives}/{maxLives}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${((currentIndex + (resultState !== 'idle' ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%` }}
            />
          </div>

          <div className="flex flex-row gap-2.5 sm:gap-3 items-center">
            <div className="w-36 sm:w-56 shrink-0 rounded-xl overflow-hidden border border-slate-700">
              <ToolIllustration
                toolId={question.toolId}
                showAnswerMarkers={resultState !== 'idle'}
                correctOrder={question.correctOrder}
              />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <h2 className="text-sm sm:text-lg font-bold text-white leading-snug">
                {question.toolName}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 leading-snug">
                Susun balok 3D (1 → 2 → 3) sesuai gambar:
              </p>
              <ol className="hidden sm:block text-[11px] text-slate-300 space-y-0.5 pl-4 list-decimal">
                <li>{question.positionDescriptions[0]}</li>
                <li>{question.positionDescriptions[1]}</li>
                <li>{question.positionDescriptions[2]}</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Right: Rack Mirror, Controls & Explanation Feedback */}
        <div className="md:col-span-5 bg-slate-900/92 border border-slate-700/90 rounded-2xl p-2.5 sm:p-4 text-slate-100 shadow-xl flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-200">Rak Jawaban (Posisi 1 · 2 · 3)</span>
              <span className="text-[11px] sm:text-xs font-mono-num text-amber-400">Skor: {quizScore}</span>
            </div>

            {/* 3 Answer Slots */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {[0, 1, 2].map((slotIdx) => {
                const partId = slots[slotIdx];
                const spec = LEVER_BLOCKS.find((b) => b.id === partId);
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={resultState !== 'idle' || !partId}
                    onClick={() => partId && onToggleBlock(partId)}
                    className={`h-10 sm:h-12 rounded-xl border text-[11px] sm:text-xs font-bold px-1.5 transition-colors flex flex-col items-center justify-center cursor-pointer disabled:cursor-default ${
                      spec
                        ? 'border-amber-400/70 text-white'
                        : 'border-dashed border-slate-600 bg-slate-800/70 text-slate-400'
                    }`}
                    style={spec ? { backgroundColor: spec.colorHex } : undefined}
                  >
                    <span className="text-[9px] sm:text-[10px] opacity-80">Posisi {slotIdx + 1}</span>
                    <span className="truncate max-w-full">{spec ? spec.shortLabel : 'Kosong'}</span>
                  </button>
                );
              })}
            </div>

            {/* Word Block Quick Buttons (hidden on very small phones where 3D blocks are right below, or shown cleanly on sm+) */}
            <div className="mt-2 hidden sm:block">
              <div className="text-[11px] text-slate-400 mb-1.5">
                Klik balok di meja 3D atau tekan tombol angka 1–3:
              </div>
              <div className="grid grid-cols-3 gap-2">
                {LEVER_BLOCKS.map((b) => {
                  const placed = slots.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      disabled={resultState !== 'idle'}
                      onClick={() => onToggleBlock(b.id)}
                      className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                        placed
                          ? 'bg-slate-800 border-slate-600 text-slate-400'
                          : 'bg-slate-800 hover:bg-slate-700 border-slate-500 text-white'
                      }`}
                    >
                      <span className="font-mono-num text-amber-300 mr-1">[{b.keyNumber}]</span>
                      {b.shortLabel.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Hint or Feedback Explanation Box */}
          {resultState !== 'idle' ? (
            <div
              className={`rounded-xl p-2.5 border text-xs space-y-1 ${
                resultState === 'correct'
                  ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-100'
                  : 'bg-rose-950/90 border-rose-500/60 text-rose-100'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold">
                {resultState === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Benar! +100 Poin · Tuas Jenis {question.leverClass}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Kurang Tepat · Tuas Jenis {question.leverClass}</span>
                  </>
                )}
              </div>
              <p className="text-[11px] leading-relaxed opacity-95">{question.explanation}</p>
            </div>
          ) : showHints ? (
            <div className="rounded-xl p-2.5 border border-amber-500/50 bg-amber-950/80 text-amber-100 text-[11px] leading-relaxed">
              <strong className="text-amber-300">Petunjuk 3D Aktif:</strong> {question.middleRoleNote} (Lihat label jenis tuas di atas balok 3D!)
            </div>
          ) : null}

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {resultState === 'idle' ? (
              <>
                <button
                  type="button"
                  onClick={onToggleHints}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    showHints
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Petunjuk
                </button>
                <button
                  type="button"
                  onClick={onResetSlots}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Kosongkan
                </button>
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs font-medium cursor-pointer flex items-center gap-1 whitespace-nowrap"
                  title="Buka Panduan"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Panduan
                </button>
                <button
                  type="button"
                  disabled={!allFilled}
                  onClick={onCheckAnswer}
                  className="flex-1 min-w-[130px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Periksa Jawaban (Enter)
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onNextQuestion}
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{currentIndex + 1 < QUIZ_QUESTIONS.length ? 'Soal Berikutnya (Enter)' : 'Lihat Hasil Akhir (Enter)'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom subtle hint bar so center 3D workbench & blocks remain open */}
      <div className="mx-auto pointer-events-auto bg-slate-900/85 border border-slate-700 rounded-xl px-3.5 py-1.5 text-[11px] text-slate-200 flex items-center gap-3">
        <span>Klik langsung balok kata 3D di meja kerja atau tekan <strong className="text-amber-300">1</strong>, <strong className="text-sky-300">2</strong>, <strong className="text-emerald-300">3</strong></span>
        <span aria-hidden="true">·</span>
        <span>Tekan <strong className="text-white">Enter</strong> untuk Periksa Jawaban</span>
      </div>
    </div>
  );
};
