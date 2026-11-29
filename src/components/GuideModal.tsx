import React from 'react';
import { BookOpen, CheckCircle2, Compass, Keyboard, Lock, RotateCcw, Unlock, X } from 'lucide-react';
import { LEARNING_IDENTITY, LEVELS } from '../data/learningContent';

interface GuideModalProps {
  unlockedLevel: number;
  completedLevels: number[];
  onSelectLevelJump: (level: number) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({
  unlockedLevel,
  completedLevels,
  onSelectLevelJump,
  onResetProgress,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80">
      <div className="w-full max-w-3xl max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold">Panduan Bermain & Identitas Pembelajaran</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Tutup Panduan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5 text-sm">
          {/* Identitas Pembelajaran */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-amber-300">Identitas Pembelajaran</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-800/70 border border-slate-700 rounded-xl p-3.5 text-xs">
              <div>
                <span className="text-slate-400">Mata Pelajaran:</span>{' '}
                <strong className="text-white">{LEARNING_IDENTITY.mataPelajaran}</strong>
              </div>
              <div>
                <span className="text-slate-400">Materi:</span>{' '}
                <strong className="text-white">{LEARNING_IDENTITY.materi}</strong>
              </div>
              <div>
                <span className="text-slate-400">Jenjang / Kelas:</span>{' '}
                <strong className="text-white">{LEARNING_IDENTITY.jenjang} · {LEARNING_IDENTITY.kelas}</strong>
              </div>
              <div>
                <span className="text-slate-400">Kurikulum:</span>{' '}
                <strong className="text-white">{LEARNING_IDENTITY.kurikulum}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400">Target Pengguna:</span>{' '}
                <strong className="text-white">{LEARNING_IDENTITY.targetPengguna}</strong>
              </div>
            </div>
          </section>

          {/* Controls */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                <Compass className="w-4 h-4" />
                <span>Kontrol Eksplorasi Dunia 3D</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5">
                <li><strong>W / A / S / D</strong> atau <strong>Tombol Panah</strong>: Berjalan di Desa</li>
                <li><strong>Shift</strong>: Berlari lebih cepat · <strong>Spasi</strong>: Melompat</li>
                <li><strong>Seret Layar / Mouse</strong>: Putar kamera Third-Person</li>
                <li><strong>Tombol E</strong>: Bicara dengan NPC di dekat karakter</li>
                <li><strong>Layar Sentuh (HP/Tablet)</strong>: Gunakan Pad Arah & Tombol di layar</li>
              </ul>
            </div>

            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <Keyboard className="w-4 h-4" />
                <span>Cara Main Kuis Balok Kata 3D</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5">
                <li><strong>Klik Balok 3D</strong> di meja kerja atau tekan angka <strong>1, 2, 3</strong></li>
                <li>Susun balok ke <strong>Rak Jawaban (Posisi 1 → 2 → 3)</strong> sesuai gambar alat</li>
                <li>Tekan <strong>Periksa Jawaban</strong> atau <strong>Enter</strong> untuk cek & lihat pembahasan</li>
                <li>Klik <strong>Petunjuk</strong> untuk memunculkan label jenis tuas di atas balok 3D</li>
              </ul>
            </div>
          </section>

          {/* Rumus Cepat Jenis Tuas */}
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-amber-300">Ringkasan Cepat 3 Jenis Tuas (Pengungkit)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-slate-800/70 border border-amber-500/40 rounded-xl p-3">
                <div className="font-bold text-amber-300">Tuas Jenis 1</div>
                <div className="text-white font-semibold mt-0.5">Titik Tumpu (T) di Tengah</div>
                <p className="text-slate-300 mt-1">Contoh: Gunting, Linggis, Jungkat-jungkit, Tang.</p>
              </div>
              <div className="bg-slate-800/70 border border-emerald-500/40 rounded-xl p-3">
                <div className="font-bold text-emerald-300">Tuas Jenis 2</div>
                <div className="text-white font-semibold mt-0.5">Beban (B) di Tengah</div>
                <p className="text-slate-300 mt-1">Contoh: Gerobak Sorong, Pemecah Kemiri, Pembuka Botol.</p>
              </div>
              <div className="bg-slate-800/70 border border-sky-500/40 rounded-xl p-3">
                <div className="font-bold text-sky-300">Tuas Jenis 3</div>
                <div className="text-white font-semibold mt-0.5">Kuasa (K) di Tengah</div>
                <p className="text-slate-300 mt-1">Contoh: Pinset, Sekop Pasir, Stapler, Sapu.</p>
              </div>
            </div>
          </section>

          {/* Level Unlock Map */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-amber-300">Peta Misi & Pembukaan Level</h3>
              <button
                type="button"
                onClick={onResetProgress}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Progres
              </button>
            </div>
            <div className="space-y-2">
              {LEVELS.map((lvl) => {
                const isDone = completedLevels.includes(lvl.level);
                const isUnlocked = lvl.level <= unlockedLevel;
                return (
                  <div
                    key={lvl.level}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-xs ${
                      isDone
                        ? 'bg-emerald-950/50 border-emerald-500/50'
                        : isUnlocked
                        ? 'bg-slate-800/80 border-slate-600'
                        : 'bg-slate-900 border-slate-800 opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isUnlocked ? (
                        <Unlock className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{lvl.title}</div>
                        <div className="text-slate-400 truncate">{lvl.subtitle}</div>
                      </div>
                    </div>
                    {isUnlocked && (
                      <button
                        type="button"
                        onClick={() => onSelectLevelJump(lvl.level)}
                        className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold shrink-0 cursor-pointer"
                      >
                        Buka
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
