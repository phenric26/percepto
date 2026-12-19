import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface VolumeSpec {
  label: string;
  h: number; // visual height in px
  w: number; // visual thickness (channels C) in px
  d: number; // isometric depth
}

const ARCHS: {
  id: string;
  name: string;
  params: string;
  depth: string;
  dataset: string;
  innovation: string;
  color: string;
  sideColor: string;
  topColor: string;
  explanation: string;
  math: string;
  volumes: VolumeSpec[];
}[] = [
  {
    id: 'lenet',
    name: 'LeNet-5 (1998)',
    params: '60K',
    depth: '5 camadas',
    dataset: 'MNIST (32×32)',
    innovation: 'Primeira CNN prática: Conv → Pool → Conv → Pool → Linear.',
    color: '#625E57',
    sideColor: '#625E57',
    topColor: '#625E57',
    explanation:
      'Criada por Yann LeCun para ler cheques bancários. Observe os blocos 3D encolhendo em altura (H×W) enquanto ficam mais grossos em profundidade (canais C).',
    math: '[1,32,32] → [6,28,28] → [6,14,14] → [16,5,5] → [10]',
    volumes: [
      { label: '1×32×32', h: 88, w: 12, d: 18 },
      { label: '6×28×28', h: 76, w: 20, d: 16 },
      { label: '6×14×14', h: 52, w: 20, d: 13 },
      { label: '16×10×10', h: 42, w: 32, d: 12 },
      { label: '16×5×5', h: 28, w: 32, d: 10 },
      { label: '10', h: 18, w: 10, d: 8 },
    ],
  },
  {
    id: 'alexnet',
    name: 'AlexNet (2012)',
    params: '60M',
    depth: '8 camadas',
    dataset: 'ImageNet (224×224×3)',
    innovation: 'ReLU + Dropout + GPUs → derrubou o erro no ImageNet em >10 pontos.',
    color: '#1D4ED8',
    sideColor: '#0030B8',
    topColor: '#4D7FFF',
    explanation:
      'O marco moderno de Deep Learning: trocou Sigmoid/Tanh por ReLU, usou Dropout (Lição 1.8) e saltou para 384 canais de profundidade em 2 GPUs.',
    math: '[3,224,224] → [96,55,55] → [256,27,27] → [384,13,13] → [1000]',
    volumes: [
      { label: '3×224', h: 104, w: 12, d: 18 },
      { label: '96×55', h: 78, w: 24, d: 16 },
      { label: '256×27', h: 56, w: 38, d: 14 },
      { label: '384×13', h: 40, w: 50, d: 12 },
      { label: '256×6', h: 28, w: 38, d: 10 },
      { label: '1000', h: 22, w: 12, d: 8 },
    ],
  },
  {
    id: 'vgg',
    name: 'VGG-16 (2014)',
    params: '138M',
    depth: '16 camadas',
    dataset: 'ImageNet (224×224×3)',
    innovation: 'Empilha só filtros 3×3: ↓ espaço (÷2) e ↑ canais (×2).',
    color: '#2F6F4E',
    sideColor: '#07613C',
    topColor: '#22B57B',
    explanation:
      'Repare na escada 3D perfeitamente simétrica: toda vez que a altura cai pela metade com MaxPool, a espessura (canais C) dobra — 64 → 128 → 256 → 512.',
    math: '[3,224] → [64,224] → [128,112] → [256,56] → [512,28] → [1000]',
    volumes: [
      { label: '3×224', h: 104, w: 12, d: 18 },
      { label: '64×224', h: 98, w: 20, d: 17 },
      { label: '128×112', h: 78, w: 28, d: 15 },
      { label: '256×56', h: 56, w: 40, d: 13 },
      { label: '512×28', h: 38, w: 58, d: 11 },
      { label: '1000', h: 22, w: 12, d: 8 },
    ],
  },
  {
    id: 'degradation',
    name: 'VGG-32+ (Degradação)',
    params: 'Alta',
    depth: '32+ camadas',
    dataset: 'ImageNet / CIFAR-10',
    innovation: 'Mais camadas piorou até o erro de treino (NÃO é overfitting!).',
    color: '#B84A27',
    sideColor: '#A31B29',
    topColor: '#F05464',
    explanation:
      'Acima de ~20 camadas planas, os gradientes se multiplicam por blocos demais e se perdem antes de alcançar as primeiras fatias — motivando os atalhos da ResNet na Lição 2.7.',
    math: 'dL/dW₁ = dL/dy · (df_L/df_{L−1}) · … · (df₁/dW₁)  →  degrada!',
    volumes: [
      { label: '3×224', h: 104, w: 12, d: 18 },
      { label: '64', h: 86, w: 22, d: 15 },
      { label: '128', h: 70, w: 30, d: 13 },
      { label: '256', h: 54, w: 42, d: 12 },
      { label: '512×32!', h: 40, w: 62, d: 10 },
      { label: 'Erro ↑', h: 20, w: 18, d: 8 },
    ],
  },
];

