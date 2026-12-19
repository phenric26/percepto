import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export function ReceptiveFieldWalkthrough() {
  const [arch, setArch] = useState<'stack3x3' | 'single7x7'>('stack3x3');
  const [stage, setStage] = useState(0);

  const isStack = arch === 'stack3x3';

  const stages = isStack
    ? [
        {
          title: 'Etapa 1: Camada 1 (3×3) — pirâmide enxerga 3×3',
          rf: 3,
          depthLayers: 1,
          explanation:
            'Cada voxel na 1ª camada oculta olha diretamente para 3×3 = 9 pixels da imagem original (detecta bordas simples).',
          math: 'Campo receptivo = 3×3   |   1 ReLU   |   9·C² parâmetros',
        },
        {
          title: 'Etapa 2: Camada 2 (3×3) — cone se expande para 5×5',
          rf: 5,
          depthLayers: 2,
          explanation:
            'A 2ª camada lê um bloco 3×3 da 1ª camada. O cone de visão 3D se abre em 2 pixels extras nas bordas: agora 1 neurônio enxerga 5×5!',
          math: 'Campo receptivo = 3 + (3 − 1) = 5×5   |   2 ReLUs   |   18·C² parâmetros',
        },
        {
          title: 'Etapa 3: Camada 3 (3×3) — cone cobre toda a área 7×7',
          rf: 7,
          depthLayers: 3,
          explanation:
            'Três fatias 3×3 empilhadas cobrem exatamente os mesmos 7×7 pixels de um filtro gigante — passando por 3 ativações ReLU.',
          math: 'Campo receptivo = 5 + (3 − 1) = 7×7   |   3 ReLUs   |   27·C² parâmetros',
        },
        {
          title: 'Etapa 4: Economia brutal de parâmetros (C = 64 canais)',
          rf: 7,
          depthLayers: 3,
          explanation:
            'Com C = 64 canais, três camadas 3×3 gastam 110.592 pesos contra 200.704 de uma única 7×7 — 45% menos parâmetros e muito mais poder expressivo!',
          math: '3 × (3×3×64×64) = 110.592   vs.   7×7×64×64 = 200.704  (−45%!)',
        },
      ]
    : [
        {
          title: 'Etapa 1: Filtro único 7×7 olha tudo de uma só vez',
          rf: 7,
          depthLayers: 1,
          explanation:
            'Um único bloco 7×7 captura diretamente os 49 pixels por canal de entrada em uma só operação linear.',
          math: 'Campo receptivo = 7×7   |   apenas 1 ReLU   |   49·C² parâmetros',
        },
        {
          title: 'Etapa 2: Apenas 1 etapa não-linear',
          rf: 7,
          depthLayers: 1,
          explanation:
            'Sem camadas intermediárias, o cone salta direto de 7×7 para 1 pixel — menos flexível do que empilhar 3×3 + ReLU.',
          math: '1 não-linearidade   vs.   3 não-linearidades no empilhamento 3×3',
        },
        {
          title: 'Etapa 3: Custo explode quando C cresce',
          rf: 7,
          depthLayers: 1,
          explanation:
            'Os pesos crescem com K²: passar de K = 3 para K = 7 multiplica o tamanho do filtro por 49/9 ≈ 5.4×.',
          math: 'Com C = 64: 49 × 64 × 64 = 200.704 parâmetros em 1 camada',
        },
        {
          title: 'Etapa 4: Por que VGG e ResNet preferem 3×3',
          rf: 7,
          depthLayers: 1,
          explanation:
            'Filtros grandes ainda aparecem no "stem" (1ª camada, só 3 canais RGB), mas no miolo da rede quase todo mundo empilha 3×3.',
          math: 'Economia de 27·C² vs. 49·C² → −45% de pesos',
        },
      ];

  const current = stages[stage];
  const half = Math.floor(current.rf / 2);

  // Isometric plane helper for vertical stacked 3D slices (y decreases as layer goes up)
  const sliceOriginY = (layerIdx: number) => 176 - layerIdx * 48;
  const iso = (layerIdx: number, r: number, c: number) => ({
    x: 196 + c * 20 - r * 10,
    y: sliceOriginY(layerIdx) + r * 9 - 27,
  });

  const baseColor = isStack ? '#2F6F4E' : '#B84A27';
  const topLayerIdx = current.depthLayers;

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · 3D animado</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Pirâmide 3D do Campo Receptivo: 3× Conv 3×3 vs. 1× Conv 7×7
          </h4>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => { setArch('stack3x3'); setStage(0); }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${isStack ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            3× Conv 3×3
          </button>
          <button
            onClick={() => { setArch('single7x7'); setStage(0); }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${!isStack ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            1× Conv 7×7
          </button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Camada 1', '2. Camada 2', '3. Camada 3', '4. Custo'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => setStage(idx)}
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
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* 3D Stacked Frustum SVG + Parameter Comparison */}
      <div className="grid gap-4 space-y-3 py-1 lg:grid-cols-[1fr_200px] lg:items-center">
        <svg viewBox="0 0 430 232" className="mx-auto w-full max-w-[430px]">
          {/* Draw 3D stacked layers bottom-up: 0 = input (7x7), 1..depthLayers */}
          {Array.from({ length: topLayerIdx + 1 }).map((_, layerIdx) => {
            const isInput = layerIdx === 0;
            const isTop = layerIdx === topLayerIdx;
            const radius = isInput ? half : Math.max(0, half - layerIdx);
            return (
              <g key={`layer-${layerIdx}`} style={{ transition: 'opacity 400ms ease' }}>
                <text
                  x="76"
                  y={sliceOriginY(layerIdx) + 4}
                  textAnchor="end"
                  className="font-mono text-[9.5px] font-semibold"
                  fill={isTop ? '#1D4ED8' : isInput ? '#1A1918' : '#625E57'}
                >
                  {isInput ? `Entrada (RF ${current.rf}×${current.rf})` : `Conv #${layerIdx} ${isTop ? '(1 neurônio)' : ''}`}
                </text>
                {Array.from({ length: 49 }).map((__, i) => {
                  const r = Math.floor(i / 7);
                  const c = i % 7;
                  const active = Math.abs(r - 3) <= radius && Math.abs(c - 3) <= radius;
                  const p = iso(layerIdx, r, c);
                  const poly = `${p.x},${p.y} ${p.x + 19},${p.y} ${p.x + 9},${p.y + 8} ${p.x - 10},${p.y + 8}`;
                  return (
                    <polygon
                      key={`${layerIdx}-${i}`}
                      points={poly}
                      fill={
                        isTop && r === 3 && c === 3
                          ? '#1D4ED8'
                          : active
                            ? isInput
                              ? isStack
                                ? 'rgba(47, 111, 78,0.34)'
                                : 'rgba(184, 74, 39,0.34)'
                              : 'rgba(29, 78, 216,0.18)'
                            : 'rgba(246,247,249,0.75)'
                      }
                      stroke={active ? (isTop ? '#1D4ED8' : baseColor) : '#E6E2DA'}
                      strokeWidth={active ? 1.1 : 0.6}
                      style={{ transition: 'fill 350ms ease, stroke 350ms ease' }}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* 3D Cone / Frustum rays from top single voxel down to base RF corners */}
          {(() => {
            const apex = iso(topLayerIdx, 3, 3);
            const corners = [
              iso(0, 3 - half, 3 - half),
              iso(0, 3 - half, 3 + half),
              iso(0, 3 + half, 3 - half),
              iso(0, 3 + half, 3 + half),
            ];
            return corners.map((pt, idx) => (
              <line
                key={`ray-${idx}`}
                x1={apex.x + 5}
                y1={apex.y + 4}
                x2={pt.x + 5}
                y2={pt.y + 4}
                stroke={baseColor}
                strokeWidth="1.4"
                strokeDasharray="3 2"
                opacity="0.72"
                style={{ transition: 'all 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            ));
          })()}
        </svg>

        <div className="space-y-3">
          <div>
            <div className="mb-1 flex justify-between font-mono text-[11px] tabular-nums">
              <span className="text-[#2F6F4E]">3× Conv 3×3</span>
              <strong>110.592</strong>
            </div>
            <div className="h-3 rounded-full bg-[#EBE5DB]">
              <div className="h-full rounded-full bg-[#2F6F4E]" style={{ width: '55%' }} />
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between font-mono text-[11px] tabular-nums">
              <span className="text-[#B84A27]">1× Conv 7×7</span>
              <strong>200.704</strong>
            </div>
            <div className="h-3 rounded-full bg-[#EBE5DB]">
              <div className="h-full rounded-full bg-[#B84A27]" style={{ width: '100%' }} />
            </div>
          </div>
          <p className="text-[11px] leading-snug text-[#625E57]">
            Cone 3D mostra exatamente quais pixels da imagem original influenciam o voxel azul no topo.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setStage((s) => Math.max(0, s - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => setStage((s) => Math.min(3, s + 1))}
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
