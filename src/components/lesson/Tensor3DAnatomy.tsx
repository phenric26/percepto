import { useState } from 'react';
import { Layers, Play } from 'lucide-react';

const PATCH_R = [
  [255, 255, 50, 20],
  [255, 220, 40, 10],
  [180, 160, 30, 0],
  [120, 100, 10, 0],
];
const PATCH_G = [
  [60, 90, 200, 210],
  [40, 70, 190, 200],
  [30, 60, 180, 190],
  [20, 40, 170, 180],
];
const PATCH_B = [
  [40, 50, 240, 255],
  [30, 40, 220, 240],
  [20, 30, 200, 220],
  [10, 20, 190, 210],
];

interface Tensor3DAnatomyProps {
  caption?: string;
}

export function Tensor3DAnatomy({ caption }: Tensor3DAnatomyProps) {
  const [decomposed, setDecomposed] = useState(false);

  return (
    <figure className="my-6 space-y-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1918]">
          <Layers className="h-3.5 w-3.5 text-[#1D4ED8]" />
          <span>
            {decomposed
              ? 'Decomposto em 3 matrizes (CHW: [3, 4, 4])'
              : 'Cubo 3D montado (HWC: [4, 4, 3])'}
          </span>
        </div>
        <button
          onClick={() => setDecomposed((d) => !d)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:opacity-85"
        >
          <Play className="h-3 w-3 fill-current" />
          {decomposed ? 'Remontar cubo (HWC)' : 'Decompor cubo (CHW)'}
        </button>
      </div>

      <div className="overflow-x-auto py-3">
        <svg viewBox="0 0 600 226" className="mx-auto w-full max-w-[600px]">
          <defs>
            <marker id="arr-3d-axis" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
            </marker>
          </defs>

          {/* Assembled axis annotations & clean non-overlapping R/G/B callouts */}
          <g style={{ opacity: decomposed ? 0 : 1, transition: 'opacity 380ms ease' }}>
            <text x="300" y="20" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">
              Cada pixel (i, j) atravessa as 3 fatias: [R, G, B]
            </text>
            {/* H arrow */}
            <line x1="186" y1="84" x2="186" y2="172" stroke="#1A1918" strokeWidth="1.4" markerStart="url(#arr-3d-axis)" markerEnd="url(#arr-3d-axis)" />
            <text x="174" y="132" textAnchor="end" className="fill-[#1A1918] font-mono text-[10px] font-bold">H = 4</text>
            {/* W arrow */}
            <line x1="200" y1="188" x2="288" y2="188" stroke="#1A1918" strokeWidth="1.4" markerStart="url(#arr-3d-axis)" markerEnd="url(#arr-3d-axis)" />
            <text x="244" y="205" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-bold">W = 4</text>
            {/* C depth arrow */}
            <line x1="296" y1="182" x2="342" y2="138" stroke="#1D4ED8" strokeWidth="1.6" markerEnd="url(#arr-3d-axis)" />
            <text x="346" y="168" textAnchor="start" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">C = 3</text>

            {/* Non-overlapping slice tags on the right side */}
            <line x1="354" y1="62" x2="388" y2="62" stroke="#1D4ED8" strokeWidth="1.2" />
            <text x="394" y="65" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">Canal B (azul)</text>

            <line x1="334" y1="86" x2="388" y2="86" stroke="#2F6F4E" strokeWidth="1.2" />
            <text x="394" y="89" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">Canal G (verde)</text>

            <line x1="288" y1="110" x2="388" y2="110" stroke="#B84A27" strokeWidth="1.2" />
            <text x="394" y="113" className="fill-[#B84A27] font-mono text-[10px] font-bold">Canal R (vermelho)</text>
          </g>

          {/* Decomposed header labels */}
          <g style={{ opacity: decomposed ? 1 : 0, transition: 'opacity 420ms ease 180ms' }}>
            <text x="300" y="22" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
              Eixo de canais separado primeiro → PyTorch CHW [3, 4, 4]
            </text>
            <text x="115" y="196" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-bold">
              Canal 0 · R (4×4)
            </text>
            <text x="300" y="196" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">
              Canal 1 · G (4×4)
            </text>
            <text x="485" y="196" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">
              Canal 2 · B (4×4)
            </text>
          </g>

          {/* Slice B */}
          <g
            style={{
              transform: decomposed ? 'translate(441px, 70px)' : 'translate(244px, 46px)',
              transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <polygon points="0,0 88,0 100,-12 12,-12" fill="rgba(29, 78, 216,0.18)" stroke="#1D4ED8" strokeWidth="1.2" opacity={decomposed ? 0 : 1} style={{ transition: 'opacity 380ms ease' }} />
            <polygon points="88,0 100,-12 100,76 88,88" fill="rgba(29, 78, 216,0.24)" stroke="#1D4ED8" strokeWidth="1.2" opacity={decomposed ? 0 : 1} style={{ transition: 'opacity 380ms ease' }} />
            <rect x="0" y="0" width="88" height="88" rx="3" fill="#FBF9F5" stroke="#1D4ED8" strokeWidth="1.8" />
            {PATCH_B.flatMap((row, r) =>
              row.map((v, c) => (
                <rect
                  key={`b-${r}-${c}`}
                  x={c * 22 + 1}
                  y={r * 22 + 1}
                  width="20"
                  height="20"
                  fill={`rgba(29, 78, 216,${(0.14 + (v / 255) * 0.68).toFixed(2)})`}
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="0.9"
                />
              )),
            )}
            <text
              x="44"
              y="49"
              textAnchor="middle"
              opacity={decomposed ? 1 : 0}
              className="fill-[#FBF9F5] font-mono text-sm font-bold"
              style={{ paintOrder: 'stroke', stroke: '#1D4ED8', strokeWidth: 3, transition: 'opacity 350ms ease' }}
            >
              B
            </text>
          </g>

          {/* Slice G */}
          <g
            style={{
              transform: decomposed ? 'translate(256px, 70px)' : 'translate(222px, 65px)',
              transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <polygon points="0,0 88,0 100,-12 12,-12" fill="rgba(47, 111, 78,0.18)" stroke="#2F6F4E" strokeWidth="1.2" opacity={decomposed ? 0 : 1} style={{ transition: 'opacity 380ms ease' }} />
            <polygon points="88,0 100,-12 100,76 88,88" fill="rgba(47, 111, 78,0.24)" stroke="#2F6F4E" strokeWidth="1.2" opacity={decomposed ? 0 : 1} style={{ transition: 'opacity 380ms ease' }} />
            <rect x="0" y="0" width="88" height="88" rx="3" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="1.8" />
            {PATCH_G.flatMap((row, r) =>
              row.map((v, c) => (
                <rect
                  key={`g-${r}-${c}`}
                  x={c * 22 + 1}
                  y={r * 22 + 1}
                  width="20"
                  height="20"
                  fill={`rgba(47, 111, 78,${(0.14 + (v / 255) * 0.68).toFixed(2)})`}
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="0.9"
                />
              )),
            )}
            <text
              x="44"
              y="49"
              textAnchor="middle"
              opacity={decomposed ? 1 : 0}
              className="fill-[#FBF9F5] font-mono text-sm font-bold"
              style={{ paintOrder: 'stroke', stroke: '#2F6F4E', strokeWidth: 3, transition: 'opacity 350ms ease' }}
            >
              G
            </text>
          </g>

          {/* Slice R */}
          <g
            style={{
              transform: decomposed ? 'translate(71px, 70px)' : 'translate(200px, 84px)',
              transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <polygon points="0,0 88,0 100,-12 12,-12" fill="rgba(184, 74, 39,0.18)" stroke="#B84A27" strokeWidth="1.2" opacity={decomposed ? 0 : 1} style={{ transition: 'opacity 380ms ease' }} />
            <polygon points="88,0 100,-12 100,76 88,88" fill="rgba(184, 74, 39,0.24)" stroke="#B84A27" strokeWidth="1.2" opacity={decomposed ? 0 : 1} style={{ transition: 'opacity 380ms ease' }} />
            <rect x="0" y="0" width="88" height="88" rx="3" fill="#FBF9F5" stroke="#B84A27" strokeWidth="1.8" />
            {PATCH_R.flatMap((row, r) =>
              row.map((v, c) => (
                <rect
                  key={`r-${r}-${c}`}
                  x={c * 22 + 1}
                  y={r * 22 + 1}
                  width="20"
                  height="20"
                  fill={`rgba(184, 74, 39,${(0.14 + (v / 255) * 0.68).toFixed(2)})`}
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="0.9"
                />
              )),
            )}
            <text
              x="44"
              y="49"
              textAnchor="middle"
              opacity={decomposed ? 1 : 0}
              className="fill-[#FBF9F5] font-mono text-sm font-bold"
              style={{ paintOrder: 'stroke', stroke: '#B84A27', strokeWidth: 3, transition: 'opacity 350ms ease' }}
            >
              R
            </text>
          </g>
        </svg>
      </div>

      {caption && (
        <figcaption className="mt-3 border-t border-[#E6E2DA] pt-2.5 text-center text-xs leading-relaxed text-[#625E57]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