export function CNNArchitectureWalkthrough() {
  const [idx, setIdx] = useState(0);
  const arch = ARCHS[idx];

  // Lay out 3D volume prisms horizontally with generous gap
  let cursorX = 56;
  const positioned = arch.volumes.map((v) => {
    const x = cursorX;
    cursorX += v.w + v.d + 22;
    return { ...v, x };
  });

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · 3D animado</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Volumes 3D encolhendo e aprofundando: LeNet-5 → VGG-32
          </h4>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: arch.color }}>
          {arch.params} · {arch.depth}
        </span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {ARCHS.map((a, i) => (
          <button
            key={a.id}
            onClick={() => setIdx(i)}
            className={`rounded py-1.5 px-2 font-mono text-[11px] font-medium transition-colors ${
              idx === i ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            {i + 1}. {a.name.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#1A1918]">{arch.name}</span>
          <span className="rounded bg-[#F3EFE8] px-2 py-0.5 font-mono text-[10px] text-[#625E57]">
            {arch.dataset}
          </span>
        </div>
        <p className="mb-2 text-xs font-semibold" style={{ color: arch.color }}>
          {arch.innovation}
        </p>
        <p className="text-sm leading-relaxed text-[#625E57]">{arch.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={arch.math} compact />
        </div>
      </div>

      {/* 3D CS231n-style Volume Prism Pipeline */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 600 185" className="mx-auto w-full max-w-[600px]">
          <text x="300" y="20" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">
            Altura = resolução espacial (H × W)   ·   Espessura = profundidade de canais (C)
          </text>

          {positioned.map((vol, vIdx) => {
            const centerY = 96;
            const topY = centerY - vol.h / 2;
            const botY = centerY + vol.h / 2;
            const isLast = vIdx === positioned.length - 1;
            const fc = isLast ? '#2F6F4E' : arch.color;
            const sc = isLast ? '#07613C' : arch.sideColor;
            const tc = isLast ? '#22B57B' : arch.topColor;
            return (
              <g key={`${arch.id}-${vIdx}`}>
                {/* Front face (C × H) */}
                <rect
                  x={vol.x}
                  y={topY}
                  width={vol.w}
                  height={vol.h}
                  fill={fc}
                  opacity="0.92"
                  stroke="#FBF9F5"
                  strokeWidth="0.9"
                  style={{ transition: 'all 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                {/* Top isometric face */}
                <polygon
                  points={`${vol.x},${topY} ${vol.x + vol.w},${topY} ${vol.x + vol.w + vol.d},${topY - vol.d * 0.7} ${vol.x + vol.d},${topY - vol.d * 0.7}`}
                  fill={tc}
                  stroke="#FBF9F5"
                  strokeWidth="0.9"
                  style={{ transition: 'all 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                {/* Right side isometric face */}
                <polygon
                  points={`${vol.x + vol.w},${topY} ${vol.x + vol.w + vol.d},${topY - vol.d * 0.7} ${vol.x + vol.w + vol.d},${botY - vol.d * 0.7} ${vol.x + vol.w},${botY}`}
                  fill={sc}
                  stroke="#FBF9F5"
                  strokeWidth="0.9"
                  style={{ transition: 'all 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                <text
                  x={vol.x + vol.w / 2 + 4}
                  y="168"
                  textAnchor="middle"
                  className="fill-[#1A1918] font-mono text-[9px] font-semibold"
                >
                  {vol.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          disabled={idx === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Arquitetura anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {idx + 1} de 4</span>
        <button
          onClick={() => setIdx((i) => Math.min(3, i + 1))}
          disabled={idx === 3}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] disabled:opacity-35"
        >
          Próxima arquitetura
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
