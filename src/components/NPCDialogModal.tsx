import React, { useState } from 'react';
import { BookOpen, CheckCircle2, MessageSquare, Play, X } from 'lucide-react';
import { LEVELS } from '../data/learningContent';
import { NPCSpec, SimpleMachineCategory } from '../types/game';

interface NPCDialogModalProps {
  npc: NPCSpec;
  collectedIds: string[];
  completedLevels: number[];
  onOpenMpi: (topic: SimpleMachineCategory) => void;
  onStartQuiz: () => void;
  onCompleteLevel: (levelNumber: number) => void;
  onClose: () => void;
}

export const NPCDialogModal: React.FC<NPCDialogModalProps> = ({
  npc,
  collectedIds,
  completedLevels,
  onOpenMpi,
  onStartQuiz,
  onCompleteLevel,
  onClose,
}) => {
  const [step, setStep] = useState<'greet' | 'mission'>('greet');

  const levelSpec = LEVELS.find((l) => l.level === npc.questLevel);
  const collectedForLevel = levelSpec
    ? levelSpec.requiredCollectibles.filter((id) => collectedIds.includes(id)).length
    : 0;
  const totalForLevel = levelSpec ? levelSpec.requiredCollectibles.length : 0;
  const isLevelCompleted = completedLevels.includes(npc.questLevel);
  const canTurnIn =
    !isLevelCompleted &&
    levelSpec !== undefined &&
    totalForLevel > 0 &&
    collectedForLevel >= totalForLevel;

  return (
    <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-3 sm:p-6 bg-slate-950/65">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: npc.accentColor }}
            >
              {npc.name.split(' ')[0].slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{npc.name}</h3>
              <p className="text-xs text-slate-400">
                {npc.role} · {npc.locationLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Tutup Dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {step === 'greet' ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-amber-300">"{npc.greeting}"</p>
              <p className="text-sm text-slate-200 leading-relaxed">{npc.story}</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-200 leading-relaxed">{npc.learningPrompt}</p>
              {levelSpec && totalForLevel > 0 && (
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">{levelSpec.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Artefak terkumpul: {collectedForLevel}/{totalForLevel}
                    </div>
                  </div>
                  {isLevelCompleted ? (
                    <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Selesai
                    </span>
                  ) : (
                    <span className="text-xs font-mono-num text-amber-300">+{levelSpec.rewardPoints} Poin</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {step === 'greet' && (
              <button
                type="button"
                onClick={() => setStep('mission')}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Tanya Tugas & Penjelasan
              </button>
            )}

            {canTurnIn && (
              <button
                type="button"
                onClick={() => onCompleteLevel(npc.questLevel)}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Selesaikan Misi {npc.questLevel} (+{levelSpec?.rewardPoints} Poin)
              </button>
            )}

            {npc.actionType === 'open_mpi' && npc.targetTopic && (
              <button
                type="button"
                onClick={() => onOpenMpi(npc.targetTopic!)}
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                Buka Materi MPI 3D
              </button>
            )}

            {npc.actionType === 'open_quiz' && (
              <button
                type="button"
                onClick={onStartQuiz}
                className="px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Mulai Kuis 10 Soal Balok 3D
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="ml-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
