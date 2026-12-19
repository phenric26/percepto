import { useState } from 'react';
import { Play } from 'lucide-react';

export function CosineVsEuclideanCard() {
  const [normalized, setNormalized] = useState(false);

  // Plane origin (68, 128), unit scale = 68 px
  const ox = 68;
  const oy = 128;
  const scale = 68;

  const felinoX = ox + 1 * scale; // 136
  const felinoY = oy;
  const mesaX = ox;
  const mesaY = oy - 1 * scale; // 60
  // "cão" starts at [4, 0] (raw) and smoothly glides to [1, 0] (normalized on unit circle!)
  const caoX = normalized ? ox + 1 * scale : ox + 4 * scale;
  const caoY = oy;

  return (
    <div className="mt-3 border-t border-[#E6E2DA] pt-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span
          className="font-mono text-[10.5px] font-semibold"
          style={{ color: normalized ? '#2F6F4E' : '#B84A27' }}
        >
          {normalized
            ? 'Cosseno: dividido pelas normas → felino e cão coincidem (0°)'
            : 'Linha reta: felino está mais perto de mesa (1.41) que de cão (3.00)!'}
        </span>
        <button
          onClick={() => setNormalized((v) => !v)}
          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-[#FBF9F5] transition-colors"
          style={{ backgroundColor: normalized ? '#1A1918' : '#2F6F4E' }}
        >
          <Play className="h-3 w-3 fill-current" />
          {normalized ? 'Ver linha reta (sem normalizar)' : 'Normalizar (Cosseno)'}
        </button>
      </div>

      <svg viewBox="0 0 420 162" className="mx-auto w-full max-w-[420px]">
        <defs>
          <marker id="arr-ce-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
          </marker>
          <marker id="arr-ce-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
          </marker>
          <marker id="arr-ce-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
          </marker>
        </defs>

        {/* Axes */}
        <line x1={ox} y1={oy} x2="388" y2={oy} stroke="#C9C3B8" strokeWidth="1.2" />
        <line x1={ox} y1={oy} x2={ox} y2="24" stroke="#C9C3B8" strokeWidth="1.2" />
        <text x="388" y="144" textAnchor="end" className="fill-[#625E57] font-mono text-[8.5px]">eixo animal</text>
        <text x={ox - 8} y="30" textAnchor="end" className="fill-[#625E57] font-mono text-[8.5px]">objeto</text>

        {/* Unit circle arc (fades in when normalized!) */}
        <path
          d={`M ${ox + scale} ${oy} A ${scale} ${scale} 0 0 0 ${ox} ${oy - scale}`}
          fill="none"
          stroke="#2F6F4E"
          strokeWidth="1.3"
          strokeDasharray="4 3"
          opacity={normalized ? 0.65 : 0.16}
          style={{ transition: 'opacity 400ms ease' }}
        />

        {/* Tick marks */}
        {[1, 2, 3, 4].map((t) => (
          <g key={t}>
            <line x1={ox + t * scale} y1={oy - 3} x2={ox + t * scale} y2={oy + 3} stroke="#625E57" strokeWidth="1" />
            <text x={ox + t * scale} y={oy + 14} textAnchor="middle" className="fill-[#625E57] font-mono text-[8px]">
              {t}
            </text>
          </g>
        ))}

        {/* Euclidean straight-line comparisons (fade out when normalized) */}
        <g style={{ opacity: normalized ? 0 : 1, transition: 'opacity 350ms ease' }}>
          <line x1={felinoX} y1={felinoY} x2={mesaX} y2={mesaY} stroke="#B84A27" strokeWidth="1.8" strokeDasharray="4 2" />
          <rect x="78" y="76" width="52" height="16" rx="3" fill="#FBF9F5" stroke="#B84A27" strokeWidth="0.9" />
          <text x="104" y="87" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8.5px] font-bold">
            d = 1.41
          </text>

          <line x1={felinoX} y1={felinoY - 12} x2={ox + 4 * scale} y2={oy - 12} stroke="#625E57" strokeWidth="1.4" strokeDasharray="4 2" />
          <rect x="210" y="106" width="54" height="16" rx="3" fill="#FBF9F5" stroke="#625E57" strokeWidth="0.9" />
          <text x="237" y="117" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px] font-bold">
            d = 3.00
          </text>
        </g>

        {/* Angle arc when normalized */}
        <g style={{ opacity: normalized ? 1 : 0, transition: 'opacity 400ms ease 200ms' }}>
          <path
            d={`M ${ox + 26} ${oy} A 26 26 0 0 0 ${ox} ${oy - 26}`}
            fill="rgba(184, 74, 39,0.08)"
            stroke="#B84A27"
            strokeWidth="1.2"
          />
          <text x={ox + 34} y={oy - 24} className="fill-[#B84A27] font-mono text-[8.5px] font-bold">
            90° (cos = 0)
          </text>
          <text x={ox + scale + 12} y={oy - 12} className="fill-[#2F6F4E] font-mono text-[9px] font-bold">
            0° (cos = 1.00!)
          </text>
        </g>

        {/* Vector: mesa [0, 1] */}
        <line x1={ox} y1={oy} x2={mesaX} y2={mesaY + 3} stroke="#B84A27" strokeWidth="2.4" markerEnd="url(#arr-ce-r)" />
        <text x={mesaX + 10} y={mesaY + 2} className="fill-[#B84A27] font-mono text-[9.5px] font-bold">
          mesa [0,1]
        </text>

        {/* Vector: cão [4, 0] -> glides smoothly onto [1, 0]! */}
        <line
          x1={ox}
          y1={oy - 3}
          x2={caoX - 3}
          y2={caoY - 3}
          stroke="#2F6F4E"
          strokeWidth="3"
          markerEnd="url(#arr-ce-g)"
          style={{ transition: 'all 680ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <text
          x={caoX}
          y={normalized ? oy + 26 : oy - 18}
          textAnchor="middle"
          className="fill-[#2F6F4E] font-mono text-[9.5px] font-bold"
          style={{ transition: 'all 680ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          {normalized ? 'cão / 4 = [1,0]' : 'cão [4,0]'}
        </text>

        {/* Vector: felino [1, 0] */}
        <line x1={ox} y1={oy + 3} x2={felinoX - 3} y2={felinoY + 3} stroke="#1D4ED8" strokeWidth="2.6" markerEnd="url(#arr-ce-b)" />
        <text x={felinoX} y={normalized ? oy - 24 : oy + 26} textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px] font-bold" style={{ transition: 'all 400ms ease' }}>
          felino [1,0]
        </text>
      </svg>
    </div>
  );
}
