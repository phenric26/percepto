import { useEffect, useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { conv2d, Matrix2D } from '../../engine/conv';

const INPUT_5X5: Matrix2D = [
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
];

const KERNELS: Record<'vertical' | 'horizontal', { label: string; weights: Matrix2D }> = {
  vertical: {
    label: 'Borda Vertical',
    weights: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
  },
  horizontal: {
    label: 'Borda Horizontal',
    weights: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
  },
};

export function Conv2DStepWalkthrough() {
  const [kId, setKId] = useState<'vertical' | 'horizontal'>('vertical');
  const [stage, setStage] = useState(0); // 0..3 -> positions (0,0), (0,1), (0,2), full scan
  const [scanIdx, setScanIdx] = useState(0); // 0..8
  const [playing, setPlaying] = useState(false);

  const kernel = KERNELS[kId].weights;
  const output = conv2d(INPUT_5X5, kernel, { padding: 0, stride: 1 });

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setScanIdx((prev) => (prev + 1) % 9);
    }, 850);
    return () => window.clearInterval(timer);
  }, [playing]);

  const activeIdx = playing ? scanIdx : stage === 0 ? 0 : stage === 1 ? 1 : stage === 2 ? 2 : scanIdx;
  const fr = Math.floor(activeIdx / 3);
  const fc = activeIdx % 3;

  const products: number[] = [];
  for (let kr = 0; kr < 3; kr++) {
    for (let kc = 0; kc < 3; kc++) {
      products.push(INPUT_5X5[fr + kr][fc + kc] * kernel[kr][kc]);
    }
  }
  const sum = products.reduce((a, b) => a + b, 0);

  const stages = [
    {
      title: 'Etapa 1: Janela (0, 0) — lado esquerdo escuro, direito claro',
      explanation:
        'Encaixamos o filtro 3×3 flutuando sobre o canto superior esquerdo da laje 5×5. Multiplicamos cada um dos 9 pixels pelo peso correspondente do kernel e somamos tudo.',
      math: `Saída[${fr}, ${fc}] = ${products.join(' + ')} = ${sum}`,
    },
    {
      title: 'Etapa 2: Desliza 1 pixel à direita → janela (0, 1)',
      explanation:
        'Os mesmos 9 pesos se deslocam sobre a imagem (peso compartilhado!). Nenhum parâmetro novo é criado.',
      math: `Saída[${fr}, ${fc}] = ${products.join(' + ')} = ${sum}`,
    },
    {
      title: 'Etapa 3: Janela (0, 2) — região toda uniforme (branca)',
      explanation:
        'Quando os 9 pixels da janela são todos 1 (sem contraste!), os pesos positivos (+1) e negativos (−1) se cancelam perfeitamente, devolvendo 0.',
      math: `Saída[${fr}, ${fc}] = ${products.join(' + ')} = ${sum}`,
    },
    {
      title: 'Etapa 4: Varredura 3D completa do mapa 3×3',
      explanation:
        kId === 'vertical'
          ? 'Clique em "Animar varredura" para ver o filtro 3×3 deslizando pelas 9 posições. Ele acende em vermelho (−3) onde o preto encontra o branco e zera na região uniforme!'
          : 'O filtro de Borda Horizontal dá 0 em todas as 9 posições porque nesta imagem só há transição vertical — cada filtro se especializa em 1 padrão.',
      math: `Shape: [5, 5] ∗ [3, 3] → [3, 3]   |   apenas 9 pesos reutilizados 9 vezes`,
    },
  ];

  const current = stages[stage];

  // Isometric helper: maps grid (r, c) inside a tilted slab
  const iso = (originX: number, originY: number, r: number, c: number, cellW = 24, cellH = 14, skewX = 11) => ({
    x: originX + c * cellW - r * skewX,
    y: originY + r * cellH,
  });

  const inOrigin = { x: 112, y: 120 };
  const outOrigin = { x: 422, y: 132 };
  const kernelOrigin = iso(inOrigin.x, inOrigin.y - 54, fr, fc);
  const outHit = iso(outOrigin.x, outOrigin.y, fr, fc, 28, 16, 12);

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · 3D animado</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Filtro 3×3 deslizando em 3D sobre uma imagem 5×5
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['vertical', 'horizontal'] as const).map((id) => (
            <button
              key={id}
              onClick={() => setKId(id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                kId === id ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
              }`}
            >
              {KERNELS[id].label}
            </button>
          ))}
          <button
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-md bg-[#1D4ED8] px-3 py-1 text-xs font-medium text-[#FBF9F5] hover:opacity-85"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
            {playing ? 'Pausar' : 'Animar varredura'}
          </button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. (0,0)', '2. (0,1)', '3. (0,2)', '4. Mapa'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => {
              setPlaying(false);
              setStage(idx);
              if (idx < 3) setScanIdx(idx);
            }}
            className={`rounded py-1.5 font-mono text-[11px] font-medium ${
              stage === idx ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 overflow-x-auto border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* Isometric 3D Sliding Kernel Stage */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 600 228" className="mx-auto w-full max-w-[600px]">
          <text x="148" y="22" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
            Laje de Entrada 5×5 + Kernel 3×3 flutuando
          </text>
          <text x="454" y="22" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-semibold">
            Mapa de Saída 3×3 (clique ou anime!)
          </text>

          {/* 3D Input Slab Shadow Thickness */}
          <polygon
            points={`${inOrigin.x - 55},${inOrigin.y + 70} ${inOrigin.x + 65},${inOrigin.y + 70} ${inOrigin.x + 65},${inOrigin.y + 78} ${inOrigin.x - 55},${inOrigin.y + 78}`}
            fill="#C9C3B8"
          />

          {/* 5x5 Isometric Input Cells */}
          {INPUT_5X5.flatMap((row, r) =>
            row.map((val, c) => {
              const p = iso(inOrigin.x, inOrigin.y, r, c);
              const inside = r >= fr && r < fr + 3 && c >= fc && c < fc + 3;
              const poly = `${p.x},${p.y} ${p.x + 23},${p.y} ${p.x + 12},${p.y + 13} ${p.x - 11},${p.y + 13}`;
              return (
                <g key={`in-${r}-${c}`}>
                  <polygon
                    points={poly}
                    fill={
                      inside
                        ? val === 1
                          ? '#1D4ED8'
                          : 'rgba(29, 78, 216,0.22)'
                        : val === 1
                          ? '#1F2937'
                          : '#F3EFE8'
                    }
                    stroke={inside ? '#1D4ED8' : '#C9C3B8'}
                    strokeWidth={inside ? 1.5 : 0.9}
                    style={{ transition: 'fill 300ms ease, stroke 300ms ease' }}
                  />
                  <text
                    x={p.x + 6}
                    y={p.y + 9.5}
                    textAnchor="middle"
                    className="font-mono text-[7.5px] font-semibold"
                    fill={val === 1 ? '#FBF9F5' : '#625E57'}
                  >
                    {val}
                  </text>
                </g>
              );
            }),
          )}

          {/* Vertical projection pillars connecting floating kernel to input window */}
          {[
            [0, 0],
            [0, 3],
            [3, 0],
            [3, 3],
          ].map(([dr, dc], idx) => {
            const top = iso(inOrigin.x, inOrigin.y - 54, fr + dr, fc + dc);
            const bot = iso(inOrigin.x, inOrigin.y, fr + dr, fc + dc);
            return (
              <line
                key={`pil-${idx}`}
                x1={top.x}
                y1={top.y}
                x2={bot.x}
                y2={bot.y}
                stroke="#1D4ED8"
                strokeWidth="1"
                strokeDasharray="3 2"
                opacity="0.55"
                style={{ transition: 'all 520ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            );
          })}

          {/* Floating 3D Kernel Tile (smooth glide!) */}
          <g
            style={{
              transform: `translate(${kernelOrigin.x}px, ${kernelOrigin.y}px)`,
              transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {kernel.flatMap((row, kr) =>
              row.map((w, kc) => {
                const p = iso(0, 0, kr, kc);
                const poly = `${p.x},${p.y} ${p.x + 23},${p.y} ${p.x + 12},${p.y + 13} ${p.x - 11},${p.y + 13}`;
                return (
                  <g key={`k-${kr}-${kc}`}>
                    <polygon
                      points={poly}
                      fill={
                        w > 0
                          ? 'rgba(29, 78, 216,0.88)'
                          : w < 0
                            ? 'rgba(184, 74, 39,0.88)'
                            : 'rgba(255,255,255,0.92)'
                      }
                      stroke="#1A1918"
                      strokeWidth="1"
                    />
                    <text
                      x={p.x + 6}
                      y={p.y + 9.5}
                      textAnchor="middle"
                      className="font-mono text-[8px] font-bold"
                      fill={w === 0 ? '#1A1918' : '#FBF9F5'}
                    >
                      {w > 0 ? `+${w}` : w}
                    </text>
                  </g>
                );
              }),
            )}
          </g>

          {/* Projection beam from floating kernel center to active output cell */}
          <line
            x1={kernelOrigin.x + 28}
            y1={kernelOrigin.y + 22}
            x2={outHit.x + 8}
            y2={outHit.y + 8}
            stroke="#2F6F4E"
            strokeWidth="1.8"
            strokeDasharray="4 3"
            opacity="0.75"
            style={{ transition: 'all 520ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />

          {/* 3x3 Isometric Output Slab (interactive cells!) */}
          {output.flatMap((row, r) =>
            row.map((val, c) => {
              const p = iso(outOrigin.x, outOrigin.y, r, c, 28, 16, 12);
              const isAct = r === fr && c === fc;
              const revealed = stage === 3 || playing || (r * 3 + c <= activeIdx);
              const poly = `${p.x},${p.y} ${p.x + 27},${p.y} ${p.x + 15},${p.y + 15} ${p.x - 12},${p.y + 15}`;
              return (
                <g
                  key={`out-${r}-${c}`}
                  onClick={() => {
                    setPlaying(false);
                    setScanIdx(r * 3 + c);
                    setStage(3);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <polygon
                    points={poly}
                    fill={
                      isAct
                        ? val !== 0
                          ? '#B84A27'
                          : '#2F6F4E'
                        : revealed
                          ? val !== 0
                            ? 'rgba(184, 74, 39,0.22)'
                            : '#F3EFE8'
                          : '#FBF9F5'
                    }
                    stroke={isAct ? '#1A1918' : revealed ? '#C9C3B8' : '#E6E2DA'}
                    strokeWidth={isAct ? 2 : 1}
                    style={{ transition: 'fill 300ms ease, stroke 300ms ease' }}
                  />
                  <text
                    x={p.x + 7.5}
                    y={p.y + 11}
                    textAnchor="middle"
                    className="font-mono text-[9px] font-bold"
                    fill={isAct ? '#FBF9F5' : revealed ? (val !== 0 ? '#B84A27' : '#625E57') : '#C9C3B8'}
                  >
                    {revealed ? val : '·'}
                  </text>
                </g>
              );
            }),
          )}

          {/* Axis caption */}
          <text x="300" y="216" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
            Janela ativa: ({fr}, {fc}) · Soma ponderada = {sum} · Clique em qualquer célula da saída para pular o filtro 3D até ela
          </text>
        </svg>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => {
            const next = Math.max(0, stage - 1);
            setPlaying(false);
            setStage(next);
            if (next < 3) setScanIdx(next);
          }}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => {
            const next = Math.min(3, stage + 1);
            setPlaying(false);
            setStage(next);
            if (next < 3) setScanIdx(next);
          }}
          disabled={stage === 3}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
