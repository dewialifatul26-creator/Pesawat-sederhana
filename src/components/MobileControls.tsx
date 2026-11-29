import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, MessageCircle } from 'lucide-react';
import { NPCSpec } from '../types/game';

interface MobileControlsProps {
  mobileInputRef: React.MutableRefObject<{ moveX: number; moveY: number; jump: boolean }>;
  nearbyNpc: NPCSpec | null;
  dockOpen: boolean;
  onInteractNpc: (npc: NPCSpec) => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  mobileInputRef,
  nearbyNpc,
  dockOpen,
  onInteractNpc,
}) => {
  const [activeDir, setActiveDir] = useState<string | null>(null);

  const startMove = (dir: string, mx: number, my: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    mobileInputRef.current.moveX = mx;
    mobileInputRef.current.moveY = my;
    setActiveDir(dir);
  };

  const stopMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    mobileInputRef.current.moveX = 0;
    mobileInputRef.current.moveY = 0;
    setActiveDir(null);
  };

  const triggerJump = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    mobileInputRef.current.jump = true;
  };

  const bottomOffsetClass = dockOpen ? 'bottom-36 sm:bottom-28' : 'bottom-12';

  return (
    <div
      className={`lg:hidden fixed inset-x-0 ${bottomOffsetClass} z-20 px-3 sm:px-5 flex items-end justify-between pointer-events-none select-none transition-all duration-200`}
    >
      {/* Touch D-Pad (Kanan, Kiri, Atas, Bawah) */}
      <div
        className="grid grid-cols-3 gap-1.5 pointer-events-auto touch-none bg-slate-900/85 border border-slate-700 p-2 rounded-2xl shadow-xl"
        onContextMenu={(e) => e.preventDefault()}
      >
        <div />
        <button
          type="button"
          onPointerDown={(e) => startMove('up', 0, 1, e)}
          onPointerUp={stopMove}
          onPointerCancel={stopMove}
          className={`w-12 h-12 rounded-xl flex items-center justify-center touch-none cursor-pointer transition-colors ${
            activeDir === 'up' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-white'
          }`}
          aria-label="Maju"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />

        <button
          type="button"
          onPointerDown={(e) => startMove('left', -1, 0, e)}
          onPointerUp={stopMove}
          onPointerCancel={stopMove}
          className={`w-12 h-12 rounded-xl flex items-center justify-center touch-none cursor-pointer transition-colors ${
            activeDir === 'left' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-white'
          }`}
          aria-label="Kiri"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => startMove('down', 0, -1, e)}
          onPointerUp={stopMove}
          onPointerCancel={stopMove}
          className={`w-12 h-12 rounded-xl flex items-center justify-center touch-none cursor-pointer transition-colors ${
            activeDir === 'down' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-white'
          }`}
          aria-label="Mundur"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => startMove('right', 1, 0, e)}
          onPointerUp={stopMove}
          onPointerCancel={stopMove}
          className={`w-12 h-12 rounded-xl flex items-center justify-center touch-none cursor-pointer transition-colors ${
            activeDir === 'right' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-white'
          }`}
          aria-label="Kanan"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Action Buttons (Bicara & Lompat) */}
      <div
        className="flex flex-col gap-2 items-end pointer-events-auto touch-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        {nearbyNpc && (
          <button
            type="button"
            onClick={() => onInteractNpc(nearbyNpc)}
            className="px-4 py-3 rounded-xl bg-amber-500 active:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Bicara
          </button>
        )}
        <button
          type="button"
          onPointerDown={triggerJump}
          className="w-16 h-14 rounded-2xl bg-sky-500 active:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg touch-none cursor-pointer"
        >
          Lompat
        </button>
      </div>
    </div>
  );
};
