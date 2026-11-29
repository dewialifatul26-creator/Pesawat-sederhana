import React from 'react';
import { LeverPartId } from '../types/game';

interface ToolIllustrationProps {
  toolId: string;
  showAnswerMarkers?: boolean;
  correctOrder?: [LeverPartId, LeverPartId, LeverPartId];
  className?: string;
}

const PART_BADGE: Record<LeverPartId, { short: string; color: string; bg: string }> = {
  tumpu: { short: 'T (Tumpu)', color: '#fef3c7', bg: '#d97706' },
  kuasa: { short: 'K (Kuasa)', color: '#e0f2fe', bg: '#0284c7' },
  beban: { short: 'B (Beban)', color: '#d1fae5', bg: '#059669' },
};

export const ToolIllustration: React.FC<ToolIllustrationProps> = ({
  toolId,
  showAnswerMarkers = false,
  correctOrder,
  className = '',
}) => {
  const renderPositionPins = (xs: [number, number, number], ys: [number, number, number]) => {
    return [0, 1, 2].map((idx) => {
      const part = correctOrder?.[idx];
      const badge = part ? PART_BADGE[part] : null;
      const label = showAnswerMarkers && badge ? badge.short : `${idx + 1}`;
      const fill = showAnswerMarkers && badge ? badge.bg : '#1e293b';
      const stroke = showAnswerMarkers && badge ? '#ffffff' : '#f59e0b';
      const width = showAnswerMarkers ? 76 : 24;

      return (
        <g key={idx} transform={`translate(${xs[idx]}, ${ys[idx]})`}>
          <line x1="0" y1="12" x2="0" y2="28" stroke={stroke} strokeWidth="2" strokeDasharray="3 2" />
          <rect
            x={-width / 2}
            y="-12"
            width={width}
            height="24"
            rx="6"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="11"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {label}
          </text>
        </g>
      );
    });
  };

  const renderArtwork = () => {
    switch (toolId) {
      case 'gunting':
        return (
          <g>
            {/* Bottom blade + handle */}
            <path
              d="M 55 112 C 42 112, 34 102, 42 93 C 50 85, 78 90, 96 90 L 160 88 L 265 72 L 260 86 L 160 98 L 96 102 C 80 105, 68 112, 55 112 Z"
              fill="#cbd5e1"
              stroke="#334155"
              strokeWidth="2"
            />
            <circle cx="58" cy="100" r="11" fill="#0f172a" stroke="#0284c7" strokeWidth="4" />
            {/* Top blade + handle */}
            <path
              d="M 55 58 C 42 58, 34 68, 42 77 C 50 85, 78 80, 96 80 L 160 82 L 265 98 L 260 84 L 160 72 L 96 68 C 80 65, 68 58, 55 58 Z"
              fill="#e2e8f0"
              stroke="#334155"
              strokeWidth="2"
            />
            <circle cx="58" cy="70" r="11" fill="#0f172a" stroke="#0284c7" strokeWidth="4" />
            {/* Paper sheet on right */}
            <rect x="225" y="62" width="48" height="46" rx="3" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" opacity="0.9" />
            <line x1="225" y1="85" x2="255" y2="85" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 2" />
            {/* Center Pivot Screw */}
            <circle cx="158" cy="85" r="7" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            <circle cx="158" cy="85" r="2.5" fill="#78350f" />
            {renderPositionPins([58, 158, 248], [32, 32, 32])}
          </g>
        );

      case 'jungkat_jungkit':
        return (
          <g>
            {/* Ground */}
            <line x1="20" y1="138" x2="290" y2="138" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
            {/* Fulcrum Triangle */}
            <polygon points="155,95 130,138 180,138" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            {/* Plank */}
            <g transform="rotate(-7, 155, 95)">
              <rect x="38" y="84" width="234" height="12" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="2" />
              {/* Left push hand/force */}
              <path d="M 58 50 L 58 78" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
              <polygon points="58,82 51,70 65,70" fill="#38bdf8" />
              {/* Right heavy crate */}
              <rect x="224" y="46" width="38" height="38" rx="4" fill="#10b981" stroke="#065f46" strokeWidth="2" />
              <line x1="224" y1="46" x2="262" y2="84" stroke="#065f46" strokeWidth="1.5" />
              <line x1="262" y1="46" x2="224" y2="84" stroke="#065f46" strokeWidth="1.5" />
            </g>
            {renderPositionPins([58, 155, 245], [26, 26, 26])}
          </g>
        );

      case 'linggis':
        return (
          <g>
            <line x1="20" y1="136" x2="290" y2="136" stroke="#64748b" strokeWidth="3" />
            {/* Heavy boulder on left */}
            <path d="M 35 136 Q 32 102, 58 96 Q 88 94, 92 136 Z" fill="#64748b" stroke="#334155" strokeWidth="2.5" />
            {/* Fulcrum stone in middle */}
            <polygon points="145,108 126,136 164,136" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {/* Crowbar */}
            <path d="M 55 126 L 72 132 L 258 68 L 254 58 L 70 121 Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
            {/* Downward force arrow on handle */}
            <path d="M 255 32 L 255 55" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
            <polygon points="255,60 248,48 262,48" fill="#38bdf8" />
            {renderPositionPins([62, 145, 255], [28, 28, 28])}
          </g>
        );

      case 'tang':
        return (
          <g>
            {/* Wood block + nail on left */}
            <rect x="28" y="84" width="38" height="48" rx="3" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            <rect x="64" y="84" width="16" height="6" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
            {/* Pliers Jaws */}
            <path d="M 74 78 Q 108 66, 146 82 L 146 94 Q 108 106, 74 96 L 88 88 Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
            {/* Handles */}
            <path d="M 148 80 Q 200 62, 260 66 Q 268 70, 260 76 Q 204 74, 152 88 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" />
            <path d="M 148 94 Q 200 112, 260 108 Q 268 104, 260 98 Q 204 100, 152 88 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" />
            {/* Pivot */}
            <circle cx="148" cy="87" r="9" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {renderPositionPins([66, 148, 245], [28, 28, 28])}
          </g>
        );

      case 'gerobak_sorong':
        return (
          <g>
            <line x1="20" y1="138" x2="290" y2="138" stroke="#64748b" strokeWidth="3" />
            {/* Front Wheel (Left) */}
            <circle cx="62" cy="118" r="19" fill="#334155" stroke="#0f172a" strokeWidth="3" />
            <circle cx="62" cy="118" r="7" fill="#f59e0b" />
            {/* Support Leg */}
            <polyline points="175,102 185,137 195,137" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
            {/* Load Tray (Middle) */}
            <polygon points="88,72 195,72 180,108 102,108" fill="#10b981" stroke="#065f46" strokeWidth="2.5" />
            {/* Bricks/Sand inside */}
            <path d="M 102 72 Q 142 52, 182 72 Z" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
            {/* Frame & Handle (Right) */}
            <line x1="62" y1="118" x2="262" y2="68" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
            <rect x="242" y="63" width="26" height="10" rx="4" transform="rotate(-14, 255, 68)" fill="#0284c7" />
            {/* Upward lift arrow on handle */}
            <path d="M 255 56 L 255 34" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="255,28 249,38 261,38" fill="#38bdf8" />
            {renderPositionPins([62, 145, 255], [26, 26, 26])}
          </g>
        );

      case 'pemecah_kemiri':
        return (
          <g>
            {/* Top arm */}
            <path d="M 55 82 L 260 60 L 262 72 L 55 88 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
            {/* Bottom arm */}
            <path d="M 55 94 L 260 116 L 262 104 L 55 88 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
            {/* Hinge at Left */}
            <circle cx="56" cy="88" r="10" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {/* Candlenut / Walnut in Middle */}
            <ellipse cx="145" cy="88" rx="18" ry="14" fill="#b45309" stroke="#451a03" strokeWidth="2" />
            <path d="M 136 80 Q 145 88, 138 97" fill="none" stroke="#fef3c7" strokeWidth="1.5" opacity="0.6" />
            {/* Handles at Right */}
            <rect x="200" y="59" width="64" height="11" rx="4" transform="rotate(-6, 232, 65)" fill="#0284c7" />
            <rect x="200" y="106" width="64" height="11" rx="4" transform="rotate(6, 232, 111)" fill="#0284c7" />
            {renderPositionPins([56, 145, 245], [26, 26, 26])}
          </g>
        );

      case 'pembuka_botol':
        return (
          <g>
            {/* Bottle neck + cap on left/middle */}
            <rect x="74" y="96" width="52" height="44" rx="4" fill="#10b981" stroke="#065f46" strokeWidth="2" opacity="0.85" />
            <path d="M 68 88 L 132 88 L 128 98 L 72 98 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {/* Bottle Opener */}
            <path d="M 65 82 L 112 80 L 258 74 L 258 86 L 125 90 L 120 97 L 106 96 L 110 87 L 65 88 Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
            {/* Fulcrum tip on left top of cap */}
            <circle cx="72" cy="85" r="5" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {/* Handle grip on right */}
            <rect x="195" y="72" width="66" height="15" rx="6" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" />
            {/* Up arrow at right */}
            <path d="M 248 66 L 248 44" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="248,38 242,48 254,48" fill="#38bdf8" />
            {renderPositionPins([70, 124, 248], [26, 26, 26])}
          </g>
        );

      case 'pemotong_kertas':
        return (
          <g>
            {/* Base board */}
            <rect x="44" y="102" width="195" height="28" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            {/* Paper stack in middle */}
            <rect x="108" y="92" width="78" height="12" rx="2" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
            {/* Hinge at left */}
            <circle cx="56" cy="98" r="8" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {/* Blade */}
            <path d="M 56 98 L 240 66 L 244 77 L 58 104 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
            {/* Handle at right */}
            <rect x="228" y="58" width="40" height="14" rx="6" transform="rotate(-9, 248, 65)" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" />
            {renderPositionPins([56, 146, 250], [26, 26, 26])}
          </g>
        );

      case 'pinset':
        return (
          <g>
            {/* Tweezers joined at left */}
            <path d="M 52 88 L 252 70 L 254 78 L 62 88 L 254 98 L 252 106 L 52 88 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
            {/* Fulcrum weld at left */}
            <circle cx="54" cy="88" r="8" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {/* Finger pressure arrows in middle */}
            <path d="M 152 46 L 152 68" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="152,73 146,63 158,63" fill="#38bdf8" />
            <path d="M 152 130 L 152 108" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="152,103 146,113 158,113" fill="#38bdf8" />
            {/* Small nut/bolt held at right tip */}
            <circle cx="256" cy="88" r="9" fill="#10b981" stroke="#065f46" strokeWidth="2" />
            {renderPositionPins([54, 152, 256], [26, 26, 26])}
          </g>
        );

      case 'sekop':
      default:
        return (
          <g>
            {/* Shovel handle & blade */}
            <line x1="56" y1="88" x2="215" y2="88" stroke="#d97706" strokeWidth="9" strokeLinecap="round" />
            {/* Top grip at left */}
            <rect x="44" y="76" width="18" height="24" rx="5" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            {/* Middle lifting hand */}
            <circle cx="146" cy="88" r="11" fill="#0284c7" stroke="#e0f2fe" strokeWidth="2" />
            <path d="M 146 72 L 146 50" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="146,44 140,54 152,54" fill="#38bdf8" />
            {/* Shovel scoop blade with sand at right */}
            <path d="M 212 76 L 266 72 C 274 82, 274 96, 266 106 L 212 100 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
            <path d="M 225 88 Q 245 64, 265 88 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
            {renderPositionPins([54, 146, 248], [26, 26, 26])}
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 310 155"
      className={`w-full h-auto select-none ${className}`}
      role="img"
      aria-label={`Diagram teknis ${toolId}`}
    >
      <defs>
        <pattern id={`grid-${toolId}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="310" height="155" rx="10" fill="#0f172a" />
      <rect width="310" height="155" rx="10" fill={`url(#grid-${toolId})`} />
      {renderArtwork()}
    </svg>
  );
};
