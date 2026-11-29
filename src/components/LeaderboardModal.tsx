import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, Medal, Save, Trophy, X } from 'lucide-react';
import { BADGES } from '../data/learningContent';
import { LeaderboardEntry } from '../types/game';

interface LeaderboardModalProps {
  playerName: string;
  currentScore: number;
  currentStars: number;
  bestQuizScore: number;
  bestQuizCorrect: number;
  elapsedSeconds: number;
  unlockedBadges: string[];
  entries: LeaderboardEntry[];
  onUpdatePlayerName: (name: string) => void;
  onSaveRun: (name: string) => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  playerName,
  currentScore,
  currentStars,
  bestQuizScore,
  bestQuizCorrect,
  elapsedSeconds,
  unlockedBadges,
  entries,
  onUpdatePlayerName,
  onSaveRun,
  onClose,
}) => {
  const [nameInput, setNameInput] = useState(playerName);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'Insinyur Muda';
    onUpdatePlayerName(cleaned);
    onSaveRun(cleaned);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80">
      <div className="w-full max-w-4xl max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold">Peringkat Lokal & Koleksi Lencana</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Tutup Peringkat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Save Run + Local Leaderboard Table */}
          <div className="lg:col-span-7 space-y-4">
            <form
              onSubmit={handleSave}
              className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Simpan Skor Kamu ke Peringkat Lokal</span>
                <span className="font-mono-num text-amber-300">
                  Skor: {currentScore} · Bintang: {currentStars}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={28}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Nama siswa / pemain..."
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan
                </button>
              </div>
              {savedNotice && (
                <p className="text-xs text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Skor berhasil disimpan ke peringkat lokal perangkat!
                </p>
              )}
              <div className="text-[11px] text-slate-400 font-mono-num">
                Rekor Kuis Terbaik: {bestQuizCorrect}/10 benar ({bestQuizScore} poin) · Waktu bermain: {Math.floor(elapsedSeconds / 60)}m {elapsedSeconds % 60}d
              </div>
            </form>

            <div className="border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">#</th>
                    <th className="py-2.5 px-3 font-semibold">Nama Pemain</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Kuis</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Bintang</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Total Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900">
                  {entries.map((entry, idx) => (
                    <tr key={entry.id} className="hover:bg-slate-800/50">
                      <td className="py-2.5 px-3 font-mono-num font-bold text-amber-400">{idx + 1}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-white">{entry.playerName}</div>
                        <div className="text-[10px] text-slate-400">{entry.dateISO}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-emerald-300">
                        {entry.quizCorrect}/10
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-sky-300">
                        {entry.stars}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-bold text-white">
                        {entry.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Achievements & Badges */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Medal className="w-4 h-4 text-amber-400" />
                <span>Lencana & Pencapaian</span>
              </div>
              <span className="text-xs font-mono-num text-slate-400">
                {unlockedBadges.length}/{BADGES.length}
              </span>
            </div>

            <div className="space-y-2">
              {BADGES.map((badge) => {
                const unlocked = unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3 rounded-xl border flex items-start gap-3 ${
                      unlocked
                        ? 'bg-slate-800/80 border-amber-500/50'
                        : 'bg-slate-950/60 border-slate-800 opacity-65'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        unlocked ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {unlocked ? <Award className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">
                        {badge.title} <span className="text-[10px] font-normal text-slate-400">· {badge.category}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{badge.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
