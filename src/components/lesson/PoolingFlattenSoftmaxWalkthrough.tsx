import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { maxPool2d, softmax } from '../../engine/conv';

const MAP_4X4 = [
  [1, 3, 2, 0],
  [4, 2, 1, 5],
  [0, 1, 6, 2],
  [2, 3, 1, 4],
];

const LOGITS_SETS = [
  { label: 'Foto clara (Gato)', classes: ['Gato', 'Cão', 'Carro'], logits: [3.2, 1.4, -0.5] },
  { label: 'Foto ambígua', classes: ['Gato', 'Cão', 'Carro'], logits: [1.3, 1.1, 0.2] },
] as const;

const QUAD_COLORS = [
  { fill: '#1D4ED8', side: '#0030B8', top: '#3B72FF', bg: 'rgba(29, 78, 216,0.14)' },
  { fill: '#2F6F4E', side: '#07613C', top: '#18A96E', bg: 'rgba(47, 111, 78,0.14)' },
  { fill: '#B84A27', side: '#A31B29', top: '#EC4B5B', bg: 'rgba(184, 74, 39,0.12)' },
  { fill: '#1F2937', side: '#0F172A', top: '#625E57', bg: 'rgba(17,24,39,0.12)' },
];

export function PoolingFlattenSoftmaxWalkthrough() {
  const [setIdx, setSetIdx] = useState(0);
  const [stage, setStage] = useState(0);
  const [flattened, setFlattened] = useState(false);

  const pooled = maxPool2d(MAP_4X4, 2, 2); // [[4, 5], [3, 6]]
  const flat = pooled.flat(); // [4, 5, 3, 6]
  const currentSet = LOGITS_SETS[setIdx];
  const probs = softmax([...currentSet.logits]);

  const stages = [
    {
      title: 'Etapa 1: MaxPool 2×2 — torres 3D elegem o pico de cada bloco',
      explanation:
        'Dividimos o mapa 4×4 em 4 blocos coloridos 2×2 e guardamos apenas a barra mais alta (maior valor) de cada bloco. Isso corta 75% do tamanho espacial e gera invariância local.',
      math: 'Azul: max(1,3,4,2)=4  |  Verde: max(2,0,1,5)=5  |  Vermelho: max(0,1,2,3)=3  |  Preto: max(6,2,1,4)=6',
    },
    {
      title: 'Etapa 2: Flatten 3D — os cubos voam e formam 1 fila',
      explanation:
        'Clique em "Animar Flatten" para assistir aos 4 cubos coloridos saindo da grade 2×2 e se alinhando em um vetor 1D pronto para a camada Linear (sem nenhum peso novo!).',
      math: `Shape: [2, 2] → [${flat.length}]   |   vetor = [${flat.join(', ')}]`,
    },
    {
      title: 'Etapa 3: Camada Linear gera notas brutas (logits)',
      explanation:
        'As notas brutas podem ser positivas, negativas ou grandes — ainda não somam 100% e não podem ser lidas diretamente como probabilidade.',
      math: `logits = [${currentSet.logits.map((v) => v.toFixed(1)).join(', ')}]  (Gato, Cão, Carro)`,
    },
    {
      title: 'Etapa 4: Softmax transforma logits em colunas 3D somando 100%',
      explanation:
        'Enquanto a Sigmoid (Lição 1.2) serve para 2 classes, o Softmax generaliza para K classes: aplica e^z (amplificando o maior) e divide pela soma de todos.',
      math:
        currentSet.classes.map((n, i) => `${n}: ${(probs[i] * 100).toFixed(1)}%`).join('   |   ') +
        '   (soma = 100%)',
    },
  ];

  const current = stages[stage];

  const goToStage = (next: number) => {
    setStage(next);
    setFlattened(next >= 1);
  };

  // Isometric cube positions for the 4 pooled elements (grid 2x2 vs flat 1x4)
  const gridPos = [
    { x: 256, y: 122 },
    { x: 314, y: 122 },
    { x: 224, y: 158 },
    { x: 282, y: 158 },
  ];
  const flatPos = [
    { x: 148, y: 142 },
    { x: 238, y: 142 },
    { x: 328, y: 142 },
    { x: 418, y: 142 },
  ];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · 3D animado</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            MaxPool 3D → Flatten elástico → Softmax 3D
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {stage <= 1 && (
            <button
              onClick={() => setFlattened((f) => !f)}
              className="inline-flex items-center gap-1 rounded-md bg-[#1D4ED8] px-3 py-1 text-xs font-medium text-[#FBF9F5] hover:opacity-85"
            >
              <Play className="h-3 w-3 fill-current" />
              {flattened ? 'Voltar para 2×2' : 'Animar Flatten'}
            </button>
          )}
          {LOGITS_SETS.map((s, idx) => (
            <button
              key={s.label}
              onClick={() => setSetIdx(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                setIdx === idx ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. MaxPool', '2. Flatten', '3. Logits', '4. Softmax'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => goToStage(idx)}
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

      {/* 3D Animated Stage */}
      <div className="overflow-x-auto space-y-3 py-1">
        {stage <= 1 ? (
          <div className="flex flex-col items-center gap-4 lg:flex-row lg:justify-around">
            {stage === 0 && (
              <div className="shrink-0 text-center">
                <div className="mb-2 font-mono text-[10px] font-semibold text-[#625E57]">
                  Origem 4×4 (cores = janelas 2×2)
                </div>
                <div className="inline-grid grid-cols-4 gap-1">
                  {MAP_4X4.flatMap((row, r) =>
                    row.map((val, c) => {
                      const q = Math.floor(r / 2) * 2 + Math.floor(c / 2);
                      const isMax = val === pooled[Math.floor(r / 2)][Math.floor(c / 2)];
                      return (
                        <div
                          key={`${r}-${c}`}
                          className="flex h-9 w-9 items-center justify-center rounded border font-mono text-xs tabular-nums"
                          style={{
                            backgroundColor: QUAD_COLORS[q].bg,
                            borderColor: QUAD_COLORS[q].fill,
                            color: QUAD_COLORS[q].fill,
                            fontWeight: isMax ? 700 : 400,
                          }}
                        >
                          {val}
                        </div>
                      );
                    }),
                  )}
                </div>
                <div className="mt-1.5 text-[10px] text-[#625E57]">
                  Negrito = maior valor eleito
                </div>
              </div>
            )}

            <svg viewBox="0 0 600 205" className="mx-auto w-full max-w-[520px]">
            <text x="300" y="22" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
              {flattened
                ? 'Vetor 1D após Flatten: [4, 5, 3, 6] (pronto para a camada Linear)'
                : '4 blocos 3D do MaxPool 2×2 (altura = valor máximo do quadrante)'}
            </text>

            {/* Connecting baseline when flattened */}
            <line
              x1="120"
              y1="158"
              x2="495"
              y2="158"
              stroke="#C9C3B8"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              opacity={flattened ? 1 : 0}
              style={{ transition: 'opacity 450ms ease' }}
            />

            {/* 4 animated 3D cubes flying from 2x2 grid -> 1x4 vector */}
            {flat.map((val, i) => {
              const target = flattened ? flatPos[i] : gridPos[i];
              const h = val * 12;
              const col = QUAD_COLORS[i];
              return (
                <g
                  key={`cube-${i}`}
                  style={{
                    transform: `translate(${target.x}px, ${target.y}px)`,
                    transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Front face */}
                  <rect x="0" y={-h} width="44" height={h} fill={col.fill} stroke="#FBF9F5" strokeWidth="0.9" />
                  {/* Top face */}
                  <polygon points={`0,${-h} 44,${-h} 58,${-h - 14} 14,${-h - 14}`} fill={col.top} stroke="#FBF9F5" strokeWidth="0.9" />
                  {/* Right side face */}
                  <polygon points={`44,${-h} 58,${-h - 14} 58,-14 44,0`} fill={col.side} stroke="#FBF9F5" strokeWidth="0.9" />
                  <text x="22" y={-h / 2 + 4} textAnchor="middle" className="fill-[#FBF9F5] font-mono text-xs font-bold">
                    {val}
                  </text>
                  <text
                    x="22"
                    y="16"
                    textAnchor="middle"
                    className="font-mono text-[9px] font-semibold"
                    fill={col.fill}
                    opacity={flattened ? 1 : 0}
                    style={{ transition: 'opacity 400ms ease 250ms' }}
                  >
                    v[{i}]
                  </text>
                </g>
              );
            })}

            <text x="300" y="194" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
              Clique em "{flattened ? 'Voltar para 2×2' : 'Animar Flatten'}" para ver a transição espacial 2D ↔ 1D
            </text>
          </svg>
          </div>
        ) : (
          <svg viewBox="0 0 600 205" className="mx-auto w-full max-w-[600px]">
            <text x="300" y="22" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
              {stage === 2 ? 'Notas brutas (Logits) antes do Softmax' : 'Colunas 3D de probabilidade após Softmax (soma = 100%)'}
            </text>
            <line x1="90" y1="164" x2="510" y2="164" stroke="#C9C3B8" strokeWidth="1.5" />

            {currentSet.classes.map((name, i) => {
              const rawH = stage === 2 ? Math.max(12, ((currentSet.logits[i] + 1) / 4.5) * 110) : Math.max(6, probs[i] * 120);
              const col = i === 0 ? QUAD_COLORS[0] : i === 1 ? QUAD_COLORS[1] : { fill: '#625E57', side: '#625E57', top: '#D1D5DB' };
              const x = 148 + i * 130;
              return (
                <g key={name}>
                  <rect
                    x={x}
                    y={164 - rawH}
                    width="64"
                    height={rawH}
                    fill={col.fill}
                    style={{ transition: 'all 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <polygon
                    points={`${x},${164 - rawH} ${x + 64},${164 - rawH} ${x + 80},${164 - rawH - 16} ${x + 16},${164 - rawH - 16}`}
                    fill={col.top}
                    style={{ transition: 'all 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <polygon
                    points={`${x + 64},${164 - rawH} ${x + 80},${164 - rawH - 16} ${x + 80},148 ${x + 64},164`}
                    fill={col.side}
                    style={{ transition: 'all 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <text
                    x={x + 40}
                    y={164 - rawH - 22}
                    textAnchor="middle"
                    className="fill-[#1A1918] font-mono text-[11px] font-bold tabular-nums"
                  >
                    {stage === 2 ? currentSet.logits[i].toFixed(1) : `${(probs[i] * 100).toFixed(1)}%`}
                  </text>
                  <text x={x + 32} y="185" textAnchor="middle" className="fill-[#625E57] font-mono text-[11px] font-semibold">
                    {name}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => goToStage(Math.max(0, stage - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => goToStage(Math.min(3, stage + 1))}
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
