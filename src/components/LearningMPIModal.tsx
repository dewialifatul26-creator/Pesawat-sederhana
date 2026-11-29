import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Play, RotateCcw, Sliders, X } from 'lucide-react';
import { LEARNING_CONCEPTS, LEARNING_IDENTITY } from '../data/learningContent';
import { SimpleMachineCategory } from '../types/game';
import { ToolIllustration } from './ToolIllustration';

interface LearningMPIModalProps {
  initialTopic: SimpleMachineCategory;
  studiedTopics: SimpleMachineCategory[];
  onMarkStudied: (topic: SimpleMachineCategory) => void;
  onStartQuiz: () => void;
  onClose: () => void;
}

export const LearningMPIModal: React.FC<LearningMPIModalProps> = ({
  initialTopic,
  studiedTopics,
  onMarkStudied,
  onStartQuiz,
  onClose,
}) => {
  const [activeTopic, setActiveTopic] = useState<SimpleMachineCategory>(initialTopic);

  // Interactive Simulation States
  const [loadWeightN, setLoadWeightN] = useState<number>(120); // Beban W (Newton)
  const [effortArmM, setEffortArmM] = useState<number>(2.4); // Lengan Kuasa lk (m)
  const [loadArmM, setLoadArmM] = useState<number>(0.8); // Lengan Beban lb (m)
  const [pulleyType, setPulleyType] = useState<'tetap' | 'bebas' | 'majemuk'>('bebas');
  const [pulleyLiftPct, setPulleyLiftPct] = useState<number>(35);
  const [rampLengthM, setRampLengthM] = useState<number>(4.0);
  const [rampHeightM, setRampHeightM] = useState<number>(1.0);
  const [wheelR, setWheelR] = useState<number>(30); // cm
  const [axleR, setAxleR] = useState<number>(6); // cm

  // Mini interactive check inside MPI
  const [practiceAnswer, setPracticeAnswer] = useState<number | null>(null);

  const concept = LEARNING_CONCEPTS.find((c) => c.category === activeTopic) ?? LEARNING_CONCEPTS[0];

  const handleSelectTab = (cat: SimpleMachineCategory) => {
    setActiveTopic(cat);
    setPracticeAnswer(null);
    onMarkStudied(cat);
  };

  // Calculations
  const tuasKM = Number((effortArmM / loadArmM).toFixed(2));
  const tuasForce = Number((loadWeightN / tuasKM).toFixed(1));

  const pulleyKM = pulleyType === 'tetap' ? 1 : pulleyType === 'bebas' ? 2 : 4;
  const pulleyForce = Number((loadWeightN / pulleyKM).toFixed(1));

  const rampKM = Number((rampLengthM / rampHeightM).toFixed(2));
  const rampForce = Number((loadWeightN / rampKM).toFixed(1));

  const wheelKM = Number((wheelR / axleR).toFixed(2));
  const wheelForce = Number((loadWeightN / wheelKM).toFixed(1));

  const renderInteractiveSimulator = () => {
    if (activeTopic === 'tuas') {
      const tiltDeg = Math.max(-16, Math.min(16, (tuasKM - 1.5) * -8));
      const fulcrumX = 110 + (loadArmM / (loadArmM + effortArmM)) * 180;
      return (
        <div className="space-y-4">
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="font-semibold text-amber-300">Simulasi Interaktif Tuas (Pengungkit)</span>
              <span className="font-mono-num">KM = lk / lb = {tuasKM}×</span>
            </div>
            <svg viewBox="0 0 400 175" className="w-full h-44 select-none">
              <line x1="20" y1="150" x2="380" y2="150" stroke="#475569" strokeWidth="3" />
              {/* Fulcrum */}
              <polygon
                points={`${fulcrumX},110 ${fulcrumX - 20},150 ${fulcrumX + 20},150`}
                fill="#d97706"
                stroke="#fef3c7"
                strokeWidth="2"
              />
              <text x={fulcrumX} y="167" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700">
                Titik Tumpu (T)
              </text>
              {/* Beam */}
              <g transform={`rotate(${tiltDeg}, ${fulcrumX}, 110)`}>
                <rect x="45" y="102" width="310" height="10" rx="4" fill="#b45309" stroke="#fde68a" strokeWidth="1.5" />
                {/* Beban W */}
                <rect x="55" y="64" width="38" height="38" rx="4" fill="#059669" stroke="#a7f3d0" strokeWidth="2" />
                <text x="74" y="87" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  {loadWeightN}N
                </text>
                {/* Kuasa F */}
                <path d="M 335 54 L 335 94" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                <polygon points="335,100 328,87 342,87" fill="#38bdf8" />
                <text x="335" y="45" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">
                  F = {tuasForce}N
                </text>
              </g>
              {/* Arm dimension labels */}
              <text x={(74 + fulcrumX) / 2} y="138" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="600">
                lb = {loadArmM.toFixed(1)}m
              </text>
              <text x={(fulcrumX + 335) / 2} y="138" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="600">
                lk = {effortArmM.toFixed(1)}m
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-800/70 border border-slate-700 rounded-xl p-3">
            <label className="block text-xs space-y-1">
              <div className="flex justify-between text-slate-200">
                <span>Beban (W)</span>
                <span className="font-mono-num text-emerald-300">{loadWeightN} N</span>
              </div>
              <input
                type="range"
                min={60}
                max={300}
                step={20}
                value={loadWeightN}
                onChange={(e) => setLoadWeightN(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </label>
            <label className="block text-xs space-y-1">
              <div className="flex justify-between text-slate-200">
                <span>Lengan Kuasa (lk)</span>
                <span className="font-mono-num text-sky-300">{effortArmM.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={3.6}
                step={0.2}
                value={effortArmM}
                onChange={(e) => setEffortArmM(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </label>
            <label className="block text-xs space-y-1">
              <div className="flex justify-between text-slate-200">
                <span>Lengan Beban (lb)</span>
                <span className="font-mono-num text-amber-300">{loadArmM.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.0}
                step={0.2}
                value={loadArmM}
                onChange={(e) => setLoadArmM(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
          </div>
        </div>
      );
    }

    if (activeTopic === 'katrol') {
      const boxY = 128 - (pulleyLiftPct / 100) * 52;
      return (
        <div className="space-y-4">
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="font-semibold text-sky-300">Simulasi Interaktif Katrol Konstruksi</span>
              <span className="font-mono-num">KM = {pulleyKM} · Gaya Kuasa = {pulleyForce} N</span>
            </div>
            <svg viewBox="0 0 400 175" className="w-full h-44 select-none">
              <rect x="40" y="14" width="320" height="10" rx="3" fill="#78350f" />
              {/* Top fixed pulley */}
              <line x1="175" y1="24" x2="175" y2="44" stroke="#94a3b8" strokeWidth="4" />
              <circle cx="175" cy="52" r="18" fill="#475569" stroke="#e2e8f0" strokeWidth="3" />
              <circle cx="175" cy="52" r="5" fill="#f59e0b" />

              {pulleyType === 'tetap' ? (
                <>
                  <line x1="157" y1="52" x2="157" y2={boxY} stroke="#fbbf24" strokeWidth="3" />
                  <line x1="193" y1="52" x2="193" y2="140" stroke="#38bdf8" strokeWidth="3" />
                  <polygon points="193,146 187,135 199,135" fill="#38bdf8" />
                </>
              ) : (
                <>
                  {/* Movable pulley attached above load */}
                  <circle cx="155" cy={boxY - 22} r="15" fill="#0284c7" stroke="#bae6fd" strokeWidth="2.5" />
                  <line x1="140" y1="24" x2="140" y2={boxY - 22} stroke="#fbbf24" strokeWidth="3" />
                  <line x1="170" y1="52" x2="170" y2={boxY - 22} stroke="#fbbf24" strokeWidth="3" />
                  {pulleyType === 'majemuk' && (
                    <>
                      <line x1="205" y1="24" x2="205" y2={boxY - 22} stroke="#fbbf24" strokeWidth="2.5" />
                      <line x1="220" y1="52" x2="220" y2={boxY - 22} stroke="#fbbf24" strokeWidth="2.5" />
                    </>
                  )}
                  <line x1="193" y1="52" x2="255" y2="132" stroke="#38bdf8" strokeWidth="3" />
                  <polygon points="258,136 247,132 256,123" fill="#38bdf8" />
                </>
              )}
              <rect x="135" y={boxY} width="44" height="32" rx="4" fill="#059669" stroke="#a7f3d0" strokeWidth="2" />
              <text x="157" y={boxY + 20} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                {loadWeightN}N
              </text>
              <text x="275" y="145" fill="#7dd3fc" fontSize="12" fontWeight="700">
                Tarik F = {pulleyForce} N
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-800/70 border border-slate-700 rounded-xl p-3">
            <div className="space-y-1.5">
              <span className="text-xs text-slate-300 block">Pilih Jenis Katrol:</span>
              <div className="flex gap-1.5">
                {(['tetap', 'bebas', 'majemuk'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPulleyType(pt)}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      pulleyType === pt
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>
            <label className="block text-xs space-y-1">
              <div className="flex justify-between text-slate-200">
                <span>Posisi Angkat Tali</span>
                <span className="font-mono-num text-amber-300">{pulleyLiftPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={pulleyLiftPct}
                onChange={(e) => setPulleyLiftPct(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </label>
          </div>
        </div>
      );
    }

    if (activeTopic === 'bidang_miring') {
      const rampWidthPx = 110 + (rampLengthM / 6) * 190;
      const rampHeightPx = 35 + (rampHeightM / 2) * 70;
      const startX = 60;
      const baseY = 148;
      return (
        <div className="space-y-4">
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4">
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="font-semibold text-emerald-300">Simulasi Interaktif Bidang Miring</span>
              <span className="font-mono-num">KM = s / h = {rampKM}× · F = {rampForce} N</span>
            </div>
            <svg viewBox="0 0 400 175" className="w-full h-44 select-none">
              <line x1="20" y1={baseY} x2="380" y2={baseY} stroke="#475569" strokeWidth="3" />
              <polygon
                points={`${startX},${baseY} ${startX + rampWidthPx},${baseY} ${startX + rampWidthPx},${baseY - rampHeightPx}`}
                fill="#78350f"
                stroke="#fbbf24"
                strokeWidth="2.5"
              />
              {/* Crate on ramp */}
              <g transform={`translate(${startX + rampWidthPx * 0.45}, ${baseY - rampHeightPx * 0.45 - 16}) rotate(${-Math.atan2(rampHeightPx, rampWidthPx) * (180 / Math.PI)})`}>
                <rect x="-18" y="-18" width="36" height="32" rx="4" fill="#059669" stroke="#a7f3d0" strokeWidth="2" />
                <text x="0" y="2" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">
                  {loadWeightN}N
                </text>
              </g>
              <text x={startX + rampWidthPx / 2} y={baseY - rampHeightPx / 2 - 28} textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">
                Panjang s = {rampLengthM.toFixed(1)} m
              </text>
              <text x={startX + rampWidthPx + 34} y={baseY - rampHeightPx / 2} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">
                h = {rampHeightM.toFixed(1)} m
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-800/70 border border-slate-700 rounded-xl p-3">
            <label className="block text-xs space-y-1">
              <div className="flex justify-between text-slate-200">
                <span>Panjang Papan (s)</span>
                <span className="font-mono-num text-amber-300">{rampLengthM.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={2.0}
                max={6.0}
                step={0.5}
                value={rampLengthM}
                onChange={(e) => setRampLengthM(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
            <label className="block text-xs space-y-1">
              <div className="flex justify-between text-slate-200">
                <span>Tinggi Tujuan (h)</span>
                <span className="font-mono-num text-sky-300">{rampHeightM.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.25}
                value={rampHeightM}
                onChange={(e) => setRampHeightM(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </label>
          </div>
        </div>
      );
    }

    // Roda Berporos
    return (
      <div className="space-y-4">
        <div className="bg-slate-950 rounded-xl border border-slate-800 p-4">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
            <span className="font-semibold text-violet-300">Simulasi Interaktif Roda Berporos</span>
            <span className="font-mono-num">KM = R / r = {wheelKM}× · F = {wheelForce} N</span>
          </div>
          <svg viewBox="0 0 400 175" className="w-full h-44 select-none">
            <circle cx="170" cy="88" r={22 + wheelR * 1.1} fill="none" stroke="#8b5cf6" strokeWidth="8" />
            <circle cx="170" cy="88" r={8 + axleR * 1.2} fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
            <line x1="170" y1={88 - (22 + wheelR * 1.1)} x2="170" y2={88 + (22 + wheelR * 1.1)} stroke="#cbd5e1" strokeWidth="2.5" />
            <line x1={170 - (22 + wheelR * 1.1)} y1="88" x2={170 + (22 + wheelR * 1.1)} y2="88" stroke="#cbd5e1" strokeWidth="2.5" />
            <text x="305" y="70" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontWeight="700">
              Roda R = {wheelR} cm
            </text>
            <text x="305" y="92" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="700">
              Poros r = {axleR} cm
            </text>
            <text x="305" y="116" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">
              Gaya Putar = {wheelForce} N
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-800/70 border border-slate-700 rounded-xl p-3">
          <label className="block text-xs space-y-1">
            <div className="flex justify-between text-slate-200">
              <span>Jari-Jari Roda (R)</span>
              <span className="font-mono-num text-violet-300">{wheelR} cm</span>
            </div>
            <input
              type="range"
              min={15}
              max={45}
              step={5}
              value={wheelR}
              onChange={(e) => setWheelR(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </label>
          <label className="block text-xs space-y-1">
            <div className="flex justify-between text-slate-200">
              <span>Jari-Jari Poros (r)</span>
              <span className="font-mono-num text-amber-300">{axleR} cm</span>
            </div>
            <input
              type="range"
              min={3}
              max={12}
              step={1}
              value={axleR}
              onChange={(e) => setAxleR(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </label>
        </div>
      </div>
    );
  };

  const quickQuizByTopic: Record<
    SimpleMachineCategory,
    { q: string; options: string[]; correctIdx: number; feedback: string }
  > = {
    tuas: {
      q: 'Sebuah batu seberat 200 N diungkit menggunakan linggis dengan lengan beban 0,5 m dan lengan kuasa 2 m. Berapakah Keuntungan Mekanisnya?',
      options: ['KM = 2', 'KM = 4', 'KM = 0,25'],
      correctIdx: 1,
      feedback: 'Benar! KM = lk / lb = 2 / 0,5 = 4, sehingga gaya angkat hanya 50 N.',
    },
    katrol: {
      q: 'Tukang rumah ingin mengangkat genteng dengan gaya paling ringan menggunakan satu jenis katrol. Katrol manakah yang dipilih?',
      options: ['Katrol Tetap (KM = 1)', 'Katrol Majemuk 4 Tali (KM = 4)', 'Katrol Tanpa Tali'],
      correctIdx: 1,
      feedback: 'Benar! Katrol majemuk dengan 4 tali penopang membagi berat beban menjadi seperempatnya.',
    },
    bidang_miring: {
      q: 'Agar gaya dorong gerobak batu bata ke lantai setinggi 1 m menjadi setengah kali berat beban, berapa panjang papan miring yang diperlukan?',
      options: ['1 meter', '2 meter', '0,5 meter'],
      correctIdx: 1,
      feedback: 'Benar! Karena KM = s / h = 2, maka s = 2 × 1 m = 2 meter.',
    },
    roda_berporos: {
      q: 'Jika jari-jari engkol roda sumur 30 cm dan jari-jari poros penggulung tali 5 cm, berapa Keuntungan Mekanisnya?',
      options: ['KM = 6', 'KM = 25', 'KM = 150'],
      correctIdx: 0,
      feedback: 'Benar! KM = R / r = 30 cm / 5 cm = 6 kali lipat lebih ringan!',
    },
  };

  const miniCheck = quickQuizByTopic[activeTopic];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80">
      <div className="w-full max-w-5xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800 bg-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold truncate">
                Multimedia Pembelajaran Interaktif (MPI): Pesawat Sederhana
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {LEARNING_IDENTITY.mataPelajaran} · {LEARNING_IDENTITY.jenjang} · {LEARNING_IDENTITY.kurikulum}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
            aria-label="Tutup Modul"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Topic Tabs */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-950/60 border-b border-slate-800 overflow-x-auto">
          {LEARNING_CONCEPTS.map((item) => {
            const active = item.category === activeTopic;
            const studied = studiedTopics.includes(item.category);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.category)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
              >
                <span>{item.title.split(' ')[0]} {item.title.split(' ')[1] === 'Miring' || item.title.split(' ')[1] === 'Berporos' ? item.title.split(' ')[1] : ''}</span>
                {studied && <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-slate-900' : 'text-emerald-400'}`} />}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onStartQuiz}
            className="ml-auto px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Uji di Kuis Balok 3D
          </button>
        </div>

        {/* Two-Zone Sandbox Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Zone: Interactive Physics Sandbox & Tool Illustrations */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Laboratorium Simulasi & Keuntungan Mekanis</span>
            </div>
            {renderInteractiveSimulator()}

            {/* Formula Box */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">{concept.formulaLabel}</span>
              <code className="font-mono-num text-xs sm:text-sm font-bold text-amber-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-700">
                {concept.formulaText}
              </code>
            </div>

            {/* Example Tool Visuals */}
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-2">Contoh Alat di Sekitar Kita</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {concept.examples.map((ex) => (
                  <div
                    key={ex.name}
                    className="bg-slate-800/60 border border-slate-700 rounded-xl p-2.5 space-y-1.5"
                  >
                    {['gunting', 'gerobak_sorong', 'pinset'].includes(ex.toolId) && (
                      <div className="rounded-lg overflow-hidden border border-slate-700">
                        <ToolIllustration toolId={ex.toolId} />
                      </div>
                    )}
                    <div className="text-xs font-bold text-white">{ex.name}</div>
                    <div className="text-[11px] text-slate-300 leading-snug">{ex.roleNote}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Zone: Concept Explanation, Benefits & Interactive Check */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <h3 className="text-xl font-bold text-white">{concept.title}</h3>
              <p className="text-xs text-amber-300 mt-0.5">{concept.subtitle}</p>
              <p className="text-sm text-slate-300 leading-relaxed mt-2">{concept.definition}</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-200">Komponen & Istilah Kunci</h4>
              <div className="space-y-2">
                {concept.keyTerms.map((kt) => (
                  <div key={kt.term} className="bg-slate-800/70 border border-slate-700 rounded-xl p-2.5">
                    <div className="text-xs font-bold text-amber-300">{kt.term}</div>
                    <div className="text-xs text-slate-300 mt-0.5 leading-relaxed">{kt.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-200">Manfaat di Desa & Kehidupan Nyata</h4>
              <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                {concept.benefits.map((b) => (
                  <li key={b} className="leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Mini Practice */}
            <div className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-300">Latihan Pemahaman Cepat</span>
                {practiceAnswer !== null && (
                  <button
                    type="button"
                    onClick={() => setPracticeAnswer(null)}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{miniCheck.q}</p>
              <div className="space-y-1.5">
                {miniCheck.options.map((opt, idx) => {
                  const chosen = practiceAnswer === idx;
                  const isCorrect = idx === miniCheck.correctIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setPracticeAnswer(idx);
                        onMarkStudied(activeTopic);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        practiceAnswer === null
                          ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                          : isCorrect
                          ? 'bg-emerald-900/80 border-emerald-500 text-emerald-100'
                          : chosen
                          ? 'bg-rose-900/80 border-rose-500 text-rose-100'
                          : 'bg-slate-800/50 border-slate-800 text-slate-400'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {practiceAnswer !== null && (
                <p className="text-[11px] text-emerald-300 leading-relaxed">{miniCheck.feedback}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
